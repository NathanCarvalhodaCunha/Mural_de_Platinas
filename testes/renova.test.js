// Só o projeto escolhido consegue avisar que algo mudou, e o aviso não muda nenhuma platina: só refaz as páginas guardadas.
import assert from "node:assert/strict"
import { after, before, beforeEach, test } from "node:test"
import { SignJWT, exportJWK, generateKeyPair } from "jose"
import { renova } from "../servidor/renova.js"

const CASA = "https://mural.teste"
const TIME = "https://oidc.vercel.com/meu-time"
const QUEM = "owner:meu-time:project:painel:environment:production"
const buscaDeVerdade = globalThis.fetch
const limpezas = []
let certa, outra

const cracha = ({ chave = certa.privateKey, emissor = TIME, para = CASA, quem = QUEM, vence = "5m" } = {}) => {
  const papel = new SignJWT().setProtectedHeader({ alg: "RS256", kid: "um" }).setIssuer(emissor).setAudience(para).setSubject(quem).setIssuedAt()
  return (vence ? papel.setExpirationTime(vence) : papel).sign(chave)
}
const avisa = (authorization) => renova(new Request(`${CASA}/api/renovar`, { method: "POST", headers: { host: "mural.teste", ...(authorization ? { authorization } : {}) } }))

before(async () => {
  ;[certa, outra] = await Promise.all([generateKeyPair("RS256"), generateKeyPair("RS256")])
  const chave = { ...(await exportJWK(certa.publicKey)), kid: "um", alg: "RS256", use: "sig" }
  globalThis.fetch = async (endereco) => {
    assert.equal(String(endereco), `${TIME}/.well-known/jwks`)
    return Response.json({ keys: [chave] })
  }
  globalThis[Symbol.for("@vercel/request-context")] = { get: () => ({ purge: { dangerouslyDeleteByTag: async (etiqueta) => void limpezas.push(etiqueta) } }) }
})
after(() => {
  globalThis.fetch = buscaDeVerdade
  delete globalThis[Symbol.for("@vercel/request-context")]
  delete process.env.QUEM_RENOVA
})
beforeEach(() => {
  limpezas.length = 0
  process.env.QUEM_RENOVA = QUEM
})

test("o projeto certo avisa, e as páginas guardadas somem", async () => {
  const { status } = await avisa(`Bearer ${await cracha()}`)
  assert.deepEqual([status, limpezas], [204, ["mural"]])
})

test("sem crachá, ou com crachá que não serve, nada acontece", async (t) => {
  t.mock.method(console, "error", () => {})
  const semAssinatura = `${Buffer.from('{"alg":"none"}').toString("base64url")}.${(await cracha()).split(".")[1]}.`
  const errados = {
    "sem nada": null,
    "sem Bearer": await cracha(),
    vazio: "Bearer ",
    inventado: "Bearer abc",
    "sem assinatura": `Bearer ${semAssinatura}`,
    "chave de outra pessoa": `Bearer ${await cracha({ chave: outra.privateKey })}`,
    "outro time": `Bearer ${await cracha({ emissor: "https://oidc.vercel.com/outro-time" })}`,
    "outro projeto do time": `Bearer ${await cracha({ quem: "owner:meu-time:project:outro:environment:production" })}`,
    "versão de teste do projeto": `Bearer ${await cracha({ quem: "owner:meu-time:project:painel:environment:preview" })}`,
    "crachá feito para outro site": `Bearer ${await cracha({ para: "https://vercel.com/meu-time" })}`,
    vencido: `Bearer ${await cracha({ vence: "-1m" })}`,
    "que nunca vence": `Bearer ${await cracha({ vence: null })}`,
  }
  for (const [nome, authorization] of Object.entries(errados)) assert.equal((await avisa(authorization)).status, 401, nome)
  assert.deepEqual(limpezas, [])
})

test("sem dizer quem pode avisar, ninguém pode", async (t) => {
  t.mock.method(console, "error", () => {})
  for (const quem of ["", "owner::project::environment:production", "owner:meu-time:project:painel:environment:preview"]) {
    process.env.QUEM_RENOVA = quem
    assert.equal((await avisa(`Bearer ${await cracha({ quem: quem || QUEM })}`)).status, 401, quem)
  }
  assert.deepEqual(limpezas, [])
})
