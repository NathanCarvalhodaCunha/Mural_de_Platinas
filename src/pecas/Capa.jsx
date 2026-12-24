// A capa do jogo. Sem capa (jogo que não está na Steam), o nome faz o papel dela.
export const Capa = ({ nome, artes, alt = "", ...resto }) =>
  artes.capa ? (
    <img class="capa" src={artes.capa} alt={alt} width="460" height="215" decoding="async" {...resto} />
  ) : (
    <span class="capa sem-capa" aria-hidden={alt ? undefined : "true"} {...resto}>
      {nome}
    </span>
  )
