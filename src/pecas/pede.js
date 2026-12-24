// Busca os dados no servidor do mural
export async function pede(rota) {
  let resposta
  try {
    resposta = await fetch(`/api/${rota}`)
  } catch {
    throw new Error("Sem conexão. Confira a internet e tente de novo.")
  }
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) throw Object.assign(new Error(dados.erro ?? "O servidor não respondeu. Tente de novo em um minuto."), { status: resposta.status })
  return dados
}
