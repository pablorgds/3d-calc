import { parseDecimal } from "./custo"

export type Filamento = {
  id: string
  name: string
  hex: string
  price: string
  brand: string
}

export const FILAMENTO_HEX_INICIAL = "#78716c"

export const FRASE_FILAMENTO_VAZIO =
  "Nenhum filamento ainda. Na calculadora o preço continua o que você digitar."

export const LEDE_FILAMENTOS =
  "Cada filamento guarda o nome, a cor, o preço pago por quilo e a marca. A escolha na calculadora copia nome, cor e preço para a peça ou para a mesa. A marca fica neste cadastro."

export const ROTULO_FILAMENTO = "Filamento"

export const OPCAO_DIGITAR = "Digitar esta cor"

export function avisoPreco(price: string): string | null {
  const parsed = parseDecimal(price)
  if (parsed.status === "invalid") return "Use zero ou um número positivo."
  if (parsed.status === "empty") return "Campo vazio."
  return null
}

export function podeGravarFilamento(
  item: Pick<Filamento, "name" | "hex" | "price">
): { ok: true } | { ok: false; aviso: string | null } {
  const aviso = avisoPreco(item.price)
  if (item.name.trim() === "" || item.hex.trim() === "" || aviso) return { ok: false, aviso }
  return { ok: true }
}

export function ordenarFilamentos(lista: Filamento[]): Filamento[] {
  return [...lista].sort((a, b) => {
    const nome = a.name.localeCompare(b.name, "pt-BR")
    if (nome !== 0) return nome
    return a.brand.localeCompare(b.brand, "pt-BR")
  })
}

export function gravarNaLista(lista: Filamento[], item: Filamento): Filamento[] | null {
  if (!podeGravarFilamento(item).ok) return null
  const next = lista.some((atual) => atual.id === item.id)
    ? lista.map((atual) => (atual.id === item.id ? item : atual))
    : [...lista, item]
  return ordenarFilamentos(next)
}

export function cliqueApagar(pendente: string | null, id: string): { pendente: string | null; apagar: boolean } {
  if (pendente === id) return { pendente: null, apagar: true }
  return { pendente: id, apagar: false }
}

export function aplicarCliqueApagar(lista: Filamento[], pendente: string | null, id: string) {
  const passo = cliqueApagar(pendente, id)
  if (!passo.apagar) return { pendente: passo.pendente, lista }
  return { pendente: passo.pendente, lista: lista.filter((item) => item.id !== id) }
}

export function aplicarEscolha<T extends { name: string; hex: string; price: string }>(linha: T, filamento: Filamento): T {
  return { ...linha, name: filamento.name, hex: filamento.hex, price: filamento.price }
}

export function escolherDaLista(lista: Filamento[], id: string): Filamento | null {
  return lista.find((item) => item.id === id) ?? null
}

export function digitarEstaCor<T>(linha: T): T {
  return linha
}

export function rotuloFilamento(item: Filamento): string {
  const marca = item.brand.trim()
  return marca ? `${item.name} · ${marca} · ${item.price}` : `${item.name} · ${item.price}`
}

export function mostraControleFilamentoMesa(colorMode: "unica" | "multicolor"): boolean {
  return colorMode !== "multicolor"
}
