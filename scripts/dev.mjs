// Roda o mural neste computador, com as platinas de dados/exemplo.json
//   node scripts/dev.mjs                              remonta a cada mudança
//   node scripts/dev.mjs --final                      com os arquivos iguais aos do ar
//   FONTE=http://localhost:5201 node scripts/dev.mjs  com as platinas de outro endereço
import { watch } from "node:fs"
import { readFile } from "node:fs/promises"
import http from "node:http"
import path from "node:path"
import { pagina, usaModelo } from "../servidor/pagina.js"
import { monta } from "./monta.mjs"

const PORTA = Number(process.env.PORTA ?? 5200)
const SAIDA = path.resolve("dist")
const TIPOS = { js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", woff2: "font/woff2", txt: "text/plain; charset=utf-8" }
const aberto = !process.argv.includes("--final")

// Os mesmos cabeçalhos de segurança do ar, para nada quebrar só depois de publicar
const { headers: regras } = JSON.parse(await readFile("vercel.json", "utf8"))
const cabecalhos = Object.fromEntries(regras.find(({ source }) => source === "/(.*)").headers.map(({ key, value }) => [key.toLowerCase(), value]))
delete cabecalhos["strict-transport-security"]
cabecalhos["content-security-policy"] = cabecalhos["content-security-policy"].replace("; upgrade-insecure-requests", "")

const junta = async () => usaModelo((await monta({ aberto })).modelo)
await junta()

async function arquivo(nome) {
  const caminho = path.resolve(SAIDA, nome)
  if (!caminho.startsWith(SAIDA + path.sep)) return null
  const dados = await readFile(caminho).catch(() => null)
  return dados && new Response(dados, { headers: { "content-type": TIPOS[nome.split(".").pop()] ?? "application/octet-stream", "cache-control": "no-store" } })
}

// O mesmo caminho que o vercel.json faz no ar
async function responde(pedido, endereco) {
  const { pathname } = endereco
  const funcao = /^\/api\/(mural|platina|pagina|renovar)$/.exec(pathname)?.[1]
  if (funcao) return (await import(`../api/${funcao}.js`))[pedido.method]?.(pedido) ?? new Response(null, { status: 405 })
  const pronto = pathname !== "/" && (await arquivo(decodeURIComponent(pathname.slice(1))))
  if (pronto) return pronto
  const id = /^\/platina\/([^/]+)$/.exec(pathname)?.[1]
  if (id) endereco.searchParams.set("id", decodeURIComponent(id))
  else if (pathname !== "/") endereco.searchParams.set("perdida", "1")
  return pagina(new Request(endereco, { headers: pedido.headers }))
}

http
  .createServer(async (entrada, saida) => {
    const endereco = new URL(entrada.url, `http://${entrada.headers.host}`)
    try {
      const volta = await responde(new Request(endereco, { method: entrada.method, headers: entrada.headers }), endereco)
      saida.writeHead(volta.status, { ...cabecalhos, ...Object.fromEntries(volta.headers) })
      saida.end(Buffer.from(await volta.arrayBuffer()))
    } catch (erro) {
      console.error(erro)
      saida.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end("Algo quebrou. Veja o terminal.")
    }
  })
  .listen(PORTA, "127.0.0.1", () => console.log(`Mural em http://localhost:${PORTA}`))

if (aberto) {
  let espera = null
  for (const pasta of ["src", "publico", "comum"]) {
    watch(pasta, { recursive: true }, () => {
      clearTimeout(espera)
      espera = setTimeout(() => junta().then(() => console.log("montado de novo"), (erro) => console.error(erro.message)), 120)
    })
  }
}
