export type Filamento = {
  id: string
  name: string
  hex: string
  price: string
}

const HEX_NOVO = "#78716c"

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback
}

export function parseFilamento(value: unknown): Filamento | null {
  if (!value || typeof value !== "object") return null
  const record = value as Record<string, unknown>
  const id = asString(record.id).trim()
  if (!id) return null
  return {
    id,
    name: asString(record.name),
    hex: asString(record.hex, HEX_NOVO),
    price: asString(record.price),
  }
}

export function parseFilamentos(raw: string | null): Filamento[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray((parsed as { filaments?: unknown }).filaments)
        ? (parsed as { filaments: unknown[] }).filaments
        : null
    if (!list) return []
    const seen = new Set<string>()
    const filaments: Filamento[] = []
    for (const item of list) {
      const filament = parseFilamento(item)
      if (!filament || seen.has(filament.id)) continue
      seen.add(filament.id)
      filaments.push(filament)
    }
    return filaments
  } catch {
    return []
  }
}

export function serializeFilamentos(list: Filamento[]) {
  return JSON.stringify({ filaments: list })
}

export function inserirFilamento(list: Filamento[], id: string): Filamento[] {
  const nextId = id.trim()
  if (!nextId || list.some((item) => item.id === nextId)) return list
  return [...list, { id: nextId, name: "", hex: HEX_NOVO, price: "" }]
}

export function atualizarFilamento(
  list: Filamento[],
  id: string,
  patch: Partial<Omit<Filamento, "id">>
): Filamento[] {
  if (!list.some((item) => item.id === id)) return list
  return list.map((item) => (item.id === id ? { ...item, ...patch, id: item.id } : item))
}

export function apagarFilamento(list: Filamento[], id: string): Filamento[] {
  return list.filter((item) => item.id !== id)
}

export function aplicarFilamento<T extends { name: string; hex: string; price: string }>(
  destino: T,
  filamento: Pick<Filamento, "name" | "hex" | "price">
): T {
  return { ...destino, name: filamento.name, hex: filamento.hex, price: filamento.price }
}
