import assert from "node:assert/strict"
import test from "node:test"
import { calculate, draftToCalcInput } from "./custo.ts"
import { defaultPrinter } from "./impressora-store.ts"
import { aplicarFilamento, parseFilamentos, type Filamento } from "./filamento-store.ts"

const pla: Filamento = { id: "f1", name: "PLA preto", hex: "#111111", price: "90" }

test("escolher o filamento copia nome, amostra e R$/kg e deixa as gramas", () => {
  const cor = aplicarFilamento(
    { id: "c1", name: "", hex: "#000000", price: "", grams: "40" },
    pla
  )
  assert.equal(cor.name, "PLA preto")
  assert.equal(cor.hex, "#111111")
  assert.equal(cor.price, "90")
  assert.equal(cor.grams, "40")
  assert.equal(cor.id, "c1")

  const mesa = aplicarFilamento(
    { id: "m1", hours: "1", minutes: "0", name: "", hex: "#000000", price: "", grams: "40" },
    pla
  )
  assert.equal(mesa.price, "90")
  assert.equal(mesa.grams, "40")
  assert.equal(mesa.hours, "1")
  assert.equal(mesa.minutes, "0")

  const result = calculate(
    draftToCalcInput(
      {
        mode: "peca",
        copies: "1",
        hours: "0",
        minutes: "0",
        labor: "0",
        colorMode: "multicolor",
        grams: "",
        colors: [cor],
      },
      defaultPrinter
    )
  )
  const material = result.colors[0]?.material ?? null
  assert.ok(material !== null)
  assert.ok(Math.abs(material - 3.6) < 1e-9)
})

test("lista vazia e id repetido", () => {
  assert.deepEqual(parseFilamentos(null), [])
  assert.deepEqual(parseFilamentos(""), [])
  assert.deepEqual(parseFilamentos("nao-json"), [])
  assert.deepEqual(parseFilamentos("{}"), [])
  const lista = parseFilamentos(
    JSON.stringify({
      filaments: [
        { id: "a", name: "um", hex: "#111111", price: "90" },
        { id: "a", name: "dois", hex: "#222222", price: "80" },
        { name: "sem id", hex: "#333333", price: "1" },
      ],
    })
  )
  assert.equal(lista.length, 1)
  assert.equal(lista[0].name, "um")
  assert.equal(lista[0].price, "90")
})
