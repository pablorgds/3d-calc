"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NumberField } from "@/components/number-field"
import { adicionarFilamento, editarFilamento, removerFilamento, useFilamentos } from "@/lib/filamento"
import { TITULO_ERRO } from "@/lib/vistas"

export function FilamentosForm() {
  const leitura = useFilamentos()

  if (leitura.status === "erro") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{TITULO_ERRO}</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  if (leitura.status !== "pronto") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lendo filamentos.</CardTitle>
          <CardDescription>Os filamentos desta conta ficam no banco deste computador.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="pilha">
      {leitura.filaments.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Nenhum filamento</CardTitle>
            <CardDescription>A calculadora segue com o nome, a cor e o R$/kg digitados na peça.</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        leitura.filaments.map((filament) => (
          <Card key={filament.id}>
            <CardHeader>
              <CardTitle>{filament.name.trim() || "Sem nome"}</CardTitle>
              <CardDescription>Nome, cor e R$/kg deste filamento.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="campo">
                <Label htmlFor={`${filament.id}-hex`}>Cor</Label>
                <input
                  id={`${filament.id}-hex`}
                  type="color"
                  value={filament.hex}
                  onChange={(event) => editarFilamento(filament.id, { hex: event.target.value })}
                  className="size-11 cursor-pointer rounded-md border bg-transparent p-1"
                  aria-label="Cor do filamento"
                  data-testid={`filamento-hex-${filament.id}`}
                />
              </div>
              <div className="campo">
                <Label htmlFor={`${filament.id}-nome`}>Nome</Label>
                <Input
                  id={`${filament.id}-nome`}
                  value={filament.name}
                  onChange={(event) => editarFilamento(filament.id, { name: event.target.value })}
                  placeholder="PLA preto"
                  autoComplete="off"
                  data-testid={`filamento-nome-${filament.id}`}
                  className="h-11"
                />
              </div>
              <NumberField
                id={`${filament.id}-preco`}
                label="Preço (R$/kg)"
                value={filament.price}
                onChange={(price) => editarFilamento(filament.id, { price })}
                placeholder="90"
                when="blur"
                testId={`filamento-preco-${filament.id}`}
              />
              <Button
                type="button"
                variant="destructive"
                className="h-11 sm:col-span-2 sm:justify-self-start"
                onClick={() => removerFilamento(filament.id)}
                data-testid={`filamento-remover-${filament.id}`}
              >
                Remover este filamento
              </Button>
            </CardContent>
          </Card>
        ))
      )}
      <Button
        type="button"
        variant="outline"
        className="h-11 justify-self-start"
        onClick={() => adicionarFilamento(crypto.randomUUID())}
        data-testid="adicionar-filamento"
      >
        Adicionar filamento
      </Button>
    </div>
  )
}
