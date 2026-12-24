// A fita de jogo completo. Desenho próprio, inspirado na do perfil da Steam.
export const Fita = ({ class: classe = "" }) => (
  <svg class={`fita ${classe}`} viewBox="0 0 24 33" aria-hidden="true">
    <path class="fita-pontas" d="M6.3 19.4 3.2 30.2l4.5-1.4 2.7 3.4 1.6-9.7a11.6 11.6 0 0 1-5.7-3.1Zm11.4 0 3.1 10.8-4.5-1.4-2.7 3.4-1.6-9.7a11.6 11.6 0 0 0 5.7-3.1Z" />
    <path fill-rule="evenodd" d="M12 2Q15.83 -0.79 17.29 3.72Q22.03 3.71 20.56 8.22Q24.4 11 20.56 13.78Q22.03 18.29 17.29 18.28Q15.83 22.79 12 20Q8.17 22.79 6.71 18.28Q1.97 18.29 3.44 13.78Q-0.4 11 3.44 8.22Q1.97 3.71 6.71 3.72Q8.17 -0.79 12 2ZM12 6.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Z" />
  </svg>
)
