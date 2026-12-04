// Pista de LED interativa: piso em perspectiva (canvas 2D) que acende onde o dedo passa.
import { projetar, desprojetar, brilho } from './pista-calculos.js';

const COLUNAS = 12;
const LINHAS = 9;
const RAIO_TOQUE = 0.28;
const QUADRO_MS = 33; // ~30 quadros por segundo bastam e poupam bateria
const CORES = ['255,92,154', '255,201,60', '142,227,203', '134,168,255', '238,140,230'];

const azulejos = Array.from({ length: COLUNAS * LINHAS }, (_, i) => ({
  coluna: i % COLUNAS,
  linha: Math.floor(i / COLUNAS),
  fase: (i * 2.39996) % (Math.PI * 2),
  energia: 0,
  cor: CORES[0],
}));

let canvas = null;
let ctx = null;
let area = { largura: 0, altura: 0 };
let rodando = false;
let visivel = false;
let parado = false;
let ultimoToque = -Infinity;
let ultimoQuadro = 0;
let corDaVez = 0;

function medir() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { clientWidth: largura, clientHeight: altura } = canvas;
  canvas.width = Math.round(largura * dpr);
  canvas.height = Math.round(altura * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  area = { largura: largura * 0.98, altura: altura - 8 };
}

function quadrilatero({ coluna, linha }) {
  const folga = 0.05;
  const u0 = (coluna + folga) / COLUNAS;
  const u1 = (coluna + 1 - folga) / COLUNAS;
  const v0 = (linha + folga) / LINHAS;
  const v1 = (linha + 1 - folga) / LINHAS;
  return [projetar(u0, v0, area), projetar(u1, v0, area), projetar(u1, v1, area), projetar(u0, v1, area)];
}

function pintar(azulejo, agora) {
  const cantos = quadrilatero(azulejo);
  ctx.beginPath();
  cantos.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = '#3A1B57';
  ctx.fill();
  if (azulejo.energia > 0.01) {
    ctx.fillStyle = `rgba(${azulejo.cor},${Math.min(0.96, azulejo.energia * 1.25).toFixed(3)})`;
    ctx.fill();
  }
  // as "estrelas" do piso, piscando devagar
  const cintila = parado ? 0.55 : 0.35 + 0.45 * Math.max(0, Math.sin(agora / 620 + azulejo.fase));
  const x = (cantos[0].x + cantos[2].x) / 2;
  const y = (cantos[0].y + cantos[2].y) / 2;
  const tamanho = 1 + 2.2 * cantos[2].escala;
  ctx.fillStyle = `rgba(255,255,255,${Math.min(1, cintila + azulejo.energia).toFixed(3)})`;
  ctx.fillRect(x - tamanho / 2, y - tamanho / 2, tamanho, tamanho);
}

function acender(u, v, forca = 1) {
  const cor = CORES[corDaVez % CORES.length];
  azulejos.forEach((azulejo) => {
    const du = (azulejo.coluna + 0.5) / COLUNAS - u;
    const dv = (azulejo.linha + 0.5) / LINHAS - v;
    const luz = brilho(Math.hypot(du, dv), RAIO_TOQUE) * forca;
    if (luz <= azulejo.energia) return;
    azulejo.energia = luz;
    azulejo.cor = cor;
  });
}

function quadro(agora) {
  if (!rodando) return;
  requestAnimationFrame(quadro);
  const dt = agora - ultimoQuadro;
  if (dt < QUADRO_MS) return;
  ultimoQuadro = agora;
  // sem ninguém tocando, um "dançarino" invisível mostra como a pista responde
  if (!parado && agora - ultimoToque > 2500) {
    corDaVez = Math.floor(agora / 1600);
    acender(0.5 + 0.38 * Math.sin(agora / 900), 0.55 + 0.34 * Math.sin(agora / 640), 1);
  }
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  const queda = Math.exp(-Math.min(dt, 100) / 600);
  azulejos.forEach((azulejo) => {
    pintar(azulejo, agora);
    azulejo.energia *= queda;
  });
  const apagada = azulejos.every((a) => a.energia < 0.02);
  if (parado && apagada) rodando = false;
}

function ligar() {
  if (rodando || !visivel) return;
  rodando = true;
  ultimoQuadro = 0;
  requestAnimationFrame(quadro);
}

function aoTocar(evento) {
  const caixa = canvas.getBoundingClientRect();
  const { u, v } = desprojetar(evento.clientX - caixa.left, evento.clientY - caixa.top, area);
  if (evento.type === 'pointerdown') corDaVez += 1;
  ultimoToque = performance.now();
  acender(u, v);
  ligar();
}

export function iniciarPista({ reduzir = false } = {}) {
  canvas = document.getElementById('pista-tela');
  ctx = canvas?.getContext('2d') ?? null;
  if (!ctx || document.getElementById('pista')?.hidden) return;
  parado = reduzir;
  medir();
  azulejos.forEach((azulejo) => pintar(azulejo, 0));
  canvas.addEventListener('pointerdown', aoTocar);
  canvas.addEventListener('pointermove', aoTocar);
  window.addEventListener('resize', () => {
    medir();
    azulejos.forEach((azulejo) => pintar(azulejo, performance.now()));
  });
  if (!('IntersectionObserver' in window)) {
    visivel = true;
    ligar();
    return;
  }
  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel) ligar();
    else rodando = false;
  }).observe(canvas);
}
