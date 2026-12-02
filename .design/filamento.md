# Filamento

> Planeje a partir deste documento. Cada fatia abaixo carrega a própria forma — copie, não redesenhe.
> Status: confirmado pelo dono, 2026-12-01

## Situation

- Project: em uso
- Decision: confirmado pelo dono em 2026-12-01, nesta conversa
- In flight: a tarifa fica na impressora e a lista relê o lote com a máquina atual; o cliente fica no projeto, sem cadastro solto. Este desenho copia o cliente — o texto fica onde foi escrito — e não copia a tarifa. Refugo, mão de obra por hora e tarifa por projeto continuam abertos no backlog.
- At stake: revertível numa tarde, enquanto cor e mesa não apontarem para o filamento. Ligar os dois reprecifica lote já salvo.

## Problem

O dono precifica nesta máquina. O Preço (R$/kg) de cada cor e de cada mesa ele tira do rolo ou de uma nota e digita de novo. A consulta se repete em toda cor e em toda mesa. Sem o preço pago na hora de escolher, o próximo lote continua voltando na nota ou no rolo. Não há contagem de filamentos. Em 2026-12-01 ele descreveu essa consulta e confirmou que ela é o custo. A sobra do rolo ele estima à mão, porque não fecha conta exata.

## Success

- Worked if: nos lotes precificados depois disto, o Preço (R$/kg) entra pela escolha do filamento e a nota deixa de ser a consulta
- Going wrong: ele digita o preço por cima em toda cor, a nota segue como consulta, ou um lote já salvo muda quando o cadastro muda
- Review: os primeiros lotes reais com filamento cadastrado — o dono

## Boundary

In: o filamento da conta, com nome, amostra, preço pago e marca. A página `/filamentos`. A escolha na cor e na mesa, que copia nome, amostra e R$/kg.

Out: quantidade no rolo, baixa de gramas ao imprimir e rolo com peso diferente de 1 kg — a sobra não fecha conta exata, e ele estima isso à mão. O lote acompanhar o cadastro — ele fechou o preço da hora da escolha. Marca no orçamento, na lista de projetos ou na cor — a marca só separa filamentos no cadastro. Casar filamento com cor ou mesa já gravada — o lote fica com o preço que já tem. Refugo, mão de obra por hora e tarifa por projeto — seguem no backlog.

Unchanged: `/`, `/projetos`, `/configuracoes`, `/usuarios`, `impressora`, `impressora_ativa`, `projeto`, `cor`, `mesa`, `mode`, `color_mode`, `purge`, `client_name`, `client_phone`. A fórmula continua gramas × (R$/kg ÷ 1000). O purge continua reais na cor que entra, pelo preço escrito nela. O coeficiente continua só no total em reais já fechado. O texto do cliente continua nome do lote, cliente, telefone e preço. O projeto continua sem guardar o total. A lista continua relendo a tarifa e o coeficiente na impressora. Números continuam texto. A versão do JSON de projeto continua 1, e a da impressora continua 3.

## Prior art

- O cliente ficou no projeto de propósito: uma linha compartilhada só se um telefone tiver de mudar em todo lote — `.design/orcamento.md`. O preço do filamento toma a mesma recusa.
- A lista relê a tarifa na impressora. O lote salvo muda quando o pai muda — a decisão 2 existe para o preço do filamento não fazer isso.
- App de estoque leva saldo de gramas. Aqui não, porque a sobra não fecha conta exata.

## Shape

O filamento é o cadastro da conta: nome, amostra, preço pago e marca, sem peso. Escolher um na calculadora escreve nome, amostra e preço na cor ou na mesa, e a marca fica no cadastro. A porta é essa cópia: o projeto não aponta para o filamento, e trocar isso depois reescreve o preço dos lotes já salvos. A ligação viva, no jeito da tarifa, só se paga se uma correção no cadastro tiver de entrar sozinha em todo lote — e o dono fechou a cópia em 2026-12-01.

## Key decisions

1. **O filamento é da conta, e não tem peso.** Nome, amostra, R$/kg e marca. A marca pode ser vazia. Outra conta não lê, e o admin não lê o de outra conta. Apagar a conta leva os filamentos no mesmo commit que já leva os projetos e as impressoras. Não sobra filamento de conta apagada.

