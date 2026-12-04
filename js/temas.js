// Temas: guarda o clima escolhido (assistente e link compartilhado) e pinta a "iluminação" do topo.
// As cores base da página são fixas: o tema só muda o palco do carrossel e o cenário 3D.
import { TEMAS, TEMA_PADRAO, temaPorId } from './dados.js';

const CHAVE = 'krislei:tema';
const existe = (id) => TEMAS.some((t) => t.id === id);
let atual = temaPorId(TEMA_PADRAO);

export const temaAtual = () => atual;

function lerSalvo() {
  const daUrl = new URLSearchParams(location.search).get('tema');
  if (existe(daUrl)) return daUrl;
  try {
    const salvo = localStorage.getItem(CHAVE);
    return existe(salvo) ? salvo : TEMA_PADRAO;
  } catch {
    return TEMA_PADRAO; // navegação privada ou armazenamento bloqueado
  }
}

export function aplicarTema(id) {
  atual = temaPorId(id);
  try {
    localStorage.setItem(CHAVE, atual.id);
  } catch {
    /* sem armazenamento: a escolha vale só nesta visita */
  }
}

export function pintarPalco(id) {
  const tema = temaPorId(id);
  const raiz = document.documentElement;
  raiz.style.setProperty('--palco', tema.palco);
  raiz.style.setProperty('--luz', tema.luz);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema.palco);
}

export function iniciarTemas() {
  atual = temaPorId(lerSalvo());
}
