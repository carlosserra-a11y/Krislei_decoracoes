// Favoritos: o visitante marca os cenários que amou e manda a lista pelo WhatsApp.
import { PORTFOLIO, itemPorId } from './portfolio-dados.js';
import { alternarFavorito, limparFavoritos } from './favoritos-dados.js';
import { registrarProvedor, atualizarLinks } from './site.js';
import { soltarConfete } from './confete.js';
import * as wa from './whatsapp.js';

const CHAVE = 'krislei:favoritos';
let lista = [];

const titulos = () => lista.map((id) => itemPorId(PORTFOLIO, id)?.titulo).filter(Boolean);

function carregar() {
  try {
    return limparFavoritos(JSON.parse(localStorage.getItem(CHAVE) ?? '[]'), PORTFOLIO.map((item) => item.id));
  } catch {
    return []; // armazenamento bloqueado ou conteúdo corrompido
  }
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch {
    /* sem armazenamento: os favoritos valem só nesta visita */
  }
}

/** Deixa corações, barra e painel de acordo com a lista. */
export function sincronizarFavoritos() {
  document.querySelectorAll('[data-fav]').forEach((botao) => {
    botao.setAttribute('aria-pressed', String(lista.includes(botao.dataset.fav)));
  });
  const total = lista.length;
  const barra = document.getElementById('favoritos-barra');
  if (barra) barra.hidden = total === 0;
  const texto = document.querySelector('[data-favoritos-total]');
  if (texto) texto.textContent = total === 1 ? '1 favorito' : `${total} favoritos`;
  document.querySelectorAll('[data-so-com-favoritos]').forEach((el) => { el.hidden = total === 0; });
}

function definir(nova) {
  lista = nova;
  salvar();
  sincronizarFavoritos();
  atualizarLinks();
}

function comemorar(botao) {
  const caixa = botao.getBoundingClientRect();
  soltarConfete({ x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2, n: 18 });
}

export function iniciarFavoritos() {
  lista = carregar();
  registrarProvedor('favoritos', () => wa.mensagemFavoritos(titulos()));
  document.addEventListener('click', (evento) => {
    if (evento.target.closest('[data-favoritos-limpar]')) {
      definir([]);
      return;
    }
    const botao = evento.target.closest('[data-fav]');
    if (!botao) return;
    const id = botao.dataset.fav;
    const marcando = !lista.includes(id);
    definir(alternarFavorito(lista, id));
    // dentro do visualizador o confete ficaria atrás do diálogo
    if (marcando && !botao.closest('dialog')) comemorar(botao);
  });
  sincronizarFavoritos();
}
