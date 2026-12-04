// Monta, a partir de config.js, os trechos de conteúdo gerados por script.
import { iconeSvg } from './icones.js';

const sorteio = (min, max) => min + Math.random() * (max - min);

/** Guirlanda do topo: [x %, y %, tamanho px, cor]. Fica nas bordas para não cobrir texto nem fotos. */
const GUIRLANDA = [
  [88, 8, 62, '--chiclete'], [97, 13, 44, '--margarida'], [83, 13, 30, '--menta'], [93, 20, 26, '--luz'],
  [76, 7, 18, '--margarida'], [-4, 89, 58, '--menta'], [8, 94, 32, '--chiclete'], [19, 91, 20, '--margarida'],
  [90, 91, 42, '--luz'], [97, 86, 56, '--chiclete'], [81, 95, 22, '--menta'],
];

export function montarGuirlanda() {
  const area = document.getElementById('guirlanda');
  if (!area) return;
  area.innerHTML = GUIRLANDA.map(([x, y, tamanho, cor], i) => {
    const estilo = `--x:${x}%;--y:${y}%;--s:clamp(${Math.round(tamanho * 0.7)}px, ${(tamanho / 11).toFixed(1)}vw, ${Math.round(tamanho * 1.5)}px);--c:var(${cor});--d:${(i * 0.07).toFixed(2)}s`;
    return `<i style="${estilo}"></i>`;
  }).join('');
}

export function montarFaixa(ocasioes, pecas) {
  const trilho = document.getElementById('faixa-trilho');
  const nomes = [...ocasioes.filter((o) => o.id !== 'outra').map((o) => o.nome), ...pecas.slice(0, 5).map((p) => p.curto ?? p.nome)];
  if (!trilho || !nomes.length) return;
  const metade = nomes.map((n) => `<span class="faixa__item">${n}</span>`).join('');
  // duas metades idênticas: a animação anda -50% e recomeça sem salto
  trilho.innerHTML = metade + metade;
}

export function montarPecasChips(pecas) {
  const lista = document.getElementById('pecas-chips');
  if (!lista) return;
  lista.innerHTML = pecas.map((p) => `<li title="${p.desc}">${iconeSvg(p.id)}${p.curto ?? p.nome}</li>`).join('');
}

export function montarBaloesFinais() {
  const area = document.getElementById('final-baloes');
  if (!area) return;
  const cores = ['var(--chiclete)', 'var(--margarida)', 'var(--menta)'];
  area.innerHTML = Array.from({ length: 10 }, (_, i) => {
    const estilo = `--x:${sorteio(0, 90).toFixed(1)}%;--s:${sorteio(30, 64).toFixed(0)}px;--t:${sorteio(14, 26).toFixed(1)}s;--d:-${sorteio(0, 20).toFixed(1)}s;--c:${cores[i % 3]};--dx:${sorteio(-40, 40).toFixed(0)}px`;
    return `<svg viewBox="0 0 24 26" style="${estilo}"><use href="#i-balao"/></svg>`;
  }).join('');
}
