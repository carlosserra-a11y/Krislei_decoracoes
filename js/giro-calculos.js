// Contas do carrossel 3D (funções puras). O anel gira em Y: o painel i fica em i*passo graus.
const mod = (valor, base) => ((valor % base) + base) % base;
const EMBALO_S = 0.18; // quanto da velocidade (graus/s) vira deslocamento ao soltar

export const passoDoGiro = (total) => (total > 0 ? 360 / total : 0);

/** Distância do centro até cada painel para eles se encostarem sem se atravessar. */
export function raioDoAnel(largura, total, folga = 0) {
  if (total < 3) return largura + folga;
  return largura / 2 / Math.tan(Math.PI / total) + folga;
}

/** Qual painel está de frente para quem olha, dada a rotação do anel em graus. */
export function indiceDaFrente(rotacao, total) {
  if (total <= 0) return 0;
  return mod(Math.round(-rotacao / passoDoGiro(total)), total);
}

/** Rotação que traz o painel `indice` para a frente pelo caminho mais curto. */
export function rotacaoPara(rotacao, indice, total) {
  const alvo = -indice * passoDoGiro(total);
  return rotacao + mod(alvo - rotacao + 180, 360) - 180;
}

/** Ao soltar o dedo: para exatamente num painel, levando o embalo em conta. */
export function encaixar(rotacao, total, velocidade = 0) {
  const passo = passoDoGiro(total);
  if (!passo) return 0;
  const destino = Math.round((rotacao + velocidade * EMBALO_S) / passo) * passo;
  return destino === 0 ? 0 : destino;
}

/** Quantos graus (0 a 180) separam o painel da frente do palco. */
export function afastamento(rotacao, indice, total) {
  const angulo = mod(indice * passoDoGiro(total) + rotacao, 360);
  return angulo > 180 ? 360 - angulo : angulo;
}
