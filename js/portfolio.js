// Galeria com filtros e visualizador (foto ou vídeo) com navegação.
import { CONFIG } from './config.js';
import { PORTFOLIO, FILTROS, VISIVEIS, filtrar, itemPorId, vizinho } from './portfolio-dados.js';
import { FOTOS, fotoSrcset, fotoMaior, fotoUrl, larguras } from './dados.js';
import { registrarProvedor, atualizarLinks } from './site.js';
import { sincronizarFavoritos } from './favoritos.js';
import { observarParallax } from './parallax.js';
import * as wa from './whatsapp.js';

const DISTANCIA_SWIPE = 50;
const $ = (id) => document.getElementById(id);

let filtroAtual = 'todos';
let itemAberto = null;
let listaGaleria = [];
let listaAberta = [];

function htmlDoItem(item) {
  const foto = FOTOS[item.foto];
  const video = item.tipo === 'video';
  // a foto da pista tem pessoas: fica parada para não cortá-las
  const parallax = item.secao ? '' : 'data-px="-0.07"';
  return `<div class="cartao">
    <button type="button" class="cartao__abrir" data-item="${item.id}" aria-label="${video ? 'Assistir' : 'Ampliar'}: ${item.titulo}">
      <img src="${fotoUrl(item.foto, larguras(item.foto)[0])}" srcset="${fotoSrcset(item.foto)}" sizes="(min-width: 700px) 380px, 160px" width="${foto.w}" height="${foto.h}" loading="lazy" decoding="async" alt="" style="object-position:${item.pos}" ${parallax}>
      ${video ? '<span class="cartao__video"><svg aria-hidden="true"><use href="#i-play"/></svg></span>' : ''}
      <span class="cartao__legenda"><b>${item.titulo}</b></span>
    </button>
    <button type="button" class="redondo redondo--fav cartao__fav" data-fav="${item.id}" aria-pressed="false" aria-label="Favoritar ${item.titulo}"><svg aria-hidden="true"><use href="#i-coracao"/></svg></button>
  </div>`;
}

function desenhar() {
  const grade = $('galeria');
  listaGaleria = filtrar(PORTFOLIO, filtroAtual, CONFIG.secoes);
  const filtrado = filtroAtual !== 'todos';
  grade.classList.toggle('filtrada', filtrado);
  grade.innerHTML = listaGaleria.map(htmlDoItem).join('');
  $('ver-todos').parentElement.hidden = filtrado || listaGaleria.length <= VISIVEIS;
  sincronizarFavoritos();
  observarParallax(grade);
}

function montarFiltros() {
  const grupo = $('filtros');
  grupo.innerHTML = FILTROS.map((f) => `<button type="button" class="filtro" data-filtro="${f.id}" aria-pressed="${f.id === filtroAtual}">${f.nome}</button>`).join('');
  grupo.addEventListener('click', (e) => {
    const botao = e.target.closest('.filtro');
    if (!botao || botao.dataset.filtro === filtroAtual) return;
    filtroAtual = botao.dataset.filtro;
    grupo.querySelectorAll('.filtro').forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    desenhar();
  });
}

function midiaDoItem(item) {
  if (item.tipo === 'video') {
    const video = document.createElement('video');
    Object.assign(video, { controls: true, playsInline: true, autoplay: true, loop: true, preload: 'metadata' });
    video.poster = fotoMaior(item.foto);
    video.src = item.video;
    video.setAttribute('aria-label', item.titulo);
    // se o navegador bloquear o autoplay com som, o visitante usa o botão de play
    video.play()?.catch(() => {});
    return video;
  }
  const img = new Image();
  img.dataset.id = item.foto;
  img.sizes = '(min-width: 860px) 640px, 100vw';
  img.srcset = fotoSrcset(item.foto);
  img.src = fotoMaior(item.foto);
  img.alt = FOTOS[item.foto].alt;
  return img;
}

function mostrar(id) {
  const item = itemPorId(PORTFOLIO, id);
  if (!item) return;
  itemAberto = item.id;
  $('lb-midia').replaceChildren(midiaDoItem(item));
  $('lb-titulo').textContent = item.titulo;
  $('lb-legenda').textContent = item.legenda;
  $('lb-contador').textContent = `${listaAberta.findIndex((i) => i.id === item.id) + 1} de ${listaAberta.length}`;
  const coracao = document.querySelector('[data-lb="favorito"]');
  coracao.dataset.fav = item.id;
  coracao.setAttribute('aria-label', `Favoritar ${item.titulo}`);
  sincronizarFavoritos();
  atualizarLinks();
}

/** Abre o visualizador; fora da galeria filtrada, navega por todos os cenários. */
export function abrirCenario(id) {
  const dialogo = $('lightbox');
  if (!dialogo || !itemPorId(PORTFOLIO, id)) return;
  listaAberta = listaGaleria.some((i) => i.id === id) ? listaGaleria : filtrar(PORTFOLIO, 'todos', CONFIG.secoes);
  mostrar(id);
  if (dialogo.open) return;
  dialogo.showModal();
  document.documentElement.style.overflow = 'hidden';
}

function andar(passo) {
  const proximo = vizinho(listaAberta, itemAberto, passo);
  if (proximo) mostrar(proximo.id);
}

function ligarDeslize() {
  let inicioX = null;
  const midia = $('lb-midia');
  midia.addEventListener('pointerdown', (e) => {
    // segundo dedo (pinça) ou foto ampliada: o gesto é de zoom, não de trocar de foto
    const zoom = !e.isPrimary || (window.visualViewport?.scale ?? 1) > 1.05;
    inicioX = zoom || e.target.tagName === 'VIDEO' ? null : e.clientX;
  });
  midia.addEventListener('pointercancel', () => { inicioX = null; });
  midia.addEventListener('pointerup', (e) => {
    if (inicioX === null) return;
    const dx = e.clientX - inicioX;
    inicioX = null;
    if (Math.abs(dx) > DISTANCIA_SWIPE) andar(dx > 0 ? -1 : 1);
  });
}

function ligarVisualizador() {
  const dialogo = $('lightbox');
  dialogo.addEventListener('close', () => {
    $('lb-midia').replaceChildren(); // para o vídeo
    document.documentElement.style.overflow = '';
  });
  dialogo.addEventListener('click', (e) => {
    const acao = e.target.closest('[data-lb]')?.dataset.lb;
    if (e.target === dialogo || acao === 'fechar') dialogo.close();
    else if (acao === 'ant') andar(-1);
    else if (acao === 'prox') andar(1);
  });
  dialogo.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') andar(-1);
    if (e.key === 'ArrowRight') andar(1);
  });
  ligarDeslize();
}

function ligarVerTodos() {
  const botao = $('ver-todos');
  botao.addEventListener('click', () => {
    const aberta = $('galeria').classList.toggle('aberta');
    botao.setAttribute('aria-expanded', String(aberta));
    botao.textContent = aberta ? 'Mostrar menos' : 'Ver todos os cenários';
    if (!aberta) $('cenarios').scrollIntoView({ block: 'start' });
    observarParallax($('galeria'));
  });
}

export function iniciarPortfolio() {
  if (!$('galeria')) return;
  registrarProvedor('portfolio', () => wa.mensagemCenario(itemPorId(PORTFOLIO, itemAberto)?.titulo ?? 'do portfólio'));
  montarFiltros();
  desenhar();
  ligarVerTodos();
  ligarVisualizador();
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-item], [data-abrir]');
    if (alvo) abrirCenario(alvo.dataset.item ?? alvo.dataset.abrir);
  });
}
