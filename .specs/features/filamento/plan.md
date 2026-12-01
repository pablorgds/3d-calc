# Filamento

## Problem

Quem precifica nesta máquina tira o Preço (R$/kg) de cada cor e de cada mesa do rolo ou de uma nota, e digita de novo. A consulta se repete em toda cor e em toda mesa. Sem o preço pago na hora de escolher, o próximo lote volta na nota ou no rolo. Não há contagem de filamentos. Em 2026-12-01 o dono descreveu essa consulta e confirmou que ela é o custo. A sobra do rolo ele estima à mão, porque não fecha conta exata.

Quando isto chega, o preço entra pela escolha do filamento, e a nota deixa de ser a consulta. Um lote já gravado continua com o preço que tinha na hora da escolha.

## Flow

Reusa a leitura da conta que `banco.ts` já entrega, a sessão de `acesso.ts`, a gravação de `cor` e `mesa` que o projeto já faz, e `custo.ts`, que continua lendo o preço escrito na cor ou na mesa. O filamento não é uma segunda conta.

```mermaid
flowchart TD
  GET["acesso.ts (exists)"] -->|sem sessao| SAI["307 /entrar out:"]
  GET -->|sessao| BANCO["banco.ts (exists)"]
  BANCO --> FIL["filamento (door 1)"]
  CALC["calculadora.tsx (exists)"] -->|lista lida com a pagina| FIL
  CALC -->|copia name, hex, price| LINHA["cor e mesa (exists)"]
  LINHA --> GRAVA["banco.ts (exists)"]
  LINHA --> CUSTO["custo.ts (exists)"]
  CUSTO --> TEXTO["vistas.ts (exists) out:"]
```

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `filamento` — cadastro da conta com nome, amostra, preço pago e marca, sem peso |
| domain | existing term: Preço (R$/kg) da cor e da mesa continua o texto gravado nelas. Quem ramifica hoje: `custo.ts`, a calculadora e a lista. A escolha escreve esse texto. A conta não relê o filamento |
| domain | existing term: marca não existia. Fica no filamento. Quem ramifica o texto do cliente: `vistas.ts`. O orçamento continua sem marca |
| stored data | `filamento` nasce vazio. Ninguém casa cor antiga com cadastro. `cor`, `mesa` e `projeto` não são reescritos. Apagar a conta passa a levar os filamentos no mesmo commit. A leitura ordena por nome em pt-BR e, no empate, pela marca |

## Relations

```mermaid
erDiagram
  conta ||--o{ filamento : "cadastro, door 1"
  conta ||--o{ projeto : "owns"
  projeto ||--o{ cor : "textos, sem filamento"
  projeto ||--o{ mesa : "textos, sem filamento"
```

Restrições de mão única: chave primária (`conta_id`, `id`), sem nome único (door 1); `cor` e `mesa` não referenciam `filamento` (door 1). Sem colunas e sem tipos aqui.

## Surface

| Route | In | Out | Status |
| --- | --- | --- | --- |
| `GET /filamentos` | cookie `sessao` | página `Filamentos` dessa conta, ou redireciona para `/entrar` | 200, 307 |

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Filamento sem ligação | `CREATE TABLE filamento (conta_id text NOT NULL REFERENCES conta (id), id text NOT NULL, name text NOT NULL, hex text NOT NULL, price text NOT NULL, brand text NOT NULL, PRIMARY KEY (conta_id, id))`. Sem `UNIQUE (conta_id, name)`. `cor` e `mesa` não ganham coluna | `filamento_id` em `cor` e `mesa`, com o preço relido no jeito da tarifa — reprecifica lote já salvo, e o dono fechou a cópia em 2026-12-01. Nome único — dois filamentos podem chamar `PLA preto` e custar diferente |

- Nada mais nesta mudança é difícil de reverter. A página, o seletor e as frases voltam num diff

## Criteria

### S1: Filamento na conta (P1)

A conta tem a própria lista. Outra conta não vê. Cor e mesa já gravadas não mudam.

**Acceptance Criteria**

