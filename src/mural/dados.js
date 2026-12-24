// O que o mural sabe: os dados que já vieram na página e os que ele busca depois
import { useEffect, useState } from "preact/hooks"
import { pede } from "../pecas/pede.js"

const { mural, platina, perfil = null, aviso = null, steam } = JSON.parse(document.getElementById("dados").textContent)
export { aviso, steam }

export const NO_MURAL = "mural"
export const daPlatina = (id) => `platina?id=${encodeURIComponent(id)}`

const guardado = new Map()
if (mural) guardado.set(NO_MURAL, mural)
if (platina) guardado.set(daPlatina(platina.id), platina)

export const oPerfil = () => guardado.get(NO_MURAL)?.perfil ?? perfil
// Enquanto a página da platina não chega, o que o cartão já mostrava serve de começo
export const doCartao = (id) => guardado.get(NO_MURAL)?.platinas.find((uma) => uma.id === id) ?? null

const pedidos = new Map()
function busca(rota) {
  if (guardado.has(rota)) return Promise.resolve()
  if (!pedidos.has(rota)) {
    pedidos.set(
      rota,
      pede(rota)
        .then((dados) => void guardado.set(rota, dados))
        .finally(() => pedidos.delete(rota)),
    )
  }
  return pedidos.get(rota)
}
export const adianta = (id) => void busca(daPlatina(id)).catch(() => {})

export function useDados(rota) {
  const [vez, setVez] = useState(0)
  const [erro, setErro] = useState(null)
  useEffect(() => {
    if (guardado.has(rota)) return
    let vale = true
    setErro(null)
    busca(rota).then(
      () => vale && setVez((n) => n + 1),
      (motivo) => vale && setErro(motivo),
    )
    return () => {
      vale = false
    }
  }, [rota, erro === null ? 0 : vez])
  return { dados: guardado.get(rota) ?? null, erro, tentaDeNovo: () => (setErro(null), setVez((n) => n + 1)) }
}
