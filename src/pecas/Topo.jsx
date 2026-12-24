import { Fita } from "./Fita.jsx"

// A barra do alto, igual à da Steam
export const Topo = ({ children }) => (
  <header class="topo">
    <div class="topo-dentro">
      <a class="marca" href="/">
        <Fita /> Mural de platinas
      </a>
      <nav aria-label="Principal">{children}</nav>
    </div>
  </header>
)
