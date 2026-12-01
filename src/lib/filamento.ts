import { apagarFilamentoNoBanco, gravarFilamentoNoBanco } from "./acoes"
import { aplicarResultado } from "./estado"
import type { Filamento } from "./filamento-store"

export function gravarFilamento(item: Filamento) {
  return gravarFilamentoNoBanco(item).then((resultado) => {
    if (resultado.status === "ok" || resultado.status === "erro") aplicarResultado(resultado)
    return resultado
  })
}

export function apagarFilamento(id: string) {
  return apagarFilamentoNoBanco(id).then((resultado) => {
    if (resultado.status === "ok" || resultado.status === "erro") aplicarResultado(resultado)
    return resultado
  })
}
