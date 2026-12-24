// Contas feitas em cima das conquistas de um jogo

// A Steam chama de rara a conquista que menos de 10% dos jogadores têm
const LIMITE_DE_RARA = 10
export const eRara = ({ porcento }) => porcento !== null && porcento < LIMITE_DE_RARA

export const naOrdem = (conquistas) => [...conquistas].sort((a, b) => (a.em ?? 0) - (b.em ?? 0))
export const porRaridade = (conquistas) => [...conquistas].sort((a, b) => (a.porcento ?? 101) - (b.porcento ?? 101) || (a.em ?? 0) - (b.em ?? 0))

const UM_DIA = 86400
const formatoDoDia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" })
export const diaDe = (em) => formatoDoDia.format(em * 1000) // 2026-06-24
export const anoDe = (em) => Number(diaDe(em).slice(0, 4))
export const diasEntre = (a, b) => Math.round((Date.parse(diaDe(b)) - Date.parse(diaDe(a))) / 1000 / UM_DIA)

// O dia em que vieram mais conquistas de uma vez
export function diaMaisCheio(conquistas) {
  const dias = new Map()
  for (const { em } of conquistas) if (em) dias.set(diaDe(em), { em, quantas: (dias.get(diaDe(em))?.quantas ?? 0) + 1 })
  return [...dias.values()].sort((a, b) => b.quantas - a.quantas)[0] ?? null
}

const maior = (lista, valor) => lista.reduce((melhor, item) => (valor(item) === null || (melhor && valor(melhor) >= valor(item)) ? melhor : item), null)
const menor = (lista, valor) => maior(lista, (item) => (valor(item) === null ? null : -valor(item)))

// As platinas que se destacam. Jogo de uma conquista só não disputa a mais rápida: não teve caminho.
export function recordes(platinas) {
  const caminho = ({ inicio, em, total }) => (total > 1 && inicio && em > inicio ? em - inicio : null)
  return {
    rara: menor(platinas, ({ rara }) => rara?.porcento ?? null),
    longa: maior(platinas, ({ minutos }) => minutos ?? null),
    rapida: menor(platinas, caminho),
    cheia: maior(platinas, ({ total }) => total || null),
    primeira: menor(platinas, ({ em }) => em),
  }
}

export const ORDENS = {
  destaques: { nome: "Destaques" },
  recentes: { nome: "Recentes", compara: (a, b) => b.em - a.em },
  raras: { nome: "Raras", compara: (a, b) => (a.rara?.porcento ?? 101) - (b.rara?.porcento ?? 101) },
  horas: { nome: "Horas", compara: (a, b) => (b.minutos ?? -1) - (a.minutos ?? -1) },
  nome: { nome: "A–Z", compara: (a, b) => a.nome.localeCompare(b.nome, "pt-BR") },
}

// Nos destaques, vêm primeiro os jogos da vitrine do perfil, na ordem em que estão lá
export function ordena(platinas, ordem, vitrine = []) {
  const recentes = [...platinas].sort(ORDENS.recentes.compara)
  if (ORDENS[ordem]?.compara) return recentes.sort(ORDENS[ordem].compara)
  const lugar = ({ appid }) => (vitrine.includes(appid) ? vitrine.indexOf(appid) : vitrine.length)
  return recentes.sort((a, b) => lugar(a) - lugar(b))
}