1. WHEN GET `/filamentos` carries no cookie `sessao` THEN the system SHALL respond 307 with Location `/entrar`
2. WHEN GET `/filamentos` carries a valid comum `sessao` THEN the system SHALL respond 200 and the nav SHALL be `Calculadora`, `Projetos`, `Filamentos`, `Configurações`
3. WHEN GET `/filamentos` carries a valid admin `sessao` THEN the system SHALL respond 200 and the nav SHALL be `Calculadora`, `Projetos`, `Filamentos`, `Configurações`, `Usuários`
4. WHEN the conta has no filamento THEN `/filamentos` SHALL show `Nenhum filamento ainda. Na calculadora o preço continua o que você digitar.`
5. WHEN a filamento is saved with name `PLA preto`, hex `#111111`, price `80` and brand `''` THEN the next read of that conta SHALL return those four texts, and a read of another conta SHALL not include that id
6. WHEN a filamento is saved with name `PLA`, hex `#111111`, price `0` and brand `''` THEN the next read SHALL return price `0`
7. WHEN a filamento is saved with price `1,5`, name `PLA` and hex `#111111` THEN the next read SHALL return price `1,5`
8. IF a save has name `''`, hex `#111111` and price `80` THEN the system SHALL NOT persist a row
9. IF a save has price `''` THEN the system SHALL NOT persist a row and the price field SHALL show `Campo vazio.`
10. IF a save has price `   ` THEN the system SHALL NOT persist a row and the price field SHALL show `Campo vazio.`
11. IF a save has price `abc` THEN the system SHALL NOT persist a row and the price field SHALL show `Use zero ou um número positivo.`
12. IF a save has price `-1` THEN the system SHALL NOT persist a row and the price field SHALL show `Use zero ou um número positivo.`
13. IF a save has hex `''`, name `PLA` and price `80` THEN the system SHALL NOT persist a row
14. WHEN the add form is shown THEN the sample SHALL be `#78716c`
15. WHEN the conta has (`PLA preto`, brand `A`, price `80`), (`PLA preto`, brand `B`, price `120`) and (`PETG`, brand `''`, price `90`) THEN the read order SHALL be `PETG`, then `PLA preto`/`A`, then `PLA preto`/`B` — nome em pt-BR, marca no empate. O exemplo aprovado listava a ordem de inserção; PETG vem antes de PLA preto
16. WHEN the same filamento id is saved with price `80` and then with price `90` THEN the conta SHALL have one row for that id and its price SHALL be `90`
17. WHEN filamento `a` is removed and filamento `b` is saved at price `90` without rewriting the other rows THEN the next read SHALL contain `b` at price `90` and SHALL NOT contain `a`
18. WHEN the only filamento is deleted THEN the next read SHALL return no filamento
19. WHEN Apagar is clicked once on a filamento THEN that filamento SHALL still be in the next read
20. WHEN the confirming Apagar is clicked THEN that filamento SHALL be absent from the next read
21. WHEN a filamento price changes from `80` to `90` and a cor of that conta already has price `80` THEN the cor price SHALL remain `80`
22. WHEN a filamento is deleted and a cor of that conta has price `80` THEN the cor price SHALL remain `80`
23. WHEN the admin reads filamentos THEN the result SHALL NOT include another conta's filamento
24. WHEN the admin deletes a comum conta that owns filamento `f` THEN `f` SHALL be gone and another conta's filamento SHALL remain
25. IF a `conta` row is deleted while a `filamento` still references it THEN the delete SHALL fail and the filamento SHALL remain
26. WHEN the filamento read fails THEN `/filamentos` SHALL show the title `Não deu para ler o banco.`
27. The tables `cor`, `mesa` and `projeto` SHALL NOT gain a `filamento_id` column, and `filamento` SHALL NOT have a grams column
28. WHEN a projeto already stored cor price `90` and the conta has no filamento THEN that cor price SHALL remain `90`
29. WHEN the admin opens Apagar on a comum conta THEN the page SHALL show `Apagar tira as impressoras, os projetos e os filamentos desta conta.`
30. The usuários lede SHALL be `Contas desta máquina, fora a sua. Incluir cria o e-mail e a senha. A senha nova vale no próximo entrar. Apagar tira a conta, as impressoras, os projetos e os filamentos dela.`

**Independent test:** entrar, abrir `/filamentos` vazio, gravar `PLA preto` a R$ 80, ver que um projeto antigo continua com o preço que já tinha, apagar o filamento e ver a cor intacta.

### S2: Escolha na cor (P1)

Escolher um filamento copia nome, amostra e R$/kg. O peso fica. A marca não entra na cor.

**Acceptance Criteria**

31. WHEN the owner chooses filamento name `PLA preto`, hex `#111111`, price `80`, brand `MarcaRara` on a cor whose grams are `12` THEN the cor name SHALL be `PLA preto`, hex `#111111`, price `80`, grams SHALL remain `12`, and the cor SHALL NOT store `MarcaRara`
32. WHEN the owner then chooses filamento name `PETG`, hex `#222222`, price `90` THEN the cor name SHALL be `PETG`, hex `#222222`, price `90`, and grams SHALL remain `12`
33. WHEN the owner then chooses `Digitar esta cor` THEN the cor name SHALL remain `PETG`, hex `#222222`, price `90` and grams SHALL remain `12`
34. WHEN the owner edits that cor price to `70` THEN the cor price SHALL be `70` and the filamento price SHALL remain `90`
35. WHEN the calculadora loaded filamento price `80` and that filamento is saved as `100` without reloading THEN choosing it SHALL set the cor price to `80`
36. WHEN the conta has no filamento THEN the cor control `Filamento` SHALL contain a link to `/filamentos`, and the cor name, price and grams SHALL stay editable
37. WHEN a cor has price `80` and grams `1000` and the filamento it was copied from now has price `100` THEN piece material SHALL equal 80
38. WHEN the orçamento is copied and the filamento brand is `MarcaRara` THEN the text SHALL NOT contain `MarcaRara`
39. WHEN a projeto whose cor price is `80` is duplicated while the filamento price is `100` THEN the copy's cor price SHALL be `80`

