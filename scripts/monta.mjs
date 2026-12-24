// Junta tudo que o navegador recebe numa pasta pronta para publicar (dist/) e devolve o modelo da página
import { build } from "esbuild"
import { cp, mkdir, readFile, rm } from "node:fs/promises"
import path from "node:path"

export async function monta({ saida = "dist", aberto = false } = {}) {
  await rm(saida, { recursive: true, force: true })
  await mkdir(saida, { recursive: true })
  await cp("publico", saida, { recursive: true })

  const { metafile } = await build({
    entryPoints: { mural: "src/mural/entrada.jsx", estilo: "src/estilo/mural.css" },
    outdir: saida,
    entryNames: "[name]-[hash]",
    bundle: true,
    format: "esm",
    jsx: "automatic",
    jsxImportSource: "preact",
    target: ["chrome111", "safari16.4", "firefox115"],
    minify: !aberto,
    sourcemap: aberto ? "inline" : false,
    external: ["/fontes/*"],
    legalComments: "none",
    logLevel: "warning",
    metafile: true,
    define: { "process.env.NODE_ENV": '"production"' },
  })
  const arquivos = Object.entries(metafile.outputs).map(([nome, { bytes }]) => ({ nome: path.basename(nome), bytes }))
  const modelo = (await readFile("src/mural.html", "utf8"))
    .replace(/\n\s+/g, "\n")
    .replace(/\{\{arquivo:(\w+)\}\}/g, (_, qual) => `/${arquivos.find(({ nome }) => nome.startsWith(`${qual}-`)).nome}`)
  return { modelo, arquivos }
}
