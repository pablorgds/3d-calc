import "./resolver-ts.ts"
import assert from "node:assert/strict"
import test from "node:test"
import type { Filamento } from "./filamento-store.ts"

const { calculate, draftToCalcInput } = await import("./custo.ts")
const {
  aplicarEscolha,
  aplicarCliqueApagar,
  digitarEstaCor,
  escolherDaLista,
  gravarNaLista,
  ordenarFilamentos,
  podeGravarFilamento,
} = await import("./filamento-store.ts")
const { defaultPrinter } = await import("./impressora-store.ts")
const { textoOrcamento } = await import("./vistas.ts")

function item(overrides: Partial<Filamento> = {}): Filamento {
  return { id: "f", name: "PLA", hex: "#111111", price: "80", brand: "", ...overrides }
}

function recusado(price: string) {
  const candidato = item({ price })
  const checagem = podeGravarFilamento(candidato)
  assert.equal(checagem.ok, false)
  if (checagem.ok) throw new Error("gravou")
  assert.equal(gravarNaLista([], candidato), null)
  return checagem.aviso
}

test("filamento nome vazio", () => {
  const lista: Filamento[] = []
  const candidato = item({ name: "" })
  assert.equal(podeGravarFilamento(candidato).ok, false)
  assert.equal(gravarNaLista(lista, candidato), null)
  assert.deepEqual(lista, [])
})

test("filamento preco vazio", () => {
  assert.equal(recusado(""), "Campo vazio.")
})

test("filamento preco espacos", () => {
  assert.equal(recusado("   "), "Campo vazio.")
})

test("filamento preco abc", () => {
  assert.equal(recusado("abc"), "Use zero ou um número positivo.")
})

test("filamento preco negativo", () => {
  assert.equal(recusado("-1"), "Use zero ou um número positivo.")
})

test("filamento hex vazio", () => {
  const candidato = item({ hex: "" })
  assert.equal(podeGravarFilamento(candidato).ok, false)
  assert.equal(gravarNaLista([], candidato), null)
})

test("filamento ordem pt-BR", () => {
  const lista = ordenarFilamentos([
    item({ id: "a", name: "PLA preto", brand: "B", price: "120" }),
    item({ id: "c", name: "PETG", brand: "", price: "90" }),
    item({ id: "b", name: "PLA preto", brand: "A", price: "80" }),
  ])
  assert.deepEqual(
    lista.map((filamento) => `${filamento.name}/${filamento.brand}`),
    ["PETG/", "PLA preto/A", "PLA preto/B"]
  )
})

test("primeiro apagar filamento", () => {
  const lista = [item({ id: "f", name: "PLA preto", price: "80" })]
  const passo = aplicarCliqueApagar(lista, null, "f")
  assert.equal(passo.pendente, "f")
  assert.equal(passo.lista.length, 1)
  assert.equal(passo.lista[0]?.id, "f")
  assert.equal(passo.lista[0]?.name, "PLA preto")
  assert.equal(passo.lista[0]?.price, "80")
})

test("confirmar apagar filamento", () => {
  const lista = [item({ id: "f", name: "PLA preto", price: "80" })]
  const primeiro = aplicarCliqueApagar(lista, null, "f")
  const passo = aplicarCliqueApagar(primeiro.lista, primeiro.pendente, "f")
  assert.equal(passo.pendente, null)
  assert.equal(passo.lista.length, 0)
  assert.equal(passo.lista.some((filamento) => filamento.id === "f"), false)
})

test("escolha copia sem marca", () => {
  const cor = { id: "c", name: "", hex: "#000000", price: "", grams: "12" }
  const copia = aplicarEscolha(cor, item({ name: "PLA preto", hex: "#111111", price: "80", brand: "MarcaRara" }))
  assert.equal(copia.name, "PLA preto")
  assert.equal(copia.hex, "#111111")
  assert.equal(copia.price, "80")
  assert.equal(copia.grams, "12")
  assert.equal(JSON.stringify(copia).includes("MarcaRara"), false)
})

test("segunda escolha substitui", () => {
  const cor = aplicarEscolha(
    { id: "c", name: "PLA preto", hex: "#111111", price: "80", grams: "12" },
    item({ name: "PETG", hex: "#222222", price: "90", brand: "" })
  )
  assert.equal(cor.name, "PETG")
  assert.equal(cor.hex, "#222222")
  assert.equal(cor.price, "90")
  assert.equal(cor.grams, "12")
})

