"use client"

import { useState } from "react"
import { NumberField } from "@/components/number-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apagarFilamento, gravarFilamento } from "@/lib/filamento"
import {
  FILAMENTO_HEX_INICIAL,
  FRASE_FILAMENTO_VAZIO,
  aplicarCliqueApagar,
  podeGravarFilamento,
  type Filamento,
} from "@/lib/filamento-store"
import { useLeitura } from "@/lib/impressora"
import { vistaCarregamento } from "@/lib/vistas"

function FormularioNovo() {
  const [name, setName] = useState("")
  const [hex, setHex] = useState(FILAMENTO_HEX_INICIAL)
  const [price, setPrice] = useState("")
  const [brand, setBrand] = useState("")
  const [aviso, setAviso] = useState<string | null>(null)

  async function incluir() {
    const item = { id: crypto.randomUUID(), name, hex, price, brand }
    const checagem = podeGravarFilamento(item)
    if (!checagem.ok) {
      setAviso(checagem.aviso)
      return
    }
    setAviso(null)
    const resultado = await gravarFilamento(item)
    if (resultado.status !== "ok") return
    setName("")
    setHex(FILAMENTO_HEX_INICIAL)
    setPrice("")
    setBrand("")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Novo filamento</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex items-end gap-3">
          <div className="campo">
            <Label htmlFor="filamento-novo-hex">Cor</Label>
            <input
              id="filamento-novo-hex"
              type="color"
              value={hex}
              onChange={(event) => setHex(event.target.value)}
              className="size-11 cursor-pointer rounded-md border bg-transparent p-1"
              data-testid="filamento-novo-hex"
            />
          </div>
          <div className="campo flex-1">
            <Label htmlFor="filamento-novo-nome">Nome</Label>
            <Input
              id="filamento-novo-nome"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="PLA preto"
              autoComplete="off"
              data-testid="filamento-novo-nome"
              className="h-11"
            />
          </div>
        </div>
        <NumberField
          id="filamento-novo-preco"
          label="Preço (R$/kg)"
          value={price}
          onChange={setPrice}
          placeholder="80"
          when="reported"
          error={aviso}
          testId="filamento-novo-preco"
        />
        <div className="campo">
          <Label htmlFor="filamento-novo-marca">Marca</Label>
          <Input
            id="filamento-novo-marca"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            autoComplete="off"
            data-testid="filamento-novo-marca"
            className="h-11"
          />
        </div>
        <Button type="button" className="h-11" onClick={() => void incluir()} data-testid="adicionar-filamento">
          Adicionar filamento
        </Button>
      </CardContent>
    </Card>
  )
}

function LinhaFilamento({
  filamento,
  confirmando,
  onApagar,
}: {
  filamento: Filamento
  confirmando: boolean
  onApagar: (id: string) => void
}) {
  const [name, setName] = useState(filamento.name)
  const [hex, setHex] = useState(filamento.hex)
  const [price, setPrice] = useState(filamento.price)
  const [brand, setBrand] = useState(filamento.brand)
  const [aviso, setAviso] = useState<string | null>(null)

  async function gravar() {
    const item = { id: filamento.id, name, hex, price, brand }
    const checagem = podeGravarFilamento(item)
    if (!checagem.ok) {
      setAviso(checagem.aviso)
      return
    }
    setAviso(null)
    await gravarFilamento(item)
  }

  return (
    <Card data-testid={`filamento-${filamento.id}`}>
      <CardContent className="grid gap-3">
        <div className="flex items-end gap-3">
          <div className="campo">
            <Label htmlFor={`${filamento.id}-hex`}>Cor</Label>
            <input
              id={`${filamento.id}-hex`}
              type="color"
              value={hex}
              onChange={(event) => setHex(event.target.value)}
              className="size-11 cursor-pointer rounded-md border bg-transparent p-1"
              data-testid={`filamento-hex-${filamento.id}`}
            />
          </div>
          <div className="campo flex-1">
            <Label htmlFor={`${filamento.id}-nome`}>Nome</Label>
            <Input
              id={`${filamento.id}-nome`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="off"
              data-testid={`filamento-nome-${filamento.id}`}
              className="h-11"
            />
          </div>
        </div>
        <NumberField
          id={`${filamento.id}-preco`}
          label="Preço (R$/kg)"
          value={price}
          onChange={setPrice}
          placeholder="80"
          when="reported"
          error={aviso}
          testId={`filamento-preco-${filamento.id}`}
        />
        <div className="campo">
          <Label htmlFor={`${filamento.id}-marca`}>Marca</Label>
          <Input
            id={`${filamento.id}-marca`}
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            autoComplete="off"
            data-testid={`filamento-marca-${filamento.id}`}
            className="h-11"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="h-11" onClick={() => void gravar()} data-testid={`gravar-filamento-${filamento.id}`}>
            Gravar
          </Button>
          {confirmando ? (
            <Button
              type="button"
              variant="destructive"
              className="h-11"
              onClick={() => onApagar(filamento.id)}
              data-testid={`confirmar-filamento-${filamento.id}`}
            >
              Apagar
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="h-11"
              onClick={() => onApagar(filamento.id)}
              data-testid={`apagar-filamento-${filamento.id}`}
            >
              Apagar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function ListaFilamentos() {
  const leitura = useLeitura()
  const [pendente, setPendente] = useState<string | null>(null)

  if (leitura.status === "erro") {
    const vista = vistaCarregamento("filamentos", "erro")
    return (
      <Card>
        <CardHeader>
          <CardTitle>{vista.titulo}</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  if (leitura.status !== "pronto") {
    const vista = vistaCarregamento("filamentos", "lendo")
    return (
      <Card>
        <CardHeader>
          <CardTitle>{vista.titulo}</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  const filaments = leitura.filaments

  function aoApagar(id: string) {
    const passo = aplicarCliqueApagar(filaments, pendente, id)
    setPendente(passo.pendente)
    if (passo.lista.every((item) => item.id !== id)) void apagarFilamento(id)
  }

  return (
    <div className="pilha">
      {filaments.length === 0 ? (
        <Card>
          <CardHeader>
            <CardDescription>{FRASE_FILAMENTO_VAZIO}</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        filaments.map((filamento) => (
          <LinhaFilamento
            key={`${filamento.id}:${filamento.name}:${filamento.hex}:${filamento.price}:${filamento.brand}`}
            filamento={filamento}
            confirmando={pendente === filamento.id}
            onApagar={aoApagar}
          />
        ))
      )}
      <FormularioNovo />
    </div>
  )
}
