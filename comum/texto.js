// Datas, horas e números escritos do jeito brasileiro, sempre no horário de São Paulo
import { diaDe, diasEntre } from "./contas.js"

const NO_BRASIL = { timeZone: "America/Sao_Paulo" }
const curto = new Intl.DateTimeFormat("pt-BR", { ...NO_BRASIL, day: "numeric", month: "short", year: "numeric" })
const longo = new Intl.DateTimeFormat("pt-BR", { ...NO_BRASIL, day: "numeric", month: "long", year: "numeric" })
const semAno = new Intl.DateTimeFormat("pt-BR", { ...NO_BRASIL, day: "numeric", month: "short" })
const mes = new Intl.DateTimeFormat("pt-BR", { ...NO_BRASIL, month: "short" })
const mesComAno = new Intl.DateTimeFormat("pt-BR", { ...NO_BRASIL, month: "short", year: "numeric" })
const relogio = new Intl.DateTimeFormat("pt-BR", { ...NO_BRASIL, hour: "2-digit", minute: "2-digit" })
const umaCasa = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 })
const inteiro = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 })

export const dia = (em) => curto.format(em * 1000) // 24 de jun. de 2026
export const diaPorExtenso = (em) => longo.format(em * 1000)
export const diaSemAno = (em) => semAno.format(em * 1000)
export const mesEAno = (em) => mesComAno.format(em * 1000)
// Janeiro mostra o ano, para marcar a virada
export const mesDe = (em) => (diaDe(em).slice(5, 7) === "01" ? diaDe(em).slice(0, 4) : mes.format(em * 1000))
export const hora = (em) => relogio.format(em * 1000)
export const numero = (valor) => inteiro.format(valor)
export const porcento = (valor) => `${umaCasa.format(valor)}%`
export const quantos = (valor, um, varios) => `${numero(valor)} ${valor === 1 ? um : varios}`

// Como na Steam: até duas horas, em minutos
export const tempoDeJogo = (minutos) => (minutos < 120 ? `${numero(minutos)} min` : `${umaCasa.format(minutos / 60)} h`)

export function intervalo(segundos) {
  const minutos = Math.max(1, Math.round(segundos / 60))
  if (minutos < 60) return `${minutos} min`
  if (minutos < 48 * 60) return `${Math.floor(minutos / 60)} h${minutos % 60 ? ` ${minutos % 60} min` : ""}`
  return `${numero(Math.round(minutos / 60 / 24))} dias`
}

export function haQuanto(em, agora = Date.now() / 1000) {
  const dias = diasEntre(em, agora)
  if (dias <= 0) return "hoje"
  if (dias === 1) return "ontem"
  if (dias < 45) return `há ${dias} dias`
  if (dias < 365) return `há ${Math.round(dias / 30.4)} meses`
  return `há ${quantos(Math.floor(dias / 365), "ano", "anos")}`
}
