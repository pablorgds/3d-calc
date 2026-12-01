import { useEffect, useSyncExternalStore } from "react"
import { apagarFilamentoNoBanco, gravarFilamentoNoBanco, listarFilamentosNoBanco } from "./acoes"
import {
  apagarFilamento,
  atualizarFilamento,
  inserirFilamento,
  type Filamento,
} from "./filamento-store"

export type { Filamento }

export type LeituraFilamento =
  | { status: "lendo" }
  | { status: "erro" }
  | { status: "pronto"; filaments: Filamento[] }

let leitura: LeituraFilamento = { status: "lendo" }
const ouvintes = new Set<() => void>()
let pedido: Promise<void> | null = null
let fila: Promise<void> = Promise.resolve()

function publicar(next: LeituraFilamento) {
  leitura = next
  for (const ouvir of ouvintes) ouvir()
}

function lerFilamentosLocais() {
  return leitura
}

function assinar(ouvir: () => void) {
  ouvintes.add(ouvir)
  return () => {
    ouvintes.delete(ouvir)
  }
}

function carregar() {
  if (pedido || lerFilamentosLocais().status !== "lendo") return pedido ?? Promise.resolve()
  pedido = listarFilamentosNoBanco()
    .then((resultado) => {
      if (resultado.status === "ok") publicar({ status: "pronto", filaments: resultado.filaments })
      else publicar({ status: "erro" })
    })
    .catch(() => {
      publicar({ status: "erro" })
    })
  return pedido
}

export function useFilamentos(): LeituraFilamento {
  const atual = useSyncExternalStore(assinar, lerFilamentosLocais, lerFilamentosLocais)
  useEffect(() => {
    if (lerFilamentosLocais().status === "lendo") void carregar()
  }, [])
  return atual
}

function comLista(next: (filaments: Filamento[]) => Filamento[]) {
  const atual = lerFilamentosLocais()
  if (atual.status !== "pronto") return null
  const filaments = next(atual.filaments)
  publicar({ status: "pronto", filaments })
  return filaments
}

function enfileirar(trabalho: () => Promise<{ status: string }>) {
  fila = fila.then(async () => {
    try {
      const resultado = await trabalho()
      if (resultado.status === "erro") publicar({ status: "erro" })
    } catch {
      publicar({ status: "erro" })
    }
  })
}

export function adicionarFilamento(id: string) {
  const filaments = comLista((list) => inserirFilamento(list, id))
  const criado = filaments?.find((item) => item.id === id.trim())
  if (!criado) return
  enfileirar(() => gravarFilamentoNoBanco(criado))
}

export function editarFilamento(id: string, patch: Partial<Omit<Filamento, "id">>) {
  const filaments = comLista((list) => atualizarFilamento(list, id, patch))
  const atual = filaments?.find((item) => item.id === id)
  if (!atual) return
  enfileirar(() => gravarFilamentoNoBanco(atual))
}

export function removerFilamento(id: string) {
  if (!comLista((list) => apagarFilamento(list, id))) return
  enfileirar(() => apagarFilamentoNoBanco(id))
}
