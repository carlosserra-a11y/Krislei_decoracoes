// Hero cinematográfico: abertura, luz que segue o mouse, rolagem em camadas e vídeo de fundo (só no computador).
import { progressoDoHero, deveCarregarVideo } from './cinema-calculos.js';

const VIDEO = 'assets/videos/video-02.mp4';
const DURACAO_ABERTURA = 3200;
const MOUSE_FINO = '(hover: hover) and (pointer: fine)';

/** A abertura é CSS puro; aqui só dá para pulá-la e limpar a marca depois. */
function ligarAbertura() {
  const html = document.documentElement;
  if (!html.classList.contains('abertura-on')) return;
  const pular = () => html.classList.add('abertura-pula');
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((tipo) => window.addEventListener(tipo, pular, { once: true, passive: true }));
  setTimeout(() => html.classList.remove('abertura-on', 'abertura-pula'), DURACAO_ABERTURA);
}

/** Luz de palco que acompanha o mouse (só com mouse). */
function ligarLuz(hero) {
  if (!window.matchMedia(MOUSE_FINO).matches) return;
  let agendado = false;
  let ponto = null;
  const aplicar = () => {
    agendado = false;
    if (!ponto) return;
    const caixa = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', `${(ponto.x - caixa.left).toFixed(0)}px`);
    hero.style.setProperty('--my', `${(ponto.y - caixa.top).toFixed(0)}px`);
  };
  hero.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    ponto = { x: evento.clientX, y: evento.clientY };
    hero.classList.add('luz-viva');
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(aplicar);
    }
  });
  hero.addEventListener('pointerleave', () => hero.classList.remove('luz-viva'));
}

/** `--p` (0 a 1) move texto, vitrine, vídeo e raios em velocidades diferentes. Só escreve quando o valor muda. */
function ligarRolagem(hero) {
  let agendado = false;
  let anterior = -1;
  const aplicar = () => {
    agendado = false;
    const p = +progressoDoHero(window.scrollY, hero.offsetHeight).toFixed(3);
    if (p === anterior) return; // longe do topo o valor fica em 1: nada a fazer
    anterior = p;
    hero.style.setProperty('--p', String(p));
  };
  window.addEventListener('scroll', () => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(aplicar);
  }, { passive: true });
  window.addEventListener('resize', aplicar);
  aplicar();
}

/** Vídeo real da Krislei ao fundo: só em tela grande, depois que a página carregou, e pausa fora da tela. */
function ligarVideo(hero) {
  const video = hero.querySelector('.hero__video');
  if (!video) return;
  const conexao = navigator.connection;
  const permitido = deveCarregarVideo({
    largura: window.innerWidth,
    reduzir: false,
    economiaDados: Boolean(conexao?.saveData),
    conexao: conexao?.effectiveType ?? '',
    ponteiroFino: window.matchMedia(MOUSE_FINO).matches,
  });
  if (!permitido) return;

  let visivel = true;
  const sincronizar = () => {
    if (visivel && !document.hidden) video.play().catch(() => {});
    else video.pause();
  };
  const carregar = () => {
    video.addEventListener('playing', () => hero.classList.add('com-video'), { once: true });
    video.addEventListener('error', () => hero.classList.remove('com-video'), { once: true });
    video.src = VIDEO;
    sincronizar();
    document.addEventListener('visibilitychange', sincronizar);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entrada]) => { visivel = entrada.isIntersecting; sincronizar(); }, { threshold: 0.1 }).observe(hero);
    }
  };
  const depois = () => setTimeout(carregar, 1200);
  if (document.readyState === 'complete') depois();
  else window.addEventListener('load', depois, { once: true });
}

export function iniciarCinema({ reduzir = false } = {}) {
  const hero = document.getElementById('topo');
  if (!hero) return;
  if (reduzir) return; // sem movimento: o hero fica como a página estática
  ligarAbertura();
  ligarLuz(hero);
  ligarRolagem(hero);
  ligarVideo(hero);
}
