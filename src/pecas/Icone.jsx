import { eRara } from "../../comum/contas.js"
import { Fita } from "./Fita.jsx"

const ICONES = "https://shared.fastly.steamstatic.com/community_assets/images/apps"

// O ícone de uma conquista. As raras ganham o brilho dourado que a Steam usa.
export const Icone = ({ conquista, appid, tamanho = 48 }) => (
  <span class={eRara(conquista) ? "icone rara" : "icone"} style={{ width: `${tamanho}px`, height: `${tamanho}px` }}>
    {conquista.icone ? <img src={`${ICONES}/${appid}/${conquista.icone}`} alt="" width={tamanho} height={tamanho} loading="lazy" decoding="async" /> : <Fita />}
  </span>
)
