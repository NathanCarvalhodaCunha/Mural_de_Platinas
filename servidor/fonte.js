// De onde vêm as platinas. No ar, do endereço em FONTE. Sem ele, do exemplo em dados/, para o mural abrir em qualquer computador.
import { readFile } from "node:fs/promises"
import { Recusa } from "./resposta.js"

const naoTem = () => new Recusa(404, "Essa platina não está no mural.")

let exemplo = null
const doExemplo = async () => (exemplo ??= JSON.parse(await readFile(new URL("../dados/exemplo.json", import.meta.url), "utf8")))

async function daFonte(rota) {
  const resposta = await fetch(`${process.env.FONTE}/api/${rota}`, { signal: AbortSignal.timeout(9000) })
  if (resposta.status === 404) throw naoTem()
  if (!resposta.ok) throw new Error(`A fonte respondeu ${resposta.status}`)
  return resposta.json()
}

export const oMural = async () => (process.env.FONTE ? daFonte("mural") : (await doExemplo()).mural)

export async function aPlatina(id) {
  if (process.env.FONTE) return daFonte(`platina?id=${encodeURIComponent(id)}`)
  const { platinas } = await doExemplo()
  if (!Object.hasOwn(platinas, id)) throw naoTem()
  return platinas[id]
}
