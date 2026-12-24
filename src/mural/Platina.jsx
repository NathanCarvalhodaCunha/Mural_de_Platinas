import { useState } from "preact/hooks"
import { diaMaisCheio, naOrdem, porRaridade } from "../../comum/contas.js"
import { LOJA } from "../../comum/site.js"
import { dia, diaPorExtenso, hora, intervalo, porcento, quantos, tempoDeJogo } from "../../comum/texto.js"
import { Capa } from "../pecas/Capa.jsx"
import { Fita } from "../pecas/Fita.jsx"
import { Icone } from "../pecas/Icone.jsx"
import { Polegar } from "../pecas/Polegar.jsx"
import { Caminho } from "./Caminho.jsx"
import { adianta, steam } from "./dados.js"

const momento = (em) => `${dia(em)}, ${hora(em)}`

export function Platina({ platina, dono }) {
  const { id, appid, nome, artes, conquistas } = platina
  return (
    <article class="platina">
      <nav class="trilha" aria-label="Você está em">
        <a href="/">{dono ?? "Mural"}</a>
        <span aria-hidden="true">»</span>
        <span aria-current="page">{nome}</span>
      </nav>

      <header class="destaque">
        <div class={artes.capa ? "heroi" : "heroi sem-arte"}>
          {artes.capa && <img class={artes.heroi ? "heroi-arte" : "heroi-arte borrada"} src={artes.heroi ?? artes.grande ?? artes.capa} alt="" />}
          <div class="heroi-nome">
            {artes.capa && <Capa nome={nome} artes={artes} data-capa={id} />}
            <h1 tabIndex={-1}>{nome}</h1>
          </div>
        </div>
        <Placa platina={platina} />
      </header>

      {conquistas ? (
        <div class="colunas">
          <div class="lado-principal">
            <Opiniao platina={platina} />
            {conquistas.length > 2 && platina.inicio < naOrdem(conquistas).at(-1).em && (
              <section class="quadro">
                <h2>Caminho até a platina</h2>
                <div class="miolo">
                  <Caminho conquistas={naOrdem(conquistas)} appid={appid} />
                </div>
              </section>
            )}
            {conquistas.length > 0 && <Conquistas conquistas={conquistas} appid={appid} />}
          </div>
          <aside class="lado-cima">
            <Ficha platina={platina} />
          </aside>
          <nav class="lado-baixo" aria-label="Outras platinas">
            <Vizinha titulo="Próxima platina" platina={platina.depois} />
            <Vizinha titulo="Platina anterior" platina={platina.antes} />
          </nav>
        </div>
      ) : (
        <p class="espera">Buscando as conquistas…</p>
      )}
    </article>
  )
}

// A faixa embaixo da arte, como na página do jogo na biblioteca da Steam
const Placa = ({ platina: { em, minutos, total, faltam, raras, plataforma } }) => (
  <dl class="placa">
    <Fita />
    <div>
      <dt>Platinado em</dt>
      <dd>{diaPorExtenso(em)}</dd>
    </div>
    {minutos !== null && (
      <div>
        <dt>Tempo de jogo</dt>
        <dd>{tempoDeJogo(minutos)}</dd>
      </div>
    )}
    {total > 0 ? (
      <div class="placa-conquistas">
        <dt>Conquistas</dt>
        <dd>
          {total}/{total + faltam}
          <span class="barra">
            <span style={{ width: `${(total / (total + faltam)) * 100}%` }} />
          </span>
        </dd>
      </div>
    ) : (
      <div>
        <dt>Plataforma</dt>
        <dd>{plataforma}</dd>
      </div>
    )}
    {raras > 0 && (
      <div>
        <dt>Raras</dt>
        <dd>{raras}</dd>
      </div>
    )}
  </dl>
)

// Do mesmo jeito que uma análise na loja da Steam
function Opiniao({ platina: { recomendo, dificuldade, nota, comentario, minutos } }) {
  if (recomendo === null && !dificuldade && !nota && !comentario) return null
  return (
    <section class="quadro">
      <h2>O que achei</h2>
      <div class="miolo opiniao">
        {recomendo !== null && (
          <p class={recomendo ? "veredito" : "veredito nao"}>
            <Polegar baixo={!recomendo} />
            <span>
              <b>{recomendo ? "Recomendo" : "Não recomendo"}</b>
              {minutos !== null && <small>{tempoDeJogo(minutos)} de jogo</small>}
            </span>
          </p>
        )}
        {comentario && <p class="comentario">{comentario}</p>}
        {(dificuldade || nota) && (
          <dl class="notas">
            <Nota nome="Dificuldade" valor={dificuldade} />
            <Nota nome="Nota" valor={nota} />
          </dl>
        )}
      </div>
    </section>
  )
}

