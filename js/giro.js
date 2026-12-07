// Carrossel 3D do topo: arraste para girar, encaixa no painel e pinta o palco com a cor da festa.
import { CONFIG } from './config.js';
import { PORTFOLIO, filtrar, itemPorId } from './portfolio-dados.js';
import { FOTOS, fotoSrcset, fotoUrl, larguras } from './dados.js';
import { passoDoGiro, raioDoAnel, indiceDaFrente, rotacaoPara, encaixar, afastamento } from './giro-calculos.js';
import { pintarPalco, temaAtual } from './temas.js';
import { registrarProvedor, atualizarLinks } from './site.js';
import { sincronizarFavoritos } from './favoritos.js';
import { abrirCenario } from './portfolio.js';
import * as wa from './whatsapp.js';

const INTERVALO_AUTO = 3800;
const PAUSA_APOS_TOQUE = 9000;
const ARRASTO_MINIMO = 6;

const $ = (id) => document.getElementById(id);
const suave = (t) => 1 - (1 - t) ** 3;

let itens = [];
let paineis = [];
let rotacao = 0;
let raio = 0;
let leque = 1; // quanto o anel já abriu, de 0 a 1
let frente = -1;
let animacao = 0;
let arrasto = null;
let arrastou = false;
let pausadoAte = 0;
let autoLigado = true;
let visivel = true;

function htmlDoPainel(item, indice) {
  const foto = FOTOS[item.foto];
  const menor = fotoUrl(item.foto, larguras(item.foto)[0]);
  return `<button type="button" class="giro__painel" data-indice="${indice}" style="--i:${indice}" aria-label="Ampliar: ${item.titulo}">
    <img src="${menor}" srcset="${fotoSrcset(item.foto)}" sizes="(min-width: 900px) 270px, 160px" width="${foto.w}" height="${foto.h}" alt="" decoding="async" draggable="false" style="object-position:${item.pos}">
  </button>`;
}

function desenhar() {
  const anel = $('giro-anel');
  anel.style.setProperty('--rot', `${rotacao}deg`);
  anel.style.setProperty('--raio', `${raio * leque}px`);
  paineis.forEach((painel, i) => {
    const longe = afastamento(rotacao, i, itens.length);
    painel.style.setProperty('--sombra', Math.min(0.7, longe / 150).toFixed(3));
  });
  const atual = indiceDaFrente(rotacao, itens.length);
  if (atual !== frente) mudarFrente(atual);
}

function mudarFrente(indice) {
  frente = indice;
  const item = itens[indice];
  $('giro-titulo').textContent = item.titulo;
  $('giro-fav').dataset.fav = item.id;
  $('giro-fav').setAttribute('aria-label', `Favoritar ${item.titulo}`);
  // quem navega pelo teclado leva o foco junto para a foto da frente
  if (paineis.includes(document.activeElement)) paineis[indice].focus({ preventScroll: true });
  paineis.forEach((painel, i) => {
    painel.tabIndex = i === indice ? 0 : -1;
    painel.setAttribute('aria-hidden', String(i !== indice));
  });
  pintarPalco(item.tema);
  sincronizarFavoritos();
  atualizarLinks();
}

function parar() {
  cancelAnimationFrame(animacao);
  animacao = 0;
}

function girarAte(destino, duracao = 650) {
  parar();
  const de = rotacao;
  const inicio = performance.now();
  const quadro = (agora) => {
    const t = Math.min(1, (agora - inicio) / duracao);
    rotacao = de + (destino - de) * suave(t);
    desenhar();
    animacao = t < 1 ? requestAnimationFrame(quadro) : 0;
  };
  animacao = requestAnimationFrame(quadro);
}

/** Os painéis saem do centro como um leque. Animação própria: tocar no carrossel não a interrompe. */
function abrirLeque(duracao = 1100, atraso = 0) {
  const inicio = performance.now();
  const quadro = (agora) => {
    leque = suave(Math.min(1, Math.max(0, agora - inicio - atraso) / duracao));
    desenhar();
    if (leque < 1) requestAnimationFrame(quadro);
  };
  leque = 0;
  desenhar();
  requestAnimationFrame(quadro);
}

function irPara(indice) {
  girarAte(rotacaoPara(rotacao, indice, itens.length));
}

const andar = (sentido) => irPara((frente + sentido + itens.length) % itens.length);

function pausarUmPouco() {
  pausadoAte = performance.now() + PAUSA_APOS_TOQUE;
}

function anunciar(porPessoa) {
  document.querySelector('.giro__nome')?.setAttribute('aria-live', porPessoa ? 'polite' : 'off');
}

function aoApertar(evento) {
  if (evento.button > 0) return;
  parar();
  pausarUmPouco();
  anunciar(true);
  arrastou = false;
  const largura = $('giro-anel').offsetWidth || 180;
  arrasto = {
    id: evento.pointerId, x: evento.clientX, rotacao, ultimoX: evento.clientX, quando: evento.timeStamp,
    velocidade: 0, grausPorPixel: passoDoGiro(itens.length) / (largura * 0.9),
  };
}

