// Contato sempre à mão: o botão do WhatsApp se apresenta de vez em quando e a doca mostra onde você está.
// O botão é um link direto: abre o WhatsApp com a mensagem pronta da seção em que a pessoa está.
import { atualizarLinks } from './site.js';

const $ = (id) => document.getElementById(id);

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
      atualizarLinks(); // a mensagem pronta acompanha a seção
      links.forEach((link) => link.classList.toggle('atual', link.hash === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  secoes.forEach((secao) => observador.observe(secao));
}

export function iniciarContato() {
  convidar();
  marcarSecaoAtual();
}
