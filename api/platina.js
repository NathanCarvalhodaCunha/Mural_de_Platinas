import { aPlatina } from "../servidor/fonte.js"
import { comoJson } from "../servidor/resposta.js"

export const GET = (pedido) => comoJson(() => aPlatina(new URL(pedido.url).searchParams.get("id") ?? ""))
