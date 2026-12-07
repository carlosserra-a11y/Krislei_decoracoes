// Contas puras (sem DOM) do hero cinematográfico e das interações. Testadas em tests/cinema.test.mjs.

export const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

/** Quanto do hero já passou pela rolagem: 0 (no topo) a 1 (saiu da tela). */
export function progressoDoHero(rolado, altura) {
  return altura > 0 ? limitar(rolado / altura, 0, 1) : 0;
}

const CONEXOES_LENTAS = ['slow-2g', '2g', '3g'];

/** O vídeo de fundo só vai para tela grande, com mouse, sem economia de dados e sem conexão lenta. */
export function deveCarregarVideo({ largura = 0, reduzir = false, economiaDados = false, conexao = '', ponteiroFino = false } = {}) {
  if (reduzir || economiaDados || !ponteiroFino) return false;
  if (largura < 1024) return false;
  return !CONEXOES_LENTAS.includes(conexao);
}

/** Inclinação de um cartão conforme a posição do mouse dentro dele (graus) e posição do brilho (%). */
export function inclinacao({ x, y, largura, altura, max = 7 }) {
  if (largura <= 0 || altura <= 0) return { rx: 0, ry: 0, lx: 50, ly: 50 };
  const u = limitar(x / largura, 0, 1);
  const v = limitar(y / altura, 0, 1);
  return {
    ry: +((u - 0.5) * 2 * max).toFixed(2),
    rx: +(-(v - 0.5) * 2 * max).toFixed(2),
    lx: +(u * 100).toFixed(1),
    ly: +(v * 100).toFixed(1),
  };
}

/** Quanto o botão anda na direção do mouse (px). Fora do raio ele fica parado. */
export function atracao({ dx, dy, raio = 90, forca = 0.22, limite = 8 }) {
  if (Math.hypot(dx, dy) > raio) return { x: 0, y: 0 };
  return { x: +limitar(dx * forca, -limite, limite).toFixed(2), y: +limitar(dy * forca, -limite, limite).toFixed(2) };
}

/** Índice do primeiro balão (caixas = [{left, top, right, bottom}]) que contém o ponto, ou -1. */
export function baloesNoPonto(caixas, x, y, folga = 0) {
  return caixas.findIndex((c) => x >= c.left - folga && x <= c.right + folga && y >= c.top - folga && y <= c.bottom + folga);
}
