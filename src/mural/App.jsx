import { useEffect } from "preact/hooks"
import { Topo } from "../pecas/Topo.jsx"
import { useRota } from "../pecas/rota.js"
import { NO_MURAL, aviso, daPlatina, doCartao, oPerfil, steam, useDados } from "./dados.js"
import { Mural } from "./Mural.jsx"
import { Platina } from "./Platina.jsx"

const idDe = (caminho) => /^\/platina\/([^/]+)\/?$/.exec(caminho)?.[1] ?? null
const meu = (caminho) => caminho === "/" || Boolean(idDe(caminho))
const COMECO = location.pathname

// Do cartão para a página da platina (e de volta), a capa caminha de um lugar ao outro
async function passa(mostra, de, para) {
  const id = idDe(para) ?? idDe(de)
  const capa = () => document.querySelector(`[data-capa="${CSS.escape(id ?? "")}"]`)
  const troca = async () => {
    await mostra()
    const destino = idDe(para) ? document.querySelector("h1") : capa()?.closest("a")
    destino?.focus({ preventScroll: true })
  }
  if (!document.startViewTransition || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return troca()

  const saindo = capa()
  if (saindo) saindo.style.viewTransitionName = "capa"
  let chegando = null
  const passagem = document.startViewTransition(async () => {
    if (saindo) saindo.style.viewTransitionName = ""
    await troca()
    chegando = saindo && capa()
    if (chegando) chegando.style.viewTransitionName = "capa"
  })
  await passagem.finished.catch(() => {})
  if (chegando) chegando.style.viewTransitionName = ""
}

const Aviso = ({ texto, tentaDeNovo }) => (
  <div class="aviso">
    <h1 tabIndex={-1}>{texto}</h1>
    {tentaDeNovo ? (
      <button type="button" class="botao" onClick={tentaDeNovo}>
        Tentar de novo
      </button>
    ) : (
      <a class="botao" href="/">
        Ver todas as platinas
      </a>
    )}
  </div>
)

const Falhou = ({ erro, tentaDeNovo }) => <Aviso texto={erro.message} tentaDeNovo={erro.status === 404 ? null : tentaDeNovo} />

function PaginaDoMural({ dados }) {
  const { dados: mural, erro, tentaDeNovo } = useDados(NO_MURAL)
  useEffect(() => {
    if (mural) document.title = `Mural de platinas de ${mural.perfil.nome}`
  }, [mural])
  if (erro) return <Falhou erro={erro} tentaDeNovo={tentaDeNovo} />
  return mural ? <Mural mural={mural} dados={dados} /> : <p class="espera">Abrindo o mural…</p>
}

function PaginaDaPlatina({ id }) {
  const { dados, erro, tentaDeNovo } = useDados(daPlatina(id))
  const platina = dados ?? doCartao(id)
  const nome = oPerfil()?.nome
  useEffect(() => {
    if (platina) document.title = `${platina.nome} | Mural de platinas${nome ? ` de ${nome}` : ""}`
  }, [platina, nome])
  if (erro) return <Falhou erro={erro} tentaDeNovo={tentaDeNovo} />
  return platina ? <Platina platina={platina} dono={nome} /> : <p class="espera">Abrindo a platina…</p>
}

export function App() {
  const { caminho, dados } = useRota({ meu, passa })
  const id = idDe(caminho)
  const perfil = oPerfil()

  return (
    <>
      <Topo>
        <a href={steam} target="_blank" rel="noreferrer">
          Perfil na Steam
        </a>
      </Topo>
      {perfil?.fundo && <div class="fundo">{perfil.video ? <video src={perfil.video} poster={perfil.fundo} autoplay muted loop playsInline /> : <img src={perfil.fundo} alt="" />}</div>}
      <main class="pagina">
        {aviso && caminho === COMECO ? <Aviso texto={aviso} /> : id ? <PaginaDaPlatina id={decodeURIComponent(id)} key={id} /> : <PaginaDoMural dados={dados} />}
      </main>
      <footer class="rodape">
        <p>Os nomes, as capas e as conquistas vêm das páginas públicas da Steam. Este site não tem ligação com a Valve.</p>
      </footer>
    </>
  )
}
