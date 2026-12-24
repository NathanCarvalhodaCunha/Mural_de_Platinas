import { ORDENS, anoDe, ordena, recordes } from "../../comum/contas.js"
import { dia, haQuanto, intervalo, mesEAno, numero, porcento, quantos, tempoDeJogo } from "../../comum/texto.js"
import { Capa } from "../pecas/Capa.jsx"
import { Cartao } from "../pecas/Cartao.jsx"
import { Icone } from "../pecas/Icone.jsx"
import { adianta } from "./dados.js"

const DE_PRIMEIRA = 6
const soma = (lista, valor) => lista.reduce((total, item) => total + (valor(item) ?? 0), 0)

// As cores do nível da Steam mudam a cada dez; aqui o nível é o número de platinas
const CORES = ["#9b9b9b", "#c02942", "#d95b43", "#fecc23", "#467a3c", "#4e8ddb", "#7652c9", "#c252c9", "#542437", "#997c52"]
const corDoNivel = (quantas) => CORES[Math.floor((quantas % 100) / 10)]

function endereco({ ordem, ano }) {
  const dados = new URLSearchParams()
  if (ordem !== "destaques") dados.set("ordem", ordem)
  if (ano) dados.set("ano", ano)
  return dados.size ? `/?${dados}` : "/"
}

export function Mural({ mural, dados }) {
  const { perfil, platinas, raras } = mural
  const ordem = Object.hasOwn(ORDENS, dados.get("ordem") ?? "") ? dados.get("ordem") : "destaques"
  const anos = agrupa(platinas)
  const ano = anos.some(([um]) => um === Number(dados.get("ano"))) ? Number(dados.get("ano")) : null
  const visiveis = ordena(ano ? platinas.filter(({ em }) => anoDe(em) === ano) : platinas, ordem, perfil.vitrine)

  return (
    <>
      <Perfil perfil={perfil} platinas={platinas} />
      <div class="colunas">
        <aside class="lado-cima">
          {platinas.length > 0 && <p class="estado">Última platina {haQuanto(platinas[0].em)}</p>}
          <nav class="anos" aria-label="Filtrar por ano">
            <a href={endereco({ ordem })} aria-current={ano ? undefined : "true"}>
              <b>
                Todos<i> os anos</i>
              </b>{" "}
              <span>{platinas.length}</span>
            </a>
            {anos.map(([um, lista]) => (
              <a key={um} href={endereco({ ordem, ano: um })} aria-current={um === ano ? "true" : undefined}>
                {um} <span>{lista.length}</span>
              </a>
            ))}
          </nav>
        </aside>

        <section class="quadro" aria-labelledby="titulo-do-mural">
          <h2 id="titulo-do-mural">Jogos platinados{ano ? ` em ${ano}` : ""}</h2>
          <div class="miolo">
            <Numeros platinas={visiveis} />
            <nav class="ordens" aria-label="Ordem do mural">
              {Object.entries(ORDENS).map(([chave, { nome }]) => (
                <a key={chave} href={endereco({ ordem: chave, ano })} aria-current={chave === ordem ? "true" : undefined}>
                  {nome}
                </a>
              ))}
            </nav>
            {visiveis.length ? <Cartoes platinas={visiveis} ordem={ordem} comAnos={ordem === "recentes" && !ano} /> : <p class="vazio">A primeira platina ainda não chegou ao mural.</p>}
          </div>
        </section>

        <aside class="lado-baixo">
          <div class="acompanha">
            <MaisRaras raras={raras} />
            {platinas.length > 1 && <Recordes platinas={platinas} />}
          </div>
        </aside>
      </div>
    </>
  )
}

function agrupa(platinas) {
  const grupos = new Map()
  for (const platina of platinas) grupos.set(anoDe(platina.em), [...(grupos.get(anoDe(platina.em)) ?? []), platina])
  return [...grupos]
}

