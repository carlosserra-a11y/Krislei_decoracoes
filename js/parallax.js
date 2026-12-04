// Rolagem: topo sólido, barra de progresso e parallax leve (só no que está visível).
const LIMITE = 0.055; // o deslocamento nunca passa desta fração da altura da moldura

const visiveis = new Set();
let observador = null;
let agendado = false;

function mover(el) {
  const fator = Number(el.dataset.px);
  if (el.closest('.hero')) {
    el.style.setProperty('--py', `${(window.scrollY * fator).toFixed(1)}px`);
    return;
  }
  const caixa = el.parentElement.getBoundingClientRect();
  const distancia = caixa.top + caixa.height / 2 - window.innerHeight / 2;
  const maximo = caixa.height * LIMITE;
  const deslocamento = Math.max(-maximo, Math.min(maximo, distancia * fator));
  el.style.setProperty('--py', `${deslocamento.toFixed(1)}px`);
}

function atualizar() {
  agendado = false;
  const rolado = window.scrollY;
  document.getElementById('barra-topo')?.classList.toggle('solido', rolado > 24);
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const barra = document.getElementById('progresso');
  if (barra) barra.style.transform = `scaleX(${total > 0 ? Math.min(1, rolado / total) : 0})`;
  visiveis.forEach(mover);
}

function agendar() {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(atualizar);
}

/** Passa a mover os elementos [data-px] encontrados (chame de novo após redesenhar uma lista). */
export function observarParallax(raiz = document) {
  if (!observador) return;
  visiveis.forEach((el) => { if (!el.isConnected) visiveis.delete(el); });
  raiz.querySelectorAll('[data-px]').forEach((el) => observador.observe(el.closest('.hero') ? el : el.parentElement));
}

export function iniciarParallax({ reduzir = false } = {}) {
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  if (!reduzir && 'IntersectionObserver' in window) {
    observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        const alvo = entrada.target.matches('[data-px]') ? entrada.target : entrada.target.querySelector('[data-px]');
        if (!alvo) return;
        if (entrada.isIntersecting) visiveis.add(alvo);
        else visiveis.delete(alvo);
      });
      agendar();
    }, { rootMargin: '10% 0px' });
    observarParallax();
  }
  atualizar();
}
