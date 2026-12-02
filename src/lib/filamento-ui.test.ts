import "./resolver-ts.ts"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

const { FILAMENTO_HEX_INICIAL, FRASE_FILAMENTO_VAZIO, mostraControleFilamentoMesa } = await import("./filamento-store.ts")
const { FRASE_APAGAR_CONTA, FRASE_VARIAS_CORES, LEDE_USUARIOS, vistaCarregamento } = await import("./vistas.ts")

const root = path.resolve(import.meta.dirname, "../..")

function fonte(relativo: string) {
  return fs.readFileSync(path.join(root, relativo), "utf8")
}

test("nav comum filamentos", () => {
  const header = fonte("src/components/site-header.tsx")
  assert.match(
    header,
    /href: "\/", label: "Calculadora"[\s\S]*href: "\/projetos", label: "Projetos"[\s\S]*href: "\/filamentos", label: "Filamentos"[\s\S]*href: "\/configuracoes", label: "Configurações"/
  )
  const pagina = fonte("src/app/filamentos/page.tsx")
  assert.match(pagina, /decidirGet\("\/filamentos"/)
  assert.match(pagina, /title="Filamentos"/)
})

test("nav admin filamentos", () => {
  const header = fonte("src/components/site-header.tsx")
  assert.match(
    header,
    /href: "\/", label: "Calculadora"[\s\S]*href: "\/projetos", label: "Projetos"[\s\S]*href: "\/filamentos", label: "Filamentos"[\s\S]*href: "\/configuracoes", label: "Configurações"[\s\S]*admin \? \[\.\.\.navBase, \{ href: "\/usuarios", label: "Usuários" \}\] : navBase/
  )
})

test("frase lista vazia", () => {
  assert.equal(
    FRASE_FILAMENTO_VAZIO,
    "Nenhum filamento ainda. Na calculadora o preço continua o que você digitar."
  )
  assert.match(fonte("src/components/lista-filamentos.tsx"), /FRASE_FILAMENTO_VAZIO/)
})

test("amostra inicial filamento", () => {
  assert.equal(FILAMENTO_HEX_INICIAL, "#78716c")
  assert.match(fonte("src/components/lista-filamentos.tsx"), /FILAMENTO_HEX_INICIAL/)
})

test("filamento erro de banco", () => {
  assert.equal(vistaCarregamento("filamentos", "erro").titulo, "Não deu para ler o banco.")
  assert.match(fonte("src/components/lista-filamentos.tsx"), /vistaCarregamento\("filamentos", "erro"\)/)
})

test("frase apagar conta filamentos", () => {
  assert.equal(FRASE_APAGAR_CONTA, "Apagar tira as impressoras, os projetos e os filamentos desta conta.")
  assert.match(fonte("src/components/lista-usuarios.tsx"), /FRASE_APAGAR_CONTA/)
})

test("lede usuarios filamentos", () => {
  assert.equal(
    LEDE_USUARIOS,
    "Contas desta máquina, fora a sua. Incluir cria o e-mail e a senha. A senha nova vale no próximo entrar. Apagar tira a conta, as impressoras, os projetos e os filamentos dela."
  )
  assert.match(fonte("src/app/usuarios/page.tsx"), /LEDE_USUARIOS/)
})

test("cor aponta filamentos", () => {
  const tela = fonte("src/components/calculadora.tsx")
  assert.match(tela, /href="\/filamentos"/)
  assert.match(tela, /ROTULO_FILAMENTO/)
  assert.match(tela, /cor-filamento-\$\{color\.id\}/)
  assert.match(tela, /cor-nome-\$\{color\.id\}/)
  assert.match(tela, /cor-preco-\$\{color\.id\}/)
  assert.match(tela, /cor-peso-\$\{color\.id\}/)
})

test("mesa aponta filamentos", () => {
  const tela = fonte("src/components/calculadora.tsx")
  assert.match(tela, /mesa-filamento-\$\{mesa\.id\}/)
  assert.match(tela, /href="\/filamentos"/)
})

test("frase mesa varias cores", () => {
  assert.equal(FRASE_VARIAS_CORES, "Esta impressão tem várias cores num tempo só. A mesa leva uma cor.")
  assert.match(
    fonte("src/components/calculadora.tsx"),
    /colorMode === "multicolor" \? \(\s*<p[^>]*>\s*\{FRASE_VARIAS_CORES\}\s*<\/p>/
  )
})

test("mesa sem controle multicolor", () => {
  assert.equal(mostraControleFilamentoMesa("multicolor"), false)
  assert.equal(mostraControleFilamentoMesa("unica"), true)
  assert.match(fonte("src/components/calculadora.tsx"), /mostraControleFilamentoMesa\(colorMode\)/)
})
