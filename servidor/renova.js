// Quando uma platina muda, este aviso joga fora as páginas guardadas, e a próxima visita já vê a novidade.
// Quem avisa se prova com o crachá que a Vercel assina para cada projeto (OIDC), então não existe senha para vazar.
// QUEM_RENOVA diz qual projeto vale, no formato da Vercel: owner:<time>:project:<projeto>:environment:production
import { dangerouslyDeleteByTag } from "@vercel/functions"
import { createRemoteJWKSet, jwtVerify } from "jose"
import { ETIQUETA, enderecoDaCasa } from "./resposta.js"

const chaves = new Map()
function chavesDe(emissor) {
  if (!chaves.has(emissor)) chaves.set(emissor, createRemoteJWKSet(new URL(`${emissor}/.well-known/jwks`)))
  return chaves.get(emissor)
}

async function podeAvisar(pedido) {
  const quem = process.env.QUEM_RENOVA ?? ""
  const time = /^owner:([\w-]+):project:[\w-]+:environment:production$/.exec(quem)?.[1]
  const cracha = /^Bearer (\S+)$/.exec(pedido.headers.get("authorization") ?? "")?.[1]
  if (!time || !cracha) return false
  const issuer = `https://oidc.vercel.com/${time}`
  try {
    await jwtVerify(cracha, chavesDe(issuer), { issuer, audience: enderecoDaCasa(pedido), subject: quem, algorithms: ["RS256"], requiredClaims: ["exp"] })
    return true
  } catch (erro) {
    console.error("aviso recusado", erro.code)
    return false
  }
}

export async function renova(pedido) {
  const headers = { "cache-control": "no-store" }
  if (!(await podeAvisar(pedido))) return Response.json({ erro: "Pedido recusado." }, { status: 401, headers })
  await dangerouslyDeleteByTag(ETIQUETA)
  return new Response(null, { status: 204, headers })
}
