// O gráfico do caminho: quantas conquistas eu tinha em cada momento, da primeira à última
import { useLayoutEffect, useRef, useState } from "preact/hooks"
import { diaDe } from "../../comum/contas.js"
import { dia, diaSemAno, hora, mesDe, quantos } from "../../comum/texto.js"
import { Icone } from "../pecas/Icone.jsx"

const ALTURA = 210
const MARGEM = { cima: 14, direita: 34, baixo: 26, esquerda: 30 }
const LARGURA_DO_DIA = 92
const LARGURA_DO_MES = 56
const DICA = 230

const HORA = 3600
const DIA = 24 * HORA
const FUSO = 3 * HORA // São Paulo
const PASSOS = [HORA / 12, HORA / 6, HORA / 4, HORA / 2, HORA, 2 * HORA, 3 * HORA, 6 * HORA, 12 * HORA, DIA, 2 * DIA, 3 * DIA, 5 * DIA, 7 * DIA, 14 * DIA]

function marcasDosMeses(inicio, fim, largura) {
  const [ano, mes] = diaDe(inicio).split("-").map(Number)
  const meses = []
  for (let i = 1; ; i++) {
    const em = Date.UTC(ano, mes - 1 + i, 1) / 1000 + FUSO
    if (em > fim) break
    meses.push({ em, nome: mesDe(em) })
  }
  const pula = Math.ceil(meses.length / (largura / LARGURA_DO_MES))
  return meses.filter((_, i) => i % pula === 0)
}

// Marcas em horas redondas, à meia-noite ou no começo do mês, tantas quantas couberem
function marcasDoTempo(inicio, fim, largura) {
  const passo = PASSOS.find((segundos) => (fim - inicio) / segundos <= Math.floor(largura / LARGURA_DO_DIA))
  if (!passo || fim - inicio > 75 * DIA) return marcasDosMeses(inicio, fim, largura)
  const marcas = []
  for (let em = Math.ceil((inicio - FUSO) / passo) * passo + FUSO; em <= fim; em += passo) marcas.push(em)
  return marcas.map((em) => ({ em, nome: passo < DIA ? hora(em) : diaSemAno(em) }))
}

function marcasDaConta(total) {
  const passo = [1, 2, 5, 10, 20, 25, 50, 100].find((um) => total / um <= 5) ?? 200
  return Array.from({ length: Math.floor(total / passo) + 1 }, (_, i) => i * passo)
}

export function Caminho({ conquistas, appid }) {
  const caixa = useRef(null)
  const [largura, setLargura] = useState(0)
  const [olhada, setOlhada] = useState(null)

  useLayoutEffect(() => {
    const mede = () => setLargura(caixa.current.clientWidth)
    mede()
    const olho = new ResizeObserver(mede)
    olho.observe(caixa.current)
    return () => olho.disconnect()
  }, [])

  const total = conquistas.length
  const inicio = conquistas[0].em
  const fim = conquistas.at(-1).em
  const base = ALTURA - MARGEM.baixo
  const x = (em) => MARGEM.esquerda + ((em - inicio) / (fim - inicio)) * (largura - MARGEM.esquerda - MARGEM.direita)
  const y = (quantas) => base - (quantas / total) * (base - MARGEM.cima)
  const escada = conquistas.map(({ em }, i) => `H${x(em).toFixed(1)}V${y(i + 1).toFixed(1)}`).join("")
  const linha = `M${MARGEM.esquerda} ${base}${escada}`

  const procura = (evento) => {
    const ponto = evento.clientX - caixa.current.getBoundingClientRect().left
    const distancias = conquistas.map(({ em }) => Math.abs(x(em) - ponto))
    setOlhada(distancias.lastIndexOf(Math.min(...distancias)))
  }
  const anda = (evento) => {
    const agora = olhada ?? total - 1
    const destino = { ArrowRight: agora + 1, ArrowUp: agora + 1, ArrowLeft: agora - 1, ArrowDown: agora - 1, Home: 0, End: total - 1 }[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    setOlhada(Math.max(0, Math.min(total - 1, destino)))
  }

  const vista = olhada === null ? null : conquistas[olhada]
  const frase = (i) => `${i + 1}ª conquista, ${conquistas[i].nome}, em ${dia(conquistas[i].em)} às ${hora(conquistas[i].em)}`

  return (
    <div
      ref={caixa}
      class="caminho"
      role="slider"
      tabIndex={0}
      aria-label={`Caminho até a platina: ${quantos(total, "conquista", "conquistas")} entre ${dia(inicio)} e ${dia(fim)}`}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={(olhada ?? total - 1) + 1}
      aria-valuetext={frase(olhada ?? total - 1)}
      onPointerMove={procura}
      onPointerDown={procura}
      onPointerLeave={() => setOlhada(null)}
      onKeyDown={anda}
      onFocus={(evento) => evento.currentTarget.matches(":focus-visible") && setOlhada((qual) => qual ?? total - 1)}
      onBlur={() => setOlhada(null)}
    >
      {largura > 0 && (
        <svg width={largura} height={ALTURA} aria-hidden="true">
          {marcasDaConta(total).map((quantas) => (
            <g key={quantas}>
              <line class="grade" x1={MARGEM.esquerda} x2={largura - MARGEM.direita} y1={y(quantas)} y2={y(quantas)} />
              <text x={MARGEM.esquerda - 8} y={y(quantas) + 4} text-anchor="end">
                {quantas}
              </text>
            </g>
          ))}
          {marcasDoTempo(inicio, fim, largura).map(({ em, nome }) => (
            <text key={em} x={Math.min(x(em), largura - 24)} y={ALTURA - 6} text-anchor="middle">
              {nome}
            </text>
          ))}
          <path class="area" d={`${linha}V${base}Z`} />
          <path class="linha" d={linha} />
          {vista && <line class="mira" x1={x(vista.em)} x2={x(vista.em)} y1={MARGEM.cima} y2={base} />}
          <circle class="ponto" cx={x(vista?.em ?? fim)} cy={y((olhada ?? total - 1) + 1)} r="5" />
          <text class="fim" x={x(fim) + 10} y={y(total) + 5}>
            {total}
          </text>
        </svg>
      )}
      {vista && (
        <div class="dica" style={{ left: `${Math.max(0, Math.min(largura - DICA, x(vista.em) + (x(vista.em) > largura / 2 ? -DICA - 12 : 12)))}px` }}>
          <Icone conquista={vista} appid={appid} tamanho={40} />
          <p>
            <b>{olhada + 1}ª conquista</b>
            <span>{vista.nome}</span>
            <small>
              {dia(vista.em)}, {hora(vista.em)}
            </small>
          </p>
        </div>
      )}
    </div>
  )
}