2. **Cor e mesa não referenciam filamento.** Na hora da escolha, nome, amostra e R$/kg são copiados como texto. Mudar ou apagar o filamento não reescreve linha já copiada, aberta ou gravada. A tarifa faz o contrário — o projeto guarda a impressora e a lista relê o R$/kWh — e esse caminho não vale aqui.

3. **O texto escrito na cor ou na mesa é o preço daquele lote.** Editar nome, amostra ou R$/kg depois da escolha não altera o filamento. Uma escolha nova substitui nome, amostra e preço. Peso, horas e minutos ficam.

4. **Dá para precificar sem filamento.** Lista vazia ou cor avulsa: nome, amostra, preço e peso continuam digitáveis. Preço vazio ou inválido na cor ou na mesa continua anulando o material como hoje.

5. **A marca não sai do filamento.** Ela separa dois cadastros na lista e no seletor. Não é coluna de cor nem de mesa, e não entra no texto do cliente.

## Work

| Slice | Delivers | Status |
|---|---|---|
| [Filamento](#filamento) | O cadastro da conta em `/filamentos` | clear |
| [Cor](#cor) | A escolha que copia nome, amostra e R$/kg na cor | clear |
| [Mesa](#mesa) | A mesma escolha na mesa, sem mexer no tempo nem no peso | clear |

Order: Filamento → Cor → Mesa.

Already handled by existing code: a fórmula, o purge, o coeficiente e a mão de obra; o texto do cliente; duplicar o projeto copia os textos da cor e da mesa; a gravação do projeto que perde a corrida não escreve; impressora do projeto removida avisa e o cálculo usa a marcada; projeto ausente em `/?projeto=` avisa e gravar cria um id novo; cor sem preço ou peso válido anula o material; nenhuma cor deixa o material em zero; um projeto é uma impressão ou uma lista de mesas, nunca os dois.

Derivable from the repository, left to the plan: dinheiro e gramas em pt-BR, o parse de decimal da cor, vazio contra inválido contra zero contra negativo, o aviso de preço no feitio da cor, ordem da lista e do seletor por nome em pt-BR e depois pela marca, segundo clique para apagar como o projeto, “Adicionar filamento” no feitio de “Adicionar impressora”, amostra inicial como a cor nova, id único na conta e reaproveitável em outra conta como a impressora, página no feitio de Projetos, 307 para `/entrar` sem sessão — tudo como impressora, projeto e cor já fazem.

### Filamento

**Delivers** a lista de filamentos da conta, em `/filamentos`. **Status: clear.**

| State | What should happen | Caller sees |
|---|---|---|
| Conta sem filamento | Decisão 1 e decisão 4. Nada é gravado na cor | “Nenhum filamento ainda. Na calculadora o preço continua o que você digitar.” A navegação de quem entrou mostra Filamentos entre Projetos e Configurações |
| Incluir com nome, preço que fecha e marca vazia ou preenchida | A linha fica na conta. Preço zero fecha | O filamento entra na lista e no seletor, com nome, marca e R$/kg |
| Nome vazio, ou preço vazio, inválido ou negativo | Não grava | O campo marcado. O preço usa o aviso da cor |
| Dois filamentos com o mesmo nome | Os dois ficam. Não há nome único | A lista e o seletor mostram nome, marca e R$/kg de cada um |
| Editar preço, nome, amostra ou marca | Só aquela linha muda | Cor e mesa já copiadas não mudam — decisão 2 |
| Apagar, inclusive o último | A linha sai. A conta pode ficar sem filamento | Cor e mesa não mudam — decisão 2. O segundo clique é o do projeto |
| Outra conta, ou admin na conta alheia | Não lê e não grava | O mesmo silêncio de impressora e projeto — decisão 1 |
| Apagar a conta | Os filamentos saem no mesmo commit dos projetos e das impressoras | “Apagar tira as impressoras, os projetos e os filamentos desta conta.” |

Table `filamento`. `conta`, `cor`, `mesa` e `projeto` não ganham coluna.

| Column | Type | Null | References | Note |
|---|---|---|---|---|
| `conta_id` | text | no | `conta.id` | Chave com `id`, como `impressora`. Sem cascade: a decisão 1 apaga as linhas no commit |
| `id` | text | no | | Único na conta |
| `name` | text | no | | Vazio não grava |
| `hex` | text | no | | A amostra, como `cor.hex` |
| `price` | text | no | | R$/kg digitado. Vazio, inválido e negativo não gravam. Zero grava |
| `brand` | text | no | | Marca. `''` é permitido |

Chave primária (`conta_id`, `id`). Sem índice único em `name`.

Alternatives considered: substituir todos os filamentos da conta numa gravação só — ganha se eles forem um bloco único, como a impressora. São linhas: apagar uma não regrava as outras. Ordem manual — ganha se o seletor tiver de seguir a prateleira. Nome único — ganha se a mesma cor nunca tiver dois preços.

### Cor

**Delivers** a escolha do filamento na cor da calculadora. **Status: clear.** A porta é a decisão 2.

| State | What should happen | Caller sees |
|---|---|---|
| Conta sem filamento | Decisão 4 | O controle Filamento aponta `/filamentos`. Nome, amostra, preço e peso seguem digitáveis |
| Escolhe um filamento | Decisão 2. Copia o texto de `name`, `hex` e `price`. O peso fica | Os três campos mostram a cópia. A marca não aparece na cor |
| Escolhe outro | Decisão 3 | Nome, amostra e preço passam a ser os do novo. O peso fica |
| Volta para digitar | Não apaga o que já está escrito | A opção “Digitar esta cor” deixa os campos como estão |
| Edita nome, amostra ou preço depois | Decisão 3 | Vale o que está escrito. O filamento não muda |
| O filamento muda ou some depois da cópia | Decisão 2 | A cor aberta e a gravada ficam. A lista desta página só muda ao abrir de novo |
| Cor única ou várias cores | A cópia é a mesma | O peso da cor única continua no projeto. O das várias cores continua na cor |

Alternatives considered: esconder o controle quando a conta não tem filamento — ganha se a linha da cor não puder mostrar o caminho para `/filamentos`.

### Mesa

**Delivers** a escolha do filamento na mesa, sem mexer no tempo nem no peso. **Status: clear.**

| State | What should happen | Caller sees |
|---|---|---|
| Escolhe um filamento | Decisão 2 | Nome, amostra e R$/kg copiados. Horas, minutos e peso intactos |
| Nova escolha, “Digitar esta cor”, ou edição do campo | Decisão 3 | Como na cor. Tempo e peso intactos |
| O filamento muda ou some depois da cópia | Decisão 2 | A mesa aberta e a gravada ficam |
| Conta sem filamento | Decisão 4 | Os campos da mesa como hoje. O controle aponta `/filamentos` |
| Impressão de várias cores | A mesa não é oferecida | A frase que a calculadora já mostra. Sem controle de filamento na mesa |

## Migration

Contas, projetos, cores e mesas já gravados ficam como estão. `filamento` nasce vazio: ninguém casa nome antigo com cadastro novo. Uma calculadora aberta antes da atualização segue digitando nome, amostra e preço, e a gravação dela continua válida. Ao abrir de novo, o controle aparece. Apagar conta, que hoje tira projeto e impressora antes da conta, passa a tirar também o filamento, no mesmo commit — decisão 1.

## Sources

- `.specs/BACKLOG.md` — o item aberto e o que já estava fora (quantidade, baixa, rolo)
- `.specs/STATE.md` — AD-003 texto, AD-004 a linha compartilhada é este item e cor/mesa continuam registros próprios, AD-006 o admin não lê a conta alheia, AD-009 o cliente não é cadastro solto
- `.design/orcamento.md` — o texto do orçamento e a recusa da linha compartilhada
- `.design/mesas.md` — a mesa guarda o próprio filamento em texto; o projeto é uma impressão ou mesas
- `.design/coeficiente.md` — o coeficiente só no total, e o que o texto do cliente leva
- `.design/purge.md` — o purge usa o R$/kg escrito na cor
- `docs/custo.md` — a fórmula que não muda
- `docs/dados.md` — números em texto e a versão do JSON
- `docs/arquitetura.md` — Configurações fica com as máquinas; a sessão nas páginas
