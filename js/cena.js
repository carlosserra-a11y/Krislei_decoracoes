// Cena animada do topo (aurora, bandeirinhas, balões com carinha, brilhos, confete, rastro de estrelas)
// e fundos vivos de cada seção. Tudo em CSS/SVG, sem imagens, e pausa quando sai da tela.
import { gerarElementos, quantidade, bandeirinhas } from './cena-calculos.js';

const MOUSE_FINO = '(hover: hover) and (pointer: fine)';
const CORES_BALAO = ['--chiclete', '--margarida', '--menta', '--lilas', '--ceu', '--laranja'];
const CORES_BANDEIRA = ['--chiclete', '--margarida', '--menta', '--lilas', '--ceu', '--laranja'];
const CORES_RASTRO = ['#FFFFFF', '#FFC93C', '#FF9EC4', '#8EE3CB'];

/** Cada seção tem o seu clima: balões na galeria, bolhas no estúdio, corações na história... */
const FUNDOS = [
  { seletor: '.portfolio', tipo: 'balao', n: 12, semente: 11, cores: ['--chiclete', '--margarida', '--menta', '--lilas', '--ceu'] },
  { seletor: '.monte', tipo: 'bolha', n: 16, semente: 23, cores: ['--branco'] },
  { seletor: '.historia', tipo: 'coracao', n: 12, semente: 31, cores: ['--chiclete', '--framboesa', '--margarida'] },
  { seletor: '.historia', tipo: 'estrela', n: 12, semente: 37, cores: ['--branco', '--margarida'] },
  { seletor: '.duvidas', tipo: 'confete', n: 20, semente: 41, cores: ['--chiclete', '--margarida', '--menta', '--lilas', '--ceu'] },
  { seletor: '.final', tipo: 'estrela', n: 16, semente: 53, cores: ['--branco', '--margarida', '--menta'] },
  { seletor: '.rodape', tipo: 'estrela', n: 10, semente: 59, cores: ['--branco', '--margarida'] },
];

const estilo = (item, extras = '') =>
  `--x:${item.x}%;--y:${item.y}%;--s:${item.s}px;--t:${item.t}s;--d:${item.d}s;--dx:${item.dx}px;--r:${item.r}deg;${extras}`;
const cor = (lista, indice) => `--c:var(${lista[indice % lista.length]})`;

function htmlFestao({ flecha, topo, bandeiras, fase }) {
  const largura = Math.min(window.innerWidth, 1400);
  const flags = bandeirinhas({ quantidade: bandeiras, flecha, largura }).map((b, i) =>
    `<i class="fl" style="--x:${b.x}%;--y:${b.y}px;--r:${b.r}deg;--c:var(${CORES_BANDEIRA[(i + fase) % CORES_BANDEIRA.length]});--t:${(2.6 + ((i * 7 + fase) % 5) * 0.5).toFixed(1)}s;--d:${(-((i * 3 + fase) % 7) * 0.4).toFixed(1)}s"></i>`).join('');
  return `<div class="festao" style="--topo:${topo}px;--alt:${flecha + 40}px"><svg class="festao__fio" viewBox="0 0 100 ${flecha + 40}" preserveAspectRatio="none"><path d="M0 0 Q50 ${flecha * 2} 100 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>${flags}</div>`;
}

function htmlBaloes(n) {
  return gerarElementos({ tipo: 'balao', n, semente: 7, cores: CORES_BALAO.length }).map((b) =>
    `<span class="bv-voa" style="${estilo(b)}"><i class="bv${b.rosto ? ' bv--rosto' : ''}" style="${cor(CORES_BALAO, b.c)}">${b.rosto ? '<b></b>' : ''}</i></span>`).join('');
}

function htmlBrilhos(n) {
  return gerarElementos({ tipo: 'estrela', n, semente: 17, cores: 3 }).map((e) =>
    `<i class="br" style="${estilo(e, `--c:${['#FFFFFF', '#FFC93C', '#FFFFFF'][e.c]}`)}"></i>`).join('');
}

function htmlConfete(n) {
  return gerarElementos({ tipo: 'confete', n, semente: 29, cores: CORES_BALAO.length }).map((e) =>
    `<i class="cf" style="${estilo(e, cor(CORES_BALAO, e.c))}"></i>`).join('');
}

