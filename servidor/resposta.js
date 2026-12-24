export class Recusa extends Error {
  constructor(status, mensagem) {
    super(mensagem)
    this.status = status
  }
}

// Tudo que o mural mostra fica guardado na rede da Vercel até chegar um aviso de mudança em /api/renovar
export const ETIQUETA = "mural"
export const PARA_TODOS = {
  "cache-control": "public, max-age=0, must-revalidate",
  "vercel-cdn-cache-control": "public, max-age=21600, stale-while-revalidate=604800",
  "vercel-cache-tag": ETIQUETA,
}

export function enderecoDaCasa(pedido) {
  const casa = pedido.headers.get("x-forwarded-host") ?? pedido.headers.get("host") ?? new URL(pedido.url).host
  return `${/^localhost(:\d+)?$/.test(casa) ? "http" : "https"}://${casa}`
}

export async function comoJson(le) {
  try {
    return Response.json(await le(), { headers: PARA_TODOS })
  } catch (erro) {
    const semCache = { "cache-control": "no-store" }
    if (erro instanceof Recusa) return Response.json({ erro: erro.message }, { status: erro.status, headers: semCache })
    console.error(erro)
    return Response.json({ erro: "O mural não respondeu agora. Tente de novo em um minuto." }, { status: 503, headers: semCache })
  }
}
