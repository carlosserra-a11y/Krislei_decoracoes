// Contas puras (sem DOM) da cena animada do topo e dos fundos vivos. Testadas em tests/cena.test.mjs.

/** Gerador pseudoaleatório com semente (mulberry32): a cena é sempre a mesma, sem piscar a cada visita. */
export function criarAleatorio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Faixas [mínimo, máximo] de cada tipo de enfeite: tamanho (px), duração (s) e deriva lateral (px). */
export const TIPOS = Object.freeze({
  balao: { tamanho: [34, 78], duracao: [30, 52], deriva: [-60, 60] },
  bolha: { tamanho: [22, 72], duracao: [20, 36], deriva: [-40, 40] },
  coracao: { tamanho: [24, 48], duracao: [24, 42], deriva: [-50, 50] },
  confete: { tamanho: [7, 12], duracao: [16, 28], deriva: [-80, 80] },
  estrela: { tamanho: [14, 34], duracao: [2.6, 5.5], deriva: [0, 0] },
});

/** Menos enfeites em tela pequena: o celular fica leve. */
export function quantidade(base, { largura = 1024 } = {}) {
  if (largura < 600) return Math.max(3, Math.round(base * 0.55));
  if (largura < 900) return Math.max(4, Math.round(base * 0.8));
  return base;
}

const entre = (aleatorio, [minimo, maximo]) => minimo + aleatorio() * (maximo - minimo);

/**
 * Posições e tempos dos enfeites de um tipo. `x` vai de 0 a 96 (%), espalhado por faixas embaralhadas;
 * `d` é negativo (a animação já começa no meio do caminho); `y` é a posição parada para quem reduz movimento.
 */
export function gerarElementos({ tipo, n, semente = 1, cores = 1 }) {
  const faixa = TIPOS[tipo];
  if (!faixa || n <= 0) return [];
  const aleatorio = criarAleatorio(semente);
  const casas = Array.from({ length: n }, (_, i) => i);
  for (let i = casas.length - 1; i > 0; i -= 1) {
    const j = Math.floor(aleatorio() * (i + 1));
    [casas[i], casas[j]] = [casas[j], casas[i]];
  }
  return casas.map((casa, i) => {
    const tamanho = Math.round(entre(aleatorio, faixa.tamanho));
    const duracao = +entre(aleatorio, faixa.duracao).toFixed(1);
    return {
      x: +(((casa + 0.1 + aleatorio() * 0.8) / n) * 96).toFixed(1),
      y: +(8 + aleatorio() * 78).toFixed(1),
      s: tamanho,
      t: duracao,
      d: -(+(aleatorio() * duracao).toFixed(1)),
      dx: Math.round(entre(aleatorio, faixa.deriva)),
      r: Math.round(aleatorio() * 360),
      c: Math.floor(aleatorio() * Math.max(1, cores)),
      rosto: tipo === 'balao' && tamanho >= 52 && i % 3 === 1,
    };
  });
}

/** Posição (px) e giro (graus) de cada bandeirinha ao longo de um fio que cai em curva. */
export function bandeirinhas({ quantidade: n, flecha, largura = 1200 }) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const y = 4 * flecha * t * (1 - t);
    const inclinacao = (4 * flecha * (1 - 2 * t)) / Math.max(1, largura);
    return { x: +(t * 100).toFixed(2), y: +y.toFixed(1), r: +((Math.atan(inclinacao) * 180) / Math.PI).toFixed(1) };
  });
}