export function montarCenaDoHero({ largura = window.innerWidth } = {}) {
  const palco = document.querySelector('#topo .cena');
  if (!palco) return null;
  const pequeno = largura < 900;
  palco.innerHTML = [
    '<div class="cena__camada cena__camada--aurora"><i class="au au--1"></i><i class="au au--2"></i><i class="au au--3"></i></div>',
    `<div class="cena__camada cena__camada--festao">${htmlFestao({ flecha: pequeno ? 20 : 34, topo: 0, bandeiras: pequeno ? 7 : 14, fase: 0 })}${pequeno ? '' : htmlFestao({ flecha: 26, topo: 30, bandeiras: 12, fase: 3 })}</div>`,
    `<div class="cena__camada cena__camada--baloes">${htmlBaloes(quantidade(10, { largura }))}</div>`,
    `<div class="cena__camada cena__camada--brilhos">${htmlBrilhos(quantidade(16, { largura }))}</div>`,
    `<div class="cena__camada cena__camada--confete">${htmlConfete(quantidade(12, { largura }))}</div>`,
  ].join('');
  return palco;
}

export function montarFundosVivos({ largura = window.innerWidth } = {}) {
  FUNDOS.forEach((fundo, indice) => {
    const secao = document.querySelector(fundo.seletor);
    if (!secao) return;
    const itens = gerarElementos({ tipo: fundo.tipo, n: quantidade(fundo.n, { largura }), semente: fundo.semente, cores: fundo.cores.length });
    const area = document.createElement('div');
    area.className = `fundo-vivo fundo-vivo--${fundo.tipo}`;
    area.setAttribute('aria-hidden', 'true');
    area.innerHTML = itens.map((item) => `<i class="fv fv--${fundo.tipo}" style="${estilo(item, cor(fundo.cores, item.c))}"></i>`).join('');
    secao.prepend(area);
    area.dataset.ordem = String(indice);
  });
}

/** Animação parada fora da tela: não gasta bateria com o que ninguém vê. */
function pausarForaDaTela() {
  if (!('IntersectionObserver' in window)) return;
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => entrada.target.classList.toggle('parada', !entrada.isIntersecting));
  }, { rootMargin: '80px 0px' });
  document.querySelectorAll('.hero, .fundo-vivo, .final').forEach((alvo) => observador.observe(alvo));
}

/** Mouse: as camadas da cena andam em velocidades diferentes (profundidade). */
function ligarProfundidade(hero) {
  if (!window.matchMedia(MOUSE_FINO).matches) return;
  let agendado = false;
  let ponto = null;
  const aplicar = () => {
    agendado = false;
    if (!ponto) return;
    const caixa = hero.getBoundingClientRect();
    hero.style.setProperty('--ox', (((ponto.x - caixa.left) / caixa.width) * 2 - 1).toFixed(3));
    hero.style.setProperty('--oy', (((ponto.y - caixa.top) / caixa.height) * 2 - 1).toFixed(3));
  };
  hero.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    ponto = { x: evento.clientX, y: evento.clientY };
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(aplicar);
    }
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    ponto = null;
    hero.style.setProperty('--ox', '0');
    hero.style.setProperty('--oy', '0');
  });
}

/** Dedo ou mouse deixam um rastro de estrelinhas no topo. */
function ligarRastro(hero, palco) {
  const LIMITE = 18;
  let ultimo = 0;
  let vivos = 0;
  hero.addEventListener('pointermove', (evento) => {
    if (evento.timeStamp - ultimo < 70 || vivos >= LIMITE) return;
    ultimo = evento.timeStamp;
    const caixa = hero.getBoundingClientRect();
    const estrela = document.createElement('i');
    estrela.className = 'rastro';
    estrela.style.cssText = `left:${(evento.clientX - caixa.left).toFixed(0)}px;top:${(evento.clientY - caixa.top).toFixed(0)}px;--s:${(8 + Math.random() * 11).toFixed(0)}px;--dx:${((Math.random() - 0.5) * 44).toFixed(0)}px;--c:${CORES_RASTRO[Math.floor(Math.random() * CORES_RASTRO.length)]}`;
    vivos += 1;
    estrela.addEventListener('animationend', () => {
      estrela.remove();
      vivos -= 1;
    }, { once: true });
    palco.appendChild(estrela);
  }, { passive: true });
}

export function iniciarCena({ reduzir = false } = {}) {
  const hero = document.getElementById('topo');
  const palco = montarCenaDoHero();
  montarFundosVivos();
  if (reduzir) return; // sem movimento: a cena fica parada, só decoração
  pausarForaDaTela();
  if (hero && palco) {
    ligarProfundidade(hero);
    ligarRastro(hero, palco);
  }
}