test("digitar esta cor nao limpa", () => {
  const cor = { id: "c", name: "PETG", hex: "#222222", price: "90", grams: "12" }
  assert.deepEqual(digitarEstaCor(cor), cor)
})

test("editar cor nao volta", () => {
  const filamento = item({ price: "90" })
  const cor = { ...aplicarEscolha({ id: "c", name: "", hex: "#000000", price: "", grams: "12" }, filamento), price: "70" }
  assert.equal(cor.price, "70")
  assert.equal(filamento.price, "90")
})

test("escolha usa lista carregada", () => {
  const carregada = [item({ price: "80" })]
  const salva = [{ ...carregada[0], price: "100" }]
  const escolhido = escolherDaLista(carregada, "f")
  assert.ok(escolhido)
  const cor = aplicarEscolha({ id: "c", name: "", hex: "#000000", price: "", grams: "12" }, escolhido)
  assert.equal(cor.price, "80")
  assert.equal(salva[0]?.price, "100")
})

test("material usa preco copiado", () => {
  const filamento = item({ price: "100", brand: "MarcaRara" })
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
        colors: [{ id: "c", name: "PLA preto", hex: "#111111", price: "80", grams: "1000" }],
        mesas: [],
        purge: "0",
      },
      { ...defaultPrinter, watts: "0", energyPrice: "0", printerPrice: "0", lifeHours: "1" }
    )
  )
  assert.equal(result.piece.material, 80)
  assert.equal(filamento.price, "100")
})

test("orcamento sem marca", () => {
  const filamento = item({ brand: "MarcaRara" })
  const result = calculate(
    draftToCalcInput(
      {
        mode: "peca",
        copies: "1",
        hours: "0",
        minutes: "0",
        labor: "0",
        colorMode: "unica",
        grams: "10",
        colors: [{ id: "c", name: "PLA preto", hex: "#111111", price: "80", grams: "10" }],
        mesas: [],
        purge: "",
      },
      { ...defaultPrinter, watts: "0", energyPrice: "0", printerPrice: "0", lifeHours: "1" }
    )
  )
  const texto = textoOrcamento({
    lote: "Suporte",
    clientName: "",
    clientPhone: "",
    printer: { name: "K2 Pro", watts: "0", energyPrice: "0", printerPrice: "0", lifeHours: "1" },
    impressoraRemovida: false,
    mode: "peca",
    result,
  })
  assert.equal(filamento.brand, "MarcaRara")
  assert.equal(texto.includes("MarcaRara"), false)
})

test("mesa copia tempo intacto", () => {
  const mesa = aplicarEscolha(
    { id: "m", hours: "1", minutes: "0", name: "", hex: "#000000", price: "", grams: "10" },
    item({ name: "PLA preto", hex: "#111111", price: "80", brand: "MarcaRara" })
  )
  assert.equal(mesa.name, "PLA preto")
  assert.equal(mesa.hex, "#111111")
  assert.equal(mesa.price, "80")
  assert.equal(mesa.hours, "1")
  assert.equal(mesa.minutes, "0")
  assert.equal(mesa.grams, "10")
  assert.equal(JSON.stringify(mesa).includes("MarcaRara"), false)
})

test("editar mesa nao volta", () => {
  const filamento = item({ price: "80" })
  const mesa = {
    ...aplicarEscolha(
      { id: "m", hours: "1", minutes: "0", name: "", hex: "#000000", price: "", grams: "10" },
      filamento
    ),
    price: "70",
  }
  assert.equal(mesa.price, "70")
  assert.equal(filamento.price, "80")
})

test("digitar esta cor na mesa", () => {
  const mesa = digitarEstaCor({
    id: "m",
    hours: "1",
    minutes: "0",
    name: "PLA preto",
    hex: "#111111",
    price: "70",
    grams: "10",
  })
  assert.equal(mesa.hours, "1")
  assert.equal(mesa.minutes, "0")
  assert.equal(mesa.grams, "10")
  assert.equal(mesa.name, "PLA preto")
  assert.equal(mesa.hex, "#111111")
  assert.equal(mesa.price, "70")
})