**Independent test:** cadastrar `PLA preto` a R$ 80 com marca `MarcaRara`, escolher na cor de 12 g, ver o preço `80` e o peso `12`, mudar o cadastro para R$ 100 e ver a cor continuar em `80`.

### S3: Escolha na mesa (P2)

A mesa recebe a mesma cópia. Horas, minutos e peso ficam.

**Acceptance Criteria**

40. WHEN the owner chooses filamento name `PLA preto`, hex `#111111`, price `80` on a mesa with hours `1`, minutes `0` and grams `10` THEN the mesa name SHALL be `PLA preto`, hex `#111111`, price `80`, and hours, minutes and grams SHALL remain `1`, `0` and `10`
41. WHEN that mesa price is edited to `70` THEN the filamento price SHALL remain `80`
42. WHEN the owner chooses `Digitar esta cor` on that mesa THEN hours SHALL remain `1`, minutes SHALL remain `0`, grams SHALL remain `10`, name SHALL remain `PLA preto`, hex SHALL remain `#111111` and price SHALL remain `70`
43. WHEN the conta has no filamento THEN the mesa control `Filamento` SHALL contain a link to `/filamentos`
44. WHILE `color_mode` is `multicolor` the system SHALL show `Esta impressão tem várias cores num tempo só. A mesa leva uma cor.`
45. WHILE `color_mode` is `multicolor` the system SHALL NOT show the mesa control `Filamento`

**Independent test:** numa mesa de 1 h e 10 g, escolher o filamento e ver o tempo e o peso iguais; numa impressão de várias cores, a frase da mesa continua e o controle não aparece.

## Out of scope

| Excluded | Why |
| --- | --- |
| Quantidade no rolo, baixa de gramas e rolo com peso diferente de 1 kg | A sobra não fecha conta exata. O dono estima à mão. `.design/filamento.md` |
| O lote acompanhar o cadastro | O dono fechou o preço da hora da escolha em 2026-12-01 |
| Casar filamento com cor ou mesa já gravada | O lote fica com o preço que já tem |
| Marca no orçamento, na lista de projetos ou na cor | A marca só separa filamentos no cadastro |
| Refugo, mão de obra por hora e tarifa por projeto | Continuam abertos no backlog |

## Assumptions

Nenhum default fora dos critérios.

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `/filamentos` | empty state | AC 4 |
| screen `/filamentos` | loading | existing - a leitura da conta já mostra `Lendo impressoras e projetos.` |
| screen `/filamentos` | error | AC 26 |
| screen `/filamentos` | unauthorised | AC 1 |
| screen `/filamentos` | density and ordering | AC 15 |
| screen `/filamentos` | destructive action confirms | AC 19, AC 20 |
| screen Calculadora, cor | empty state | AC 36 |
| screen Calculadora, cor | loading | existing - `Lendo impressoras e projetos.` |
| screen Calculadora, cor | error | existing - `Não deu para ler o banco.` |
| screen Calculadora, cor | unauthorised | existing - sem `sessao`, GET `/` responde 307 para `/entrar` |
| screen Calculadora, cor | density and ordering | AC 15 |
| screen Calculadora, cor | destructive action confirms | n/a - Remover cor já existe e esta feature não apaga a cor |
| screen Calculadora, mesa | empty state | AC 43 |
| screen Calculadora, mesa | loading | existing - `Lendo impressoras e projetos.` |
| screen Calculadora, mesa | error | existing - `Não deu para ler o banco.` |
| screen Calculadora, mesa | unauthorised | existing - sem `sessao`, GET `/` responde 307 para `/entrar` |
| screen Calculadora, mesa | density and ordering | AC 15 |
| screen Calculadora, mesa | destructive action confirms | n/a - Remover mesa já existe e esta feature não apaga a mesa |
| screen `/usuarios` | destructive action confirms | AC 29, AC 30 |
| screen `/usuarios` | empty, loading, error, unauthorised, ordering | existing - a página de contas não muda fora da frase de apagar |
| API | error shape, caller, versioning, rate limit | n/a - nenhuma rota JSON nova; GET `/filamentos` é a página, e a falha de banco continua o título de AC 26 |
| command | flags and exit codes | n/a - não há comando |
| document orçamento | structure and depth | AC 38 |
| document orçamento | tone | existing - os rótulos de preço continuam os da tela |
| document orçamento | next step | n/a - o texto é o preço; enviar continua fora |
| collection filamentos | grouping | n/a - uma lista só, sem grupo |
| collection filamentos | naming, ordering, duplicates | AC 15, AC 16 |
| collection filamentos | exception | AC 6 - preço zero grava; marca vazia grava |

## Sources

- `.design/filamento.md`, confirmado pelo dono em 2026-12-01 — a cópia na hora da escolha, a marca fora do orçamento, e quantidade de fora
- `.specs/STATE.md` AD-003, AD-004, AD-006, AD-009 e AD-011 — texto digitado, cor e mesa em registros próprios, admin sem bypass, orçamento sem total, purge no preço escrito da cor
- `docs/custo.md` — material continua gramas × (R$/kg ÷ 1000)
