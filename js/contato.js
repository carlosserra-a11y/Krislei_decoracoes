// Contato sempre à mão: o botão lateral abre um painel rápido e a doca mostra onde você está.
const $ = (id) => document.getElementById(id);

function ligarPainel() {
  const botao = $('zap');
  const painel = $('contato-rapido');
  // sem <dialog> ou sem JavaScript o botão continua sendo um link direto para o WhatsApp
  if (!botao || typeof painel?.showModal !== 'function') return;
  botao.setAttribute('aria-haspopup', 'dialog');

  botao.addEventListener('click', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();
    painel.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  painel.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  painel.addEventListener('click', (evento) => {
    const fechar = evento.target === painel || evento.target.closest('[data-fechar], a[href]');
    // o link abre primeiro; o painel fecha logo depois
    if (fechar) setTimeout(() => painel.close(), 0);
  });
}

/** No computador o botão se apresenta de vez em quando, sem cobrir nada. */
function convidar() {
  const botao = $('zap');
  if (!botao) return;
  const mostrar = () => {
    botao.classList.add('convida');
    setTimeout(() => botao.classList.remove('convida'), 5000);
  };
  setTimeout(mostrar, 7000);
  setTimeout(mostrar, 45000);
}

/** Marca no menu a seção que está no meio da tela. */
function marcarSecaoAtual() {
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('.menu a, .doca__menu a')];
  const secoes = [...document.querySelectorAll('main > section[id]')];
  const observador = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach((e) => {
      document.body.dataset.secao = e.target.id;
      links.forEach((link) => link.classList.toggle('atual', link.hash === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  secoes.forEach((secao) => observador.observe(secao));
}

export function iniciarContato() {
  ligarPainel();
  convidar();
  marcarSecaoAtual();
}