function aoMover(evento) {
  if (!arrasto || evento.pointerId !== arrasto.id) return;
  // o botão do mouse foi solto fora do carrossel: encerra o arrasto
  if (evento.pointerType === 'mouse' && !(evento.buttons & 1)) {
    aoSoltar(evento);
    return;
  }
  const dx = evento.clientX - arrasto.x;
  if (!arrastou && Math.abs(dx) < ARRASTO_MINIMO) return;
  if (!arrastou) {
    arrastou = true;
    $('giro').setPointerCapture?.(evento.pointerId);
  }
  const dt = Math.max(1, evento.timeStamp - arrasto.quando) / 1000;
  const velocidade = ((evento.clientX - arrasto.ultimoX) * arrasto.grausPorPixel) / dt;
  arrasto = { ...arrasto, ultimoX: evento.clientX, quando: evento.timeStamp, velocidade };
  rotacao = arrasto.rotacao + dx * arrasto.grausPorPixel;
  desenhar();
}

function aoSoltar(evento) {
  if (!arrasto || evento.pointerId !== arrasto.id) return;
  const parado = evento.timeStamp - arrasto.quando > 90;
  const velocidade = parado || evento.type === 'pointercancel' ? 0 : arrasto.velocidade;
  arrasto = null;
  // sempre termina encaixado num painel, mesmo se o toque interrompeu um giro
  girarAte(encaixar(rotacao, itens.length, velocidade), 520);
}

function aoClicar(evento) {
  const painel = evento.target.closest('.giro__painel');
  // detail 0 = teclado, que nunca vem de um arrasto
  if (!painel || (arrastou && evento.detail !== 0)) return;
  const indice = Number(painel.dataset.indice);
  pausarUmPouco();
  if (indice === frente) abrirCenario(itens[indice].id);
  else irPara(indice);
}

function aoTeclar(evento) {
  const sentido = { ArrowLeft: -1, ArrowRight: 1 }[evento.key];
  if (!sentido) return;
  evento.preventDefault();
  pausarUmPouco();
  anunciar(true);
  andar(sentido);
}

function ligarControles() {
  const palco = $('giro');
  palco.addEventListener('pointerdown', aoApertar);
  palco.addEventListener('pointermove', aoMover);
  palco.addEventListener('pointerup', aoSoltar);
  palco.addEventListener('pointercancel', aoSoltar);
  palco.addEventListener('click', aoClicar);
  palco.addEventListener('keydown', aoTeclar);
  document.querySelectorAll('[data-giro="ant"], [data-giro="prox"]').forEach((botao) => {
    botao.addEventListener('click', () => {
      pausarUmPouco();
      anunciar(true);
      andar(botao.dataset.giro === 'ant' ? -1 : 1);
    });
  });
}

function ligarAutomatico(reduzir) {
  const botao = document.querySelector('[data-giro="auto"]');
  if (reduzir) {
    if (botao) botao.hidden = true;
    return;
  }
  botao?.addEventListener('click', () => {
    autoLigado = !autoLigado;
    pausadoAte = 0;
    botao.querySelector('use').setAttribute('href', autoLigado ? '#i-pause' : '#i-play');
    botao.setAttribute('aria-label', autoLigado ? 'Pausar o giro automático' : 'Retomar o giro automático');
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entrada]) => { visivel = entrada.isIntersecting; }, { threshold: 0.4 }).observe($('giro'));
  }
  setInterval(() => {
    const ocupado = arrasto || document.hidden || !visivel || document.querySelector('dialog[open]');
    const focado = $('giro').contains(document.activeElement);
    if (!autoLigado || ocupado || focado || performance.now() < pausadoAte) return;
    anunciar(false);
    andar(1);
  }, INTERVALO_AUTO);
}

const raioIdeal = () => {
  const largura = $('giro-anel').offsetWidth;
  return raioDoAnel(largura, itens.length, largura * 0.14);
};

export function iniciarGiro({ reduzir = false } = {}) {
  const anel = $('giro-anel');
  if (!anel) return;
  itens = filtrar(PORTFOLIO, 'todos', CONFIG.secoes).filter((item) => item.tipo === 'foto');
  anel.style.setProperty('--passo', `${passoDoGiro(itens.length)}deg`);
  anel.innerHTML = itens.map(htmlDoPainel).join('');
  paineis = [...anel.children];
  // link compartilhado (?tema=) ou tema escolhido antes: começa naquela festa
  const preferido = temaAtual().id === 'padrao' ? 0 : itens.findIndex((item) => item.tema === temaAtual().id);
  rotacao = rotacaoPara(0, Math.max(0, preferido), itens.length);
  registrarProvedor('giro', () => wa.mensagemCenario(itemPorId(PORTFOLIO, itens[frente]?.id)?.titulo ?? 'em destaque'));
  ligarControles();
  ligarAutomatico(reduzir);
  pausadoAte = performance.now() + 1500;

  raio = raioIdeal();
  if (reduzir) desenhar();
  // com a abertura de filme, os painéis só saem do centro quando as cortinas abrem
  else abrirLeque(1100, document.documentElement.classList.contains('abertura-on') ? 1000 : 0);
  window.addEventListener('resize', () => {
    const novo = raioIdeal();
    // a barra do navegador do celular subindo ou descendo não muda o tamanho do anel
    if (novo === raio) return;
    parar();
    raio = novo;
    rotacao = encaixar(rotacao, itens.length);
    desenhar();
  });
}
