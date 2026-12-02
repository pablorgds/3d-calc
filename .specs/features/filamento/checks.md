# Filamento checks

Profile: light
Plan: `.specs/features/filamento/plan.md`

45 checks in 3 slices · 1 one-way door · 0 open

## Checks

### S1 - Filamento na conta · 8 files · 90 KB · ~23k

**C1** - GET `/filamentos` sem cookie `sessao` responde 307 com Location `/entrar` (AC 1)
Proof: `node --experimental-strip-types --test src/lib/entrar.test.ts --test-name-pattern "filamento sem cookie 307"`
Status: done

**C2** - GET `/filamentos` com `sessao` comum responde 200 e a nav é `Calculadora`, `Projetos`, `Filamentos`, `Configurações` (AC 2)
Proof: `node --experimental-strip-types --test src/lib/entrar.test.ts --test-name-pattern "filamento comum 200"`
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "nav comum filamentos"`
Status: done

**C3** - GET `/filamentos` com `sessao` admin responde 200 e a nav é `Calculadora`, `Projetos`, `Filamentos`, `Configurações`, `Usuários` (AC 3)
Proof: `node --experimental-strip-types --test src/lib/entrar.test.ts --test-name-pattern "filamento admin 200"`
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "nav admin filamentos"`
Status: done

**C4** - Conta sem filamento mostra `Nenhum filamento ainda. Na calculadora o preço continua o que você digitar.` (AC 4)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "frase lista vazia"`
Status: done

**C5** - Gravar name `PLA preto`, hex `#111111`, price `80`, brand `''` devolve esses quatro textos, e outra conta não vê o id (AC 5)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento quatro textos isolado"`
Status: done

**C6** - Preço `0` grava e a leitura devolve `0` (AC 6)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento preco zero"`
Status: done

**C7** - Preço `1,5` grava e a leitura devolve `1,5` (AC 7)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento preco virgula"`
Status: done

**C8** - Nome `''` com hex `#111111` e price `80` não grava linha (AC 8)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento nome vazio"`
Status: done

**C9** - Preço `''` não grava e o campo mostra `Campo vazio.` (AC 9)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento preco vazio"`
Status: done

**C10** - Preço `   ` não grava e o campo mostra `Campo vazio.` (AC 10)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento preco espacos"`
Status: done

**C11** - Preço `abc` não grava e o campo mostra `Use zero ou um número positivo.` (AC 11)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento preco abc"`
Status: done

**C12** - Preço `-1` não grava e o campo mostra `Use zero ou um número positivo.` (AC 12)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento preco negativo"`
Status: done

**C13** - Hex `''` com nome `PLA` e price `80` não grava linha (AC 13)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento hex vazio"`
Status: done

**C14** - O formulário de incluir abre com amostra `#78716c` (AC 14)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "amostra inicial filamento"`
Status: done

**C15** - Três filamentos ordenam `PETG`, `PLA preto`/`A`, `PLA preto`/`B` (AC 15)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "filamento ordem pt-BR"`
Status: done

**C16** - O mesmo id gravado com price `80` e depois `90` deixa uma linha com price `90` (AC 16)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento mesmo id"`
Status: done

**C17** - Remover `a` e gravar `b` a price `90` sem reescrever as outras linhas deixa `b` em `90` e sem `a` (AC 17)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento apaga um grava outro"`
Status: done

**C18** - Apagar o único filamento deixa a leitura sem filamento (AC 18)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento ultimo apagado"`
Status: done

**C19** - O primeiro Apagar não tira o filamento da leitura (AC 19)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "primeiro apagar filamento"`
Status: done

**C20** - O Apagar de confirmação tira o filamento da leitura (AC 20)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "confirmar apagar filamento"`
Status: done

**C21** - Mudar o preço do filamento de `80` para `90` deixa a cor em `80` (AC 21)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento muda preco cor fica"`
Status: done

**C22** - Apagar o filamento deixa a cor em `80` (AC 22)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento apagado cor fica"`
Status: done

**C23** - A leitura do admin não inclui filamento de outra conta (AC 23)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "admin nao le filamento"`
Status: done

**C24** - Apagar a conta comum dona de `f` tira `f` e conserva o filamento da outra conta (AC 24)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "apagar conta leva filamento"`
Status: done

**C25** - Apagar a linha de `conta` com `filamento` apontando falha e o filamento permanece (AC 25)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "conta com filamento nao sai"`
Status: done

**C26** - Leitura de filamento com falha mostra o título `Não deu para ler o banco.` (AC 26)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "filamento erro de banco"`
Status: done

**C27** - `cor`, `mesa` e `projeto` não ganham `filamento_id`, e `filamento` não tem coluna de gramas (AC 27, door 1)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "filamento sem ligacao"`
Status: done

**C28** - Projeto já gravado com cor price `90` e conta sem filamento continua com price `90` (AC 28)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "cor antiga sem filamento"`
Status: done

