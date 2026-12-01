# Dados no banco

Impressoras e projetos ficam no Postgres do volume `custo-chapa-pg`. Cada conta tem as próprias impressoras e os próprios projetos. Os filamentos da conta ficam no mesmo Postgres. O navegador ainda guarda as chaves `custo-chapa-impressora` e `custo-chapa-projetos`; a primeira leitura autenticada de `pablorgds@gmail.com` copia as duas para o Postgres só enquanto essa conta ainda é a semente.

| Chave | Arquivo puro | Adaptador |
| --- | --- | --- |
| `custo-chapa-impressora` | `src/lib/impressora-store.ts` | `src/lib/impressora.ts` |
| `custo-chapa-projetos` | `src/lib/projetos-store.ts` | `src/lib/projetos.ts` |
| filamentos da conta | `src/lib/filamento-store.ts` | `src/lib/filamento.ts` |

`impressora.ts` e `projetos.ts` entregam a leitura e a gravação ao processo do app, que persiste no Postgres. A primeira pintura mostra “Lendo impressoras e projetos.” até essa leitura voltar.

Números de impressora e de projeto ficam em string, do jeito que foram digitados. A conta só acontece na leitura.

## Impressoras

Versão atual do JSON: `3`.

```json
{
  "version": 3,
  "activeId": "k2-pro",
  "printers": [
    {
      "id": "k2-pro",
      "name": "K2 Pro",
      "watts": "150",
      "energyPrice": "1.18",
      "printerPrice": "7979",
      "lifeHours": "3000",
      "coefficient": ""
    }
  ]
}
```

Sem gravação, a máquina é essa K2 Pro. A versão do JSON continua `3`. Um payload sem `coefficient` lê `""`. Um objeto antigo de uma impressora só (sem lista `printers`) vira a K2 Pro e conserva watts, tarifa, preço e vida útil. Zeros sem `version` são descartados e voltam à K2 Pro preenchida. JSON inválido também volta ao padrão.

A calculadora usa a máquina marcada (`activeId`). O coeficiente é texto na impressora, como os outros números. Vazio vale zero: o total continua a soma de hoje. A lista recalcula o lote com o coeficiente atual dessa máquina, do mesmo jeito que faz com a tarifa. Dá para acrescentar máquina; ela nasce com os números vazios, inclusive o coeficiente, nome “Nova impressora”, e passa a ser a marcada. O campo mostra o exemplo em placeholder. Zeros gravados de propósito continuam zero. A última máquina não sai. Remover a marcada passa a marca para a primeira que sobrou.

## Projetos

Versão atual do JSON: `1`.

```json
{
  "version": 1,
  "projects": [
    {
      "id": "…",
      "name": "Suporte",
      "printerId": "k2-pro",
      "mode": "lote",
      "copies": "4",
      "hours": "2",
      "minutes": "15",
      "labor": "30",
      "colorMode": "unica",
      "grams": "40",
      "colors": [
        { "id": "…", "name": "PLA preto", "hex": "#111111", "price": "90", "grams": "40" }
      ],
      "updatedAt": 10,
      "clientName": "",
      "clientPhone": "",
      "purge": ""
    }
  ]
}
```

`mode` é `"peca"` ou `"lote"`. `colorMode` é `"unica"` ou `"multicolor"`. Em cor única, `grams` é o peso da peça e a cor não leva peso próprio. Em várias cores, o peso fica em cada cor. O projeto guarda `printerId`, não a tarifa. Abrir `/?projeto=<id>` marca a impressora do projeto. Se essa máquina foi removida, o cálculo usa a marcada agora e a tela avisa. Projeto ausente no banco também avisa; salvar cria um id novo.

Um projeto é uma impressão ou uma lista de mesas. A tabela `mesa` guarda cada chapa: `projeto_id`, `id`, `hours`, `minutes`, `name`, `hex`, `price`, `grams` e `posicao`. A mesa não vira coluna de `projeto`. Com mesas, `hours`, `minutes` e `grams` do projeto ficam `""`, `mode` fica `peca`, `colorMode` fica `unica` e não há linha em `cor`. Sem mesas, não há linha em `mesa`. A gravação carrega o `updatedAt` que a tela leu; se a linha já mudou, nada é commitado. Um projeto já gravado continua uma impressão até o dono adicionar uma mesa. O total continua fora do projeto.

```json
{
  "id": "…",
  "name": "Suporte",
  "printerId": "k2-pro",
  "mode": "peca",
  "copies": "2",
  "hours": "",
  "minutes": "",
  "labor": "0",
  "colorMode": "unica",
  "grams": "",
  "colors": [],
  "mesas": [
    { "id": "…", "hours": "1", "minutes": "0", "name": "PLA preto", "hex": "#111111", "price": "100", "grams": "10" }
  ],
  "clientName": "",
  "clientPhone": "",
  "purge": "",
  "updatedAt": 10
}
```

A lista ordena por `updatedAt` decrescente e, no empate, pelo nome em pt-BR. Ids repetidos na leitura ficam só com a primeira ocorrência. JSON inválido ou item sem `id` e `mode` some da lista. Duplicar copia o lote, inclusive as cores, o cliente e o purge, com o nome acrescido de “ (cópia)”. O purge é texto no projeto. Vazio é permitido e a conta lê zero. Cor única e mesas guardam o texto e não usam na conta. Um payload sem `purge` lê `""`. O cliente é `clientName` e `clientPhone`. O nome fica como foi digitado. O telefone na calculadora entra com a máscara `(xx) xxxxx-xxxx`. Um valor já gravado em outro formato permanece até a calculadora gravar de novo. Os dois podem ser `""`. Um payload sem esses campos lê os dois como `""`. O total continua fora do projeto.

## Filamentos

A tabela `filamento` guarda, por conta, `id`, `name`, `hex`, `price` e `posicao`. Não há gramas nem marca. A marca, quando a pessoa quer distingui-la, fica no nome. Sem filamento, a lista é vazia: a calculadora continua com o nome, a cor e o R$/kg digitados na peça ou na mesa.

Escolher um filamento copia esses três textos para a cor ou para a mesa e não mexe nas gramas. O lote guarda a cópia. Mudar ou apagar o filamento depois não reescreve cor nem mesa já gravadas. Outra conta não lê a lista. Apagar a conta apaga os filamentos dela.
