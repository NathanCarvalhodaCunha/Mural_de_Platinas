// Entrega a página já com os dados dentro: abre sem espera, e o link mostra o jogo certo no WhatsApp e no Discord
import { PERFIL_NA_STEAM } from "../comum/site.js"
import { diaPorExtenso, quantos, tempoDeJogo } from "../comum/texto.js"
import { aPlatina, oMural } from "./fonte.js"
import { PARA_TODOS, Recusa, enderecoDaCasa } from "./resposta.js"

let modelo = null
export const usaModelo = (html) => {
  modelo = html
}
async function leModelo() {
  modelo ??= (await import("./modelo.gerado.js")).default
  return modelo
}

const LETRAS = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }
const escreve = (texto) => String(texto ?? "").replace(/[&<>"]/g, (letra) => LETRAS[letra])
// Dentro do <script>, um "</script>" escrito num comentário fecharia a página no meio
const comoDados = (dados) => JSON.stringify(dados).replace(/</g, "\\u003c")

function cabeca({ titulo, cartao = titulo, texto, imagem, endereco, fundo }) {
  return [
    `<title>${escreve(titulo)}</title>`,
    `<meta name="description" content="${escreve(texto)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="pt_BR">`,
    `<meta property="og:title" content="${escreve(cartao)}">`,
    `<meta property="og:description" content="${escreve(texto)}">`,
    imagem && `<meta property="og:image" content="${escreve(imagem)}">`,
    endereco && `<meta property="og:url" content="${escreve(endereco)}">`,
    endereco && `<link rel="canonical" href="${escreve(endereco)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    fundo && `<link rel="preload" as="image" href="${escreve(fundo)}" fetchpriority="high">`,
  ]
    .filter(Boolean)
    .join("\n")
}

const paginaDoMural = async (casa) => {
  const mural = await oMural()
  const { nome, fundo } = mural.perfil
  return {
    dados: { mural },
    cabeca: {
      titulo: `Mural de platinas de ${nome}`,
      texto: `${quantos(mural.platinas.length, "jogo", "jogos")} com todas as conquistas desbloqueadas. Veja as datas, as horas e as conquistas mais raras.`,
      imagem: `${casa}/compartilhar.jpg`,
      endereco: `${casa}/`,
      fundo,
    },
  }
}

const paginaDaPlatina = async (casa, id) => {
  const [{ perfil: dono }, platina] = await Promise.all([oMural(), aPlatina(id)])
  const { nome, total, raras, minutos, em, artes } = platina
  const partes = [total && quantos(total, "conquista", "conquistas"), raras && quantos(raras, "rara", "raras"), minutos && `${tempoDeJogo(minutos)} de jogo`].filter(Boolean)
  return {
    dados: { perfil: dono, platina },
    cabeca: {
      titulo: `${nome} | Mural de platinas de ${dono.nome}`,
      cartao: `${nome} platinado por ${dono.nome}`,
      texto: `Platinado em ${diaPorExtenso(em)}${partes.length ? `: ${partes.join(", ")}` : ""}.`,
      imagem: artes.grande ?? artes.capa,
      endereco: `${casa}/platina/${id}`,
      fundo: dono.fundo,
    },
  }
}

export async function pagina(pedido) {
  // No ar, o vercel.json manda /platina/celeste para cá como ?id=celeste
  const { pathname, searchParams } = new URL(pedido.url)
  const id = searchParams.get("id") ?? /^\/platina\/([^/]+)$/.exec(pathname)?.[1]
  const perdida = searchParams.has("perdida") || (!id && !["/", "/api/pagina"].includes(pathname))
  const casa = enderecoDaCasa(pedido)
  let status = 200
  let conteudo
  try {
    if (perdida) throw new Recusa(404, "Essa página não existe.")
    conteudo = id ? await paginaDaPlatina(casa, id) : await paginaDoMural(casa)
  } catch (erro) {
    status = erro instanceof Recusa ? erro.status : 503
    if (status === 503) console.error(erro)
    const aviso = status === 404 ? erro.message : "O mural não abriu agora. Tente de novo em um minuto."
    conteudo = { dados: { aviso, perfil: await oMural().then(({ perfil }) => perfil, () => null) }, cabeca: { titulo: "Mural de platinas", texto: aviso } }
  }

  const html = (await leModelo()).replace("{{cabeca}}", () => cabeca(conteudo.cabeca)).replace("{{dados}}", () => comoDados({ ...conteudo.dados, steam: PERFIL_NA_STEAM }))
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", ...(status === 200 ? PARA_TODOS : { "cache-control": "no-store" }) } })
}
