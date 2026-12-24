// Troca de página sem recarregar
import { useEffect, useState } from "preact/hooks"

const aqui = () => ({ caminho: location.pathname, dados: new URLSearchParams(location.search) })
const anota = () => history.replaceState({ ...history.state, rolagem: scrollY }, "")

// meu(caminho) diz quais endereços este programa abre; passa(mostra, de, para) anima a troca
export function useRota({ meu, passa }) {
  const [lugar, setLugar] = useState(aqui)

  useEffect(() => {
    let atual = location.pathname
    history.scrollRestoration = "manual"
    scrollTo(0, history.state?.rolagem ?? 0)

    const chega = () => {
      const de = atual
      atual = location.pathname
      const mostra = async () => {
        setLugar(aqui())
        await new Promise((pronto) => setTimeout(pronto))
        scrollTo(0, history.state?.rolagem ?? 0)
      }
      return de === atual ? mostra() : passa(mostra, de, atual)
    }
    const clica = (evento) => {
      const link = evento.target.closest?.("a[href]")
      if (!link || evento.defaultPrevented || evento.button || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return
      if (link.target || link.origin !== location.origin || link.hash || !meu(link.pathname)) return
      evento.preventDefault()
      if (link.href === location.href) return
      anota()
      history.pushState({ rolagem: link.pathname === location.pathname ? scrollY : 0 }, "", link.href)
      chega()
    }

    addEventListener("popstate", chega)
    addEventListener("pagehide", anota)
    document.addEventListener("click", clica)
    return () => {
      removeEventListener("popstate", chega)
      removeEventListener("pagehide", anota)
      document.removeEventListener("click", clica)
    }
  }, [])

  return lugar
}
