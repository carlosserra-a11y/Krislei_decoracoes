// Perspectiva da pista de LED (funções puras). u = esquerda→direita, v = fundo→frente, ambos de 0 a 1.
const LARGURA_FUNDO = 0.46; // fração da largura ocupada pela borda do fundo
const FOCO = 0.55; // quanto menor, mais comprimido fica o fundo

const profundidade = (v) => (v * FOCO) / (1 - v * (1 - FOCO));

export function projetar(u, v, { largura, altura }) {
  const p = profundidade(v);
  const escala = LARGURA_FUNDO + (1 - LARGURA_FUNDO) * p;
  return { x: largura / 2 + (u - 0.5) * largura * escala, y: p * altura, escala };
}

/** Inverso de `projetar`: onde, na pista, o dedo está tocando. */
export function desprojetar(x, y, { largura, altura }) {
  const p = y / altura;
  const v = p / (FOCO + p * (1 - FOCO));
  const escala = LARGURA_FUNDO + (1 - LARGURA_FUNDO) * p;
  return { u: (x - largura / 2) / (largura * escala) + 0.5, v };
}

/** Intensidade (0 a 1) acesa a certa distância do toque. */
export function brilho(distancia, raio) {
  if (distancia >= raio) return 0;
  return (1 - distancia / raio) ** 2;
}
