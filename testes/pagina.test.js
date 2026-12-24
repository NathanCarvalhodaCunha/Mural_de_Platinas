import assert from "node:assert/strict"
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { after, afterEach, before, test } from "node:test"
import { GET as leMural } from "../api/mural.js"
import { GET as leUma } from "../api/platina.js"
import { monta } from "../scripts/monta.mjs"
import { pagina, usaModelo } from "../servidor/pagina.js"

const CASA = "mural.teste"
const { mural, platinas } = JSON.parse(await readFile("dados/exemplo.json", "utf8"))
const buscaDeVerdade = globalThis.fetch
let pasta

const abre = async (caminho) => {
  const resposta = await pagina(new Request(`https://${CASA}${caminho}`, { headers: { host: CASA } }))
  const html = await resposta.text()
  const dados = JSON.parse(/<script type="application\/json" id="dados">(.*?)<\/script>/s.exec(html)[1])
  const meta = (nome) => new RegExp(`<meta (?:name|property)="${nome}" content="([^"]*)">`).exec(html)?.[1]
  return { status: resposta.status, cabecalhos: resposta.headers, html, dados, meta, titulo: /<title>(.*?)<\/title>/.exec(html)[1] }
}

// Uma fonte de mentira: devolve o que o teste mandar e anota o que foi pedido
function comFonte(responde) {
  const pedidos = []
  process.env.FONTE = "https://fonte.teste"
  globalThis.fetch = async (endereco) => {
    pedidos.push(String(endereco))
    return responde(new URL(endereco))
  }
  return pedidos
}

before(async () => {
  pasta = await mkdtemp(path.join(tmpdir(), "mural-"))
  usaModelo((await monta({ saida: pasta })).modelo)
})
after(() => rm(pasta, { recursive: true, force: true }))
afterEach(() => {
  delete process.env.FONTE
  globalThis.fetch = buscaDeVerdade
})

test("o mural chega pronto, com os dados dentro da página", async () => {
  const { status, titulo, dados, meta, html, cabecalhos } = await abre("/")
  assert.deepEqual([status, titulo], [200, `Mural de platinas de ${mural.perfil.nome}`])
  assert.deepEqual(dados.mural, mural)
  assert.equal(meta("og:image"), `https://${CASA}/compartilhar.jpg`)
  assert.match(meta("description"), /^\d+ jogos com todas as conquistas/)
  assert.equal(cabecalhos.get("vercel-cache-tag"), "mural")
  assert.doesNotMatch(html, /\{\{|undefined/, "sobrou lugar por preencher")
})

test("cada platina tem o próprio título e a própria imagem no link", async () => {
  for (const caminho of ["/platina/celeste", "/api/pagina?id=celeste"]) {
    const { titulo, meta, dados } = await abre(caminho)
    assert.equal(titulo, "Celeste | Mural de platinas de IBLACK")
    assert.equal(meta("og:title"), "Celeste platinado por IBLACK")
    assert.equal(meta("og:description"), "Platinado em 3 de dezembro de 2026: 32 conquistas, 4 raras, 26,2 h de jogo.")
    assert.match(meta("og:image"), /^https:\/\/[\w.]+\.steamstatic\.com\//)
    assert.equal(meta("og:url"), `https://${CASA}/platina/celeste`)
    assert.deepEqual(dados.platina, platinas.celeste)
  }
})

test("os dados da troca de página são os mesmos, e também ficam guardados", async () => {
  const [tudo, uma] = await Promise.all([leMural(), leUma(new Request(`https://${CASA}/api/platina?id=celeste`))])
  assert.deepEqual(await tudo.json(), mural)
  assert.deepEqual(await uma.json(), platinas.celeste)
  for (const { headers } of [tudo, uma]) assert.equal(headers.get("vercel-cache-tag"), "mural")
})

test("endereço que não existe responde 404 e não fica guardado", async () => {
  for (const [caminho, aviso] of [
    ["/platina/nao-tem", "Essa platina não está no mural."],
    ["/platina/constructor", "Essa platina não está no mural."],
    ["/qualquer/coisa", "Essa página não existe."],
    ["/api/pagina?perdida=1", "Essa página não existe."],
  ]) {
    const { status, dados, cabecalhos } = await abre(caminho)
    assert.deepEqual([status, dados.aviso, cabecalhos.get("cache-control"), cabecalhos.get("vercel-cache-tag")], [404, aviso, "no-store", null])
  }
  const { status, headers } = await leUma(new Request(`https://${CASA}/api/platina`))
  assert.deepEqual([status, headers.get("cache-control")], [404, "no-store"])
})

test("no ar, tudo vem da fonte", async () => {
  const pedidos = comFonte(({ pathname }) => Response.json(pathname === "/api/mural" ? mural : { ...platinas.celeste, nome: "Da fonte" }))
  assert.equal((await abre("/platina/celeste")).dados.platina.nome, "Da fonte")
  await abre("/api/pagina?id=a%20b%26c")
  assert.deepEqual(pedidos, ["https://fonte.teste/api/mural", "https://fonte.teste/api/platina?id=celeste", "https://fonte.teste/api/mural", "https://fonte.teste/api/platina?id=a%20b%26c"])
})

test("o que está escrito nunca vira código na página", async () => {
  const nome = `"><script>alert(1)</script>`
  const comentario = `</script><script>alert(2)</script><!-- & "aspas"`
  comFonte(({ pathname }) => Response.json(pathname === "/api/mural" ? mural : { ...platinas.celeste, nome, comentario }))
  const { html, dados, meta } = await abre("/platina/celeste")
  assert.equal(html.match(/<script/g).length, 2, "só o programa e os dados")
  assert.deepEqual([dados.platina.nome, dados.platina.comentario], [nome, comentario])
  assert.match(meta("og:title"), /^&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt; platinado/)
})

test("com a fonte fora do ar, a página avisa em vez de quebrar", async (t) => {
  t.mock.method(console, "error", () => {})
  for (const responde of [() => Promise.reject(new Error("caiu")), () => new Response("caiu", { status: 500 }), () => new Response("caiu")]) {
    comFonte(responde)
    const { status, dados, html, cabecalhos } = await abre("/")
    assert.deepEqual([status, dados.aviso, cabecalhos.get("cache-control")], [503, "O mural não abriu agora. Tente de novo em um minuto.", "no-store"])
    assert.doesNotMatch(html, /caiu|fonte\.teste/, "o motivo fica no servidor")
    assert.equal((await leMural()).status, 503)
  }
})

test("platina tirada enquanto alguém olhava responde 404", async () => {
  comFonte(({ pathname }) => (pathname === "/api/mural" ? Response.json(mural) : Response.json({ erro: "não tem" }, { status: 404 })))
  assert.equal((await abre("/platina/celeste")).status, 404)
})

test("o que o navegador recebe só sabe ler", async () => {
  const arquivos = await readdir(pasta)
  const programa = await readFile(path.join(pasta, arquivos.find((nome) => /^mural-\w+\.js$/.test(nome))), "utf8")
  for (const escreve of ['"POST"', "method:", "/painel", "vercel.app"]) assert.ok(!programa.includes(escreve), escreve)
  for (const nome of await readdir("api")) {
    const metodos = Object.keys(await import(`../api/${nome}`))
    assert.deepEqual(metodos, { "renovar.js": ["POST"], "pagina.js": ["GET", "HEAD"] }[nome] ?? ["GET"], nome)
  }
})
