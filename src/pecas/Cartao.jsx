import { dia, porcento, quantos, tempoDeJogo } from "../../comum/texto.js"
import { Capa } from "./Capa.jsx"
import { Fita } from "./Fita.jsx"

function segundaLinha({ minutos, rara }, ordem) {
  if (ordem === "raras" && rara) return `A mais rara: ${porcento(rara.porcento)}`
  return minutos === null ? "" : `${tempoDeJogo(minutos)} de jogo`
}

// O conteúdo de um cartão do mural
export const Cartao = ({ platina, ordem, adiada = false }) => {
  const { id, nome, plataforma, em, artes, total, raras } = platina
  return (
    <>
      <Capa nome={nome} artes={artes} alt={nome} loading={adiada ? "lazy" : "eager"} data-capa={id} />
      <span class="cartao-faixa">
        <span class="cartao-quando">
          <span>{dia(em)}</span>
          <small>{segundaLinha(platina, ordem)}</small>
        </span>
        <span class="cartao-quanto">
          <b>{total ? quantos(total, "conquista", "conquistas") : "Platina"}</b>
          <small>{total ? raras > 0 && quantos(raras, "rara", "raras") : plataforma}</small>
        </span>
        <Fita />
      </span>
    </>
  )
}
