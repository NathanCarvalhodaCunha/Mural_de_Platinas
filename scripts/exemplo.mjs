// Refaz dados/exemplo.json com as platinas que estão no ar agora
//   npm run exemplo
//   npm run exemplo -- http://localhost:5200    de outro endereço que responda como o mural
import { writeFile } from "node:fs/promises"

const [endereco = "https://muraldeplatinas.vercel.app"] = process.argv.slice(2)
async function le(rota) {
  const resposta = await fetch(`${endereco}/api/${rota}`)
  if (!resposta.ok) throw new Error(`${rota}: ${resposta.status}`)
  return resposta.json()
}

const mural = await le("mural")
const platinas = {}
for (const { id } of mural.platinas) platinas[id] = await le(`platina?id=${encodeURIComponent(id)}`)
await writeFile("dados/exemplo.json", `${JSON.stringify({ mural, platinas }, null, 1)}\n`)
console.log(`${mural.platinas.length} platinas em dados/exemplo.json`)