function Perfil({ perfil, platinas }) {
  const [ultima] = platinas
  return (
    <header class="perfil">
      <div class="retrato">
        <img class="avatar" src={perfil.avatar} alt="" width="184" height="184" />
        {perfil.moldura && (
          <picture>
            {perfil.molduraParada && <source media="(prefers-reduced-motion: reduce)" srcset={perfil.molduraParada} />}
            <img class="moldura" src={perfil.moldura} alt="" width="224" height="224" fetchpriority="low" />
          </picture>
        )}
      </div>
      <div class="apresenta">
        <h1 tabIndex={-1}>
          <span class="so-leitor">Mural de platinas de </span>
          {perfil.nome}
        </h1>
        <p>{perfil.frase}</p>
      </div>
      <div class="placar">
        <p class="nivel">
          Platinas <span style={{ borderColor: corDoNivel(platinas.length) }}>{platinas.length}</span>
        </p>
        {ultima && (
          <a class="insignia" href={`/platina/${ultima.id}`} onPointerEnter={() => adianta(ultima.id)}>
            <Capa nome={ultima.nome} artes={ultima.artes} />
            <span>
              <b>{ultima.nome}</b>
              <small>{dia(ultima.em)}</small>
            </span>
          </a>
        )}
      </div>
    </header>
  )
}

const Numeros = ({ platinas }) => (
  <dl class="numeros">
    <div>
      <dt>{platinas.length === 1 ? "platina" : "platinas"}</dt>
      <dd>{numero(platinas.length)}</dd>
    </div>
    <div>
      <dt>conquistas</dt>
      <dd>{numero(soma(platinas, ({ total }) => total))}</dd>
    </div>
    <div>
      <dt>raras</dt>
      <dd>{numero(soma(platinas, (platina) => platina.raras))}</dd>
    </div>
    <div>
      <dt>horas</dt>
      <dd>{numero(soma(platinas, ({ minutos }) => minutos) / 60)}</dd>
    </div>
  </dl>
)

function Cartoes({ platinas, ordem, comAnos }) {
  const grupos = comAnos ? agrupa(platinas) : [[null, platinas]]
  return grupos.map(([ano, lista], qual) => (
    <section key={ano ?? "todas"}>
      {ano && (
        <h3 class="ano">
          {ano} <span>{quantos(lista.length, "platina", "platinas")}</span>
        </h3>
      )}
      <ul class={["recentes", "raras", "horas"].includes(ordem) ? "cartoes com-data" : "cartoes"}>
        {lista.map((platina, i) => (
          <li key={platina.id}>
            <a class="cartao" href={`/platina/${platina.id}`} onPointerEnter={() => adianta(platina.id)} onFocus={() => adianta(platina.id)}>
              <Cartao platina={platina} ordem={ordem} adiada={qual > 0 || i >= DE_PRIMEIRA} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  ))
}

const MaisRaras = ({ raras }) =>
  raras.length > 0 && (
    <section class="quadro">
      <h2>Conquistas mais raras</h2>
      <ul class="miolo linhas">
        {raras.map((conquista) => (
          <li key={conquista.platina + conquista.nome}>
            <a href={`/platina/${conquista.platina}`} onPointerEnter={() => adianta(conquista.platina)}>
              <Icone conquista={conquista} appid={conquista.appid} tamanho={40} />
              <span class="linha-texto">
                <b>{conquista.nome}</b>
                <small>{conquista.jogo}</small>
              </span>
              <span class="linha-valor">{porcento(conquista.porcento)}</span>
            </a>
          </li>
        ))}
      </ul>
      <p class="explica">Quantos jogadores têm cada uma, segundo a Steam.</p>
    </section>
  )

function Recordes({ platinas }) {
  const { longa, rapida, cheia, primeira } = recordes(platinas)
  const linhas = [
    longa && ["Mais horas", longa, tempoDeJogo(longa.minutos)],
    rapida && ["Mais rápida", rapida, intervalo(rapida.em - rapida.inicio)],
    cheia && ["Mais conquistas", cheia, numero(cheia.total)],
    primeira && ["Primeira de todas", primeira, mesEAno(primeira.em)],
  ].filter(Boolean)
  return (
    <section class="quadro">
      <h2>Recordes</h2>
      <ul class="miolo linhas">
        {linhas.map(([titulo, platina, valor]) => (
          <li key={titulo}>
            <a href={`/platina/${platina.id}`} onPointerEnter={() => adianta(platina.id)}>
              <span class="linha-texto">
                <small>{titulo}</small>
                <b>{platina.nome}</b>
              </span>
              <span class="linha-valor">{valor}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
