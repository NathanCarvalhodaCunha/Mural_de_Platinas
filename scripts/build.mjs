import { writeFile } from "node:fs/promises"
import { monta } from "./monta.mjs"

const { modelo, arquivos } = await monta()
await writeFile("servidor/modelo.gerado.js", `// Escrito por scripts/build.mjs\nexport default ${JSON.stringify(modelo)}\n`)
for (const { nome, bytes } of arquivos) console.log(`${nome.padEnd(24)} ${(bytes / 1024).toFixed(1)} kB`)