**C29** - Apagar uma conta comum mostra `Apagar tira as impressoras, os projetos e os filamentos desta conta.` (AC 29)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "frase apagar conta filamentos"`
Status: done

**C30** - O lede de usuários é `Contas desta máquina, fora a sua. Incluir cria o e-mail e a senha. A senha nova vale no próximo entrar. Apagar tira a conta, as impressoras, os projetos e os filamentos dela.` (AC 30)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "lede usuarios filamentos"`
Status: done

### S2 - Escolha na cor · 4 files · 40 KB · ~10k

**C31** - Escolher `PLA preto` `#111111` price `80` brand `MarcaRara` numa cor de 12 g copia nome, hex e price, o peso fica `12`, e a cor não guarda `MarcaRara` (AC 31)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "escolha copia sem marca"`
Status: done

**C32** - A escolha seguinte `PETG` `#222222` price `90` substitui nome, hex e price, e o peso fica `12` (AC 32)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "segunda escolha substitui"`
Status: done

**C33** - `Digitar esta cor` depois dessa escolha deixa nome `PETG`, hex `#222222`, price `90` e grams `12` (AC 33)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "digitar esta cor nao limpa"`
Status: done

**C34** - Editar o price da cor para `70` deixa o filamento em `90` (AC 34)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "editar cor nao volta"`
Status: done

**C35** - Lista carregada com price `80`, cadastro salvo em `100` sem recarregar, a escolha grava price `80` na cor (AC 35)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "escolha usa lista carregada"`
Status: done

**C36** - Sem filamento, o controle `Filamento` da cor aponta para `/filamentos` e nome, price e grams continuam editáveis (AC 36)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "cor aponta filamentos"`
Status: done

**C37** - Cor com price `80` e grams `1000`, filamento agora em `100`, material da peça igual a 80 (AC 37)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "material usa preco copiado"`
Status: done

**C38** - Orçamento copiado com brand `MarcaRara` no filamento não contém `MarcaRara` (AC 38)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "orcamento sem marca"`
Status: done

**C39** - Duplicar projeto com cor price `80` enquanto o filamento está em `100` deixa a cópia em `80` (AC 39)
Proof: `node --experimental-strip-types --test src/lib/banco.test.ts --test-name-pattern "duplicar nao rele filamento"`
Status: done

### S3 - Escolha na mesa · 3 files · 20 KB · ~5k

**C40** - Escolher `PLA preto` `#111111` price `80` numa mesa de 1 h, 0 min e 10 g copia nome, hex e price, e hours, minutes e grams ficam `1`, `0` e `10` (AC 40)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "mesa copia tempo intacto"`
Status: done

**C41** - Editar o price da mesa para `70` deixa o filamento em `80` (AC 41)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "editar mesa nao volta"`
Status: done

**C42** - `Digitar esta cor` na mesa deixa hours `1`, minutes `0`, grams `10`, nome `PLA preto`, hex `#111111` e price `70` (AC 42)
Proof: `node --experimental-strip-types --test src/lib/filamento-store.test.ts --test-name-pattern "digitar esta cor na mesa"`
Status: done

**C43** - Sem filamento, o controle `Filamento` da mesa aponta para `/filamentos` (AC 43)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "mesa aponta filamentos"`
Status: done

**C44** - Com `color_mode` `multicolor` a tela mostra `Esta impressão tem várias cores num tempo só. A mesa leva uma cor.` (AC 44)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "frase mesa varias cores"`
Status: done

**C45** - Com `color_mode` `multicolor` o controle `Filamento` da mesa não aparece (AC 45)
Proof: `node --experimental-strip-types --test src/lib/filamento-ui.test.ts --test-name-pattern "mesa sem controle multicolor"`
Status: done

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| `GET /filamentos` statuses (2) | 307 C1 · 200 C2 | - |
| price save (6) | `''` C9 · `   ` C10 · `abc` C11 · `-1` C12 · `0` C6 · `1,5` C7 | - |
| door 1 columns (2) | `filamento_id` C27 · `grams` C27 | - |
| nav papéis (2) | comum C2 · admin C3 | - |
| filamento route assemblies (2) | `decidirGet` C1 · `src/app/filamentos/page.tsx` C2 | - |
| conta delete (2) | apagada C24 · bloqueada C25 | - |

- Claims naming a status code or route: C1, C2, C3 - each proof crosses `decidirGet` or the page that calls it
- No other check claims more than the single case its proof exercises

## Swept

- validation: C8, C9, C10, C11, C12, C13
- failure modes: C25, C26
- idempotency: C16
- authorization: C1, C23, C24
- concurrency: C17
- data lifecycle: C21, C22, C24, C28
- dependency failure: C26
- state transitions: C19, C20, C31, C33, C35
- observability: n/a - a falha de conexão já escreve `banco indisponível`; este item não pede métrica

## Handoff

- S1 = 23k, banco, sessão e `/filamentos`; S2 entra na calculadora em 33k; S3 fecha a mesa em 38k, abaixo do orçamento de 150k - one builder
