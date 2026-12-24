import assert from "node:assert/strict"
import { test } from "node:test"
import { diaMaisCheio, eRara, ordena, recordes } from "../comum/contas.js"
import { haQuanto, intervalo, mesDe, tempoDeJogo } from "../comum/texto.js"

test("datas e intervalos por extenso", () => {
  const agora = Date.UTC(2026, 11, 24, 12) / 1000
  const antes = (dias) => haQuanto(agora - dias * 86400, agora)
  assert.deepEqual([0, 1, 3, 44, 60, 364, 400, 800].map(antes), ["hoje", "ontem", "há 3 dias", "há 44 dias", "há 2 meses", "há 12 meses", "há 1 ano", "há 2 anos"])
  assert.equal(haQuanto(Date.UTC(2026, 11, 24, 2) / 1000, agora), "ontem", "23h em São Paulo ainda é o dia anterior")
  assert.deepEqual([12, 119, 120, 4290, 74070].map(tempoDeJogo), ["12 min", "119 min", "2 h", "71,5 h", "1.234,5 h"])
  assert.deepEqual([20, 330, 5400, 7200, 86400 * 116].map(intervalo), ["1 min", "6 min", "1 h 30 min", "2 h", "116 dias"])
  assert.deepEqual([Date.UTC(2026, 0, 5) / 1000, Date.UTC(2026, 4, 5) / 1000].map(mesDe), ["2026", "mai."])
})

const jogo = (nome, em, mais = {}) => ({ nome, em, inicio: em - 100, total: 5, minutos: 60, appid: em, rara: { porcento: 50 }, ...mais })

test("ordens do mural", () => {
  const lista = [jogo("Banana", 1), jogo("abacate", 3, { rara: null, minutos: null }), jogo("Caju", 2, { minutos: 600, rara: { porcento: 1 } })]
  const nomes = (ordem, vitrine) => ordena(lista, ordem, vitrine).map(({ nome }) => nome)
  assert.deepEqual(nomes("recentes"), ["abacate", "Caju", "Banana"])
  assert.deepEqual(nomes("raras"), ["Caju", "Banana", "abacate"])
  assert.deepEqual(nomes("horas"), ["Caju", "Banana", "abacate"])
  assert.deepEqual(nomes("nome"), ["abacate", "Banana", "Caju"])
  assert.deepEqual(nomes("destaques", [1, 2]), ["Banana", "Caju", "abacate"], "a vitrine do perfil vem primeiro")
  assert.deepEqual(nomes("inventada"), ["abacate", "Caju", "Banana"])
})

test("recordes aguentam lista vazia e jogo de uma conquista só", () => {
  assert.deepEqual(recordes([]), { rara: null, longa: null, rapida: null, cheia: null, primeira: null })
  const { rapida } = recordes([jogo("Um", 9, { total: 1, inicio: 9 }), jogo("Dois", 5, { inicio: 1 })])
  assert.equal(rapida.nome, "Dois")
  assert.equal(diaMaisCheio([{ em: null }]), null)
  assert.deepEqual([9.9, 10, null].map((porcento) => eRara({ porcento })), [true, false, false])
})
