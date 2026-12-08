// Interações da página inteira: revelar ao rolar, cartões que inclinam, botões atraídos pelo mouse e balões que estouram.
import { inclinacao, atracao, baloesNoPonto } from './cinema-calculos.js';
import { soltarConfete } from './confete.js';

const MOUSE_FINO = '(hover: hover) and (pointer: fine)';
const ALVOS_REVELAR = 'main > section:not(.hero) h2, main > section:not(.hero) h2 + p, .etapas li, .faq details, .linha-tempo li, .historia__arco';
const BOTOES_IMA = '.hero__cta .btn, .final .btn, .topo__zap';
const AREAS_BALOES = [
  { raiz: '.hero', itens: '.guirlanda i, .cena .bv' },
  { raiz: '.final', itens: '.final__baloes svg' },
  { raiz: 'main > section:not(.hero):not(.final)', itens: '.fundo-vivo .fv--balao, .fundo-vivo .fv--bolha' },
];
const RENASCE_EM = 6000;

/** Títulos e blocos aparecem ao entrar na tela. Sem JavaScript tudo já está visível. */
function ligarRevelar() {
  if (!('IntersectionObserver' in window)) return;
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      // o que já ficou para cima (página aberta no meio) também aparece
      if (!entrada.isIntersecting && entrada.boundingClientRect.top >= 0) return;
      entrada.target.classList.add('visto');
      observador.unobserve(entrada.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll(ALVOS_REVELAR).forEach((el) => {
    const irmaos = [...el.parentElement.children].filter((outro) => outro.matches(ALVOS_REVELAR));
    el.style.setProperty('--i', String(Math.min(irmaos.indexOf(el), 6)));
    el.classList.add('revela');
    observador.observe(el);
  });
}

/** Cartões da galeria inclinam e brilham onde o mouse está. */
function ligarInclinar() {
  const galeria = document.getElementById('galeria');
  if (!galeria || !window.matchMedia(MOUSE_FINO).matches) return;
  galeria.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    const cartao = evento.target.closest('.cartao__abrir');
    if (!cartao) return;
    const caixa = cartao.getBoundingClientRect();
    const t = inclinacao({ x: evento.clientX - caixa.left, y: evento.clientY - caixa.top, largura: caixa.width, altura: caixa.height });
    cartao.style.setProperty('--rx', `${t.rx}deg`);
    cartao.style.setProperty('--ry', `${t.ry}deg`);
    cartao.style.setProperty('--lx', `${t.lx}%`);
    cartao.style.setProperty('--ly', `${t.ly}%`);
    cartao.style.setProperty('--brilho', '1');
  });
  galeria.addEventListener('pointerout', (evento) => {
    const cartao = evento.target.closest('.cartao__abrir');
    if (!cartao || cartao.contains(evento.relatedTarget)) return;
    ['--rx', '--ry', '--brilho'].forEach((nome) => cartao.style.removeProperty(nome));
  });
}

/** Botões grandes andam um pouquinho na direção do mouse. */
function ligarIma() {
  if (!window.matchMedia(MOUSE_FINO).matches) return;
  const botoes = [...document.querySelectorAll(BOTOES_IMA)];
  botoes.forEach((botao) => botao.classList.add('ima'));
  window.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    botoes.forEach((botao) => {
      const caixa = botao.getBoundingClientRect();
      if (!caixa.width) return;
      const dx = evento.clientX - (caixa.left + caixa.width / 2);
      const dy = evento.clientY - (caixa.top + caixa.height / 2);
      const { x, y } = atracao({ dx, dy, raio: Math.max(caixa.width, 120) });
      botao.style.translate = x || y ? `${x}px ${y}px` : '';
    });
  }, { passive: true });
}

function estourar(balao, caixa) {
  const cor = getComputedStyle(balao).getPropertyValue('--c').trim() || '#FF5C9A';
  soltarConfete({ x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2, n: 26, cores: [cor, cor, '#FFFFFF', '#FFC93C'] });
  balao.classList.add('estourado');
  setTimeout(() => balao.classList.remove('estourado'), RENASCE_EM);
}

/** Toque num balão do topo ou da chamada final: ele estoura e volta a encher depois. */
function ligarBaloes() {
  document.addEventListener('pointerdown', (evento) => {
    if (evento.button > 0 || evento.target.closest('a, button, input, select, textarea, summary, dialog, .giro')) return;
    AREAS_BALOES.forEach(({ raiz, itens }) => {
      const area = evento.target.closest(raiz);
      if (!area) return;
      const vivos = [...area.querySelectorAll(itens)].filter((balao) => !balao.classList.contains('estourado'));
      const caixas = vivos.map((balao) => balao.getBoundingClientRect());
      const indice = baloesNoPonto(caixas, evento.clientX, evento.clientY, 8);
      if (indice >= 0) estourar(vivos[indice], caixas[indice]);
    });
  });
}

/** Um pouco de confete ao chamar no WhatsApp (o link abre normalmente). */
function ligarConfeteDoZap() {
  document.addEventListener('click', (evento) => {
    const link = evento.target.closest('a[data-wa]');
    if (!link) return;
    const caixa = link.getBoundingClientRect();
    const x = evento.clientX || caixa.left + caixa.width / 2;
    const y = evento.clientY || caixa.top + caixa.height / 2;
    soltarConfete({ x, y, n: 16 });
  });
}

export function iniciarInteracoes({ reduzir = false } = {}) {
  if (reduzir) return;
  ligarRevelar();
  ligarInclinar();
  ligarIma();
  ligarBaloes();
  ligarConfeteDoZap();
}
