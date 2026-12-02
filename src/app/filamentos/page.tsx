import type { Metadata } from "next"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { ListaFilamentos } from "@/components/lista-filamentos"
import { PageIntro } from "@/components/page-intro"
import { decidirGet, tokenDoCookie } from "@/lib/acesso"
import { LEDE_FILAMENTOS } from "@/lib/filamento-store"

export const metadata: Metadata = {
  title: "Filamentos",
}

export default async function FilamentosPage() {
  const token = tokenDoCookie((await cookies()).toString())
  const decisao = await decidirGet("/filamentos", token, null, null)
  if (decisao.kind === "redirect") redirect(decisao.location)
  return (
    <PageIntro title="Filamentos" lede={LEDE_FILAMENTOS}>
      <ListaFilamentos />
    </PageIntro>
  )
}