const Nota = ({ nome, valor }) =>
  valor && (
    <div>
      <dt>{nome}</dt>
      <dd>
        {valor} de 10
        <span class="barra">
          <span style={{ width: `${valor * 10}%` }} />
        </span>
      </dd>
    </div>
  )

const ORDENS = { data: "Por data", raridade: "Por raridade" }

function Conquistas({ conquistas, appid }) {
  const [ordem, setOrdem] = useState("data")
  const emOrdem = naOrdem(conquistas)
  const lista = ordem === "data" ? emOrdem.toReversed() : porRaridade(conquistas)
  const ultima = emOrdem.at(-1)
  return (
    <section class="quadro">
      <h2>Conquistas</h2>
      <div class="miolo">
        <div class="ordens" role="group" aria-label="Ordem das conquistas">
          {Object.entries(ORDENS).map(([chave, nome]) => (
            <button key={chave} type="button" aria-pressed={chave === ordem} onClick={() => setOrdem(chave)}>
              {nome}
            </button>
          ))}
        </div>
        <ol class="conquistas">
          {lista.map((conquista) => (
            <li key={conquista.nome + conquista.icone}>
              <Icone conquista={conquista} appid={appid} />
              <div class="conquista-texto">
                <b>{conquista.nome}</b>
                {conquista.texto && <p>{conquista.texto}</p>}
              </div>
              <div class="conquista-lado">
                {conquista === ultima && (
                  <span class="fechou">
                    <Fita /> Fechou a platina
                  </span>
                )}
                {conquista.em && <time dateTime={new Date(conquista.em * 1000).toISOString()}>{momento(conquista.em)}</time>}
                {conquista.porcento !== null && <span>{porcento(conquista.porcento)} dos jogadores</span>}
              </div>
              {conquista.porcento !== null && <span class="parte" style={{ width: `${conquista.porcento}%` }} />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Ficha({ platina: { appid, plataforma, jogo, conquistas, inicio, rara, em } }) {
  // Sem nada da Steam, a faixa do alto já disse tudo
  if (!appid) return null
  const ultima = naOrdem(conquistas).at(-1)
  const cheio = diaMaisCheio(conquistas)
  const linhas = [
    inicio && ["Primeira conquista", momento(inicio)],
    ultima?.em && ["Última conquista", momento(ultima.em)],
    inicio && em > inicio && ["Do começo à platina", intervalo(em - inicio)],
    cheio?.quantas > 1 && ["Dia mais cheio", `${dia(cheio.em)}, com ${quantos(cheio.quantas, "conquista", "conquistas")}`],
    ["Plataforma", plataforma],
    jogo.estudio && ["Estúdio", jogo.estudio],
    jogo.lancamento && ["Lançamento do jogo", dia(jogo.lancamento)],
  ].filter(Boolean)
  return (
    <>
      {rara && (
        <section class="quadro">
          <h2>A mais rara</h2>
          <div class="miolo mais-rara">
            <Icone conquista={rara} appid={appid} tamanho={64} />
            <p>
              <b>{rara.nome}</b>
              {porcento(rara.porcento)} dos jogadores têm
            </p>
          </div>
        </section>
      )}
      <section class="quadro">
        <h2>Ficha</h2>
        <dl class="miolo ficha">
          {linhas.map(([nome, valor]) => (
            <div key={nome}>
              <dt>{nome}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        {appid && (
          <div class="botoes">
            <a class="botao" href={`${LOJA}${appid}`} target="_blank" rel="noreferrer">
              Ver na loja
            </a>
            {plataforma === "Steam" && (
              <a class="botao" href={`${steam}/stats/${appid}/achievements/`} target="_blank" rel="noreferrer">
                Ver na Steam
              </a>
            )}
          </div>
        )}
      </section>
    </>
  )
}

const Vizinha = ({ titulo, platina }) =>
  platina && (
    <a class="vizinha" href={`/platina/${platina.id}`} onPointerEnter={() => adianta(platina.id)}>
      <Capa nome={platina.nome} artes={platina.artes} loading="lazy" />
      <span>
        <small>{titulo}</small>
        <b>{platina.nome}</b>
      </span>
    </a>
  )
