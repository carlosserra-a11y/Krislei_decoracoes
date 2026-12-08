// Ponto de entrada: monta o conteúdo, liga o WhatsApp e carrega o 3D só quando a pessoa chega perto.
import { CONFIG } from './config.js';
import { hidratarFotos } from './fotos.js';
import { iniciarSite } from './site.js';
import { iniciarTemas } from './temas.js';
import { montarGuirlanda, montarFaixa, montarPecasChips, montarBaloesFinais } from './conteudo.js';
import { iniciarFavoritos } from './favoritos.js';
import { iniciarPortfolio } from './portfolio.js';
import { iniciarGiro } from './giro.js';
import { iniciarContato } from './contato.js';
import { iniciarAssistente } from './assistente.js';
import { iniciarParallax } from './parallax.js';
import { iniciarCinema } from './cinema.js';
import { iniciarCena } from './cena.js';
import { iniciarInteracoes } from './interacoes.js';

const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let ultimoCenario = null;
document.addEventListener('cenario:mudou', ({ detail }) => { ultimoCenario = detail; });

const pecasAtivas = () => CONFIG.pecas.filter((p) => p.ativo && (!p.secao || CONFIG.secoes[p.secao]));

/** Uma parte com problema não pode derrubar o resto da página (principalmente o WhatsApp). */
function ligar(nome, funcao) {
  try {
    funcao();
  } catch (erro) {
    console.error(`[Krislei] "${nome}" não carregou:`, erro);
  }
}

/** A história começa recolhida para a página ficar curta; sem JavaScript ela aparece inteira. */
function iniciarHistoria() {
  const secao = document.getElementById('historia');
  const botao = document.getElementById('ler-mais');
  if (!secao || !botao) return;
  secao.classList.add('recolhida');
  botao.hidden = false;
  botao.addEventListener('click', () => {
    const recolhida = secao.classList.toggle('recolhida');
    botao.setAttribute('aria-expanded', String(!recolhida));
    botao.textContent = recolhida ? 'Ler a história completa' : 'Recolher a história';
    if (recolhida) secao.scrollIntoView({ block: 'start' });
  });
}

function iniciarPalco() {
  const palco = document.getElementById('palco');
  const canvas = document.getElementById('palco-canvas');
  const imagem = document.getElementById('palco-fallback');
  if (!palco || !canvas || !imagem) return;
  const carregar = async () => {
    let modulo = null;
    try {
      modulo = await import('./estudio3d.js');
      if (reduzir) {
        modulo.iniciarEstudioEstatico({ canvas, imagem, inicial: ultimoCenario });
        return;
      }
      const estudio = await modulo.iniciarEstudio({ canvas, palco, inicial: ultimoCenario });
      document.addEventListener('cenario:mudou', ({ detail }) => estudio.atualizar(detail));
    } catch (erro) {
      console.warn('[Krislei] Palco 3D indisponível:', erro.message);
      modulo?.iniciarEstudioEstatico({ canvas, imagem, inicial: ultimoCenario });
    }
  };
  if (!('IntersectionObserver' in window)) {
    carregar();
    return;
  }
  const observador = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    observador.disconnect();
    carregar();
  }, { rootMargin: '500px 0px' });
  observador.observe(palco);
}

ligar('fotos', hidratarFotos);
ligar('temas', iniciarTemas);
ligar('whatsapp', iniciarSite);
ligar('contato', iniciarContato);
ligar('favoritos', iniciarFavoritos);
ligar('parallax', () => {
  montarGuirlanda();
  iniciarParallax({ reduzir });
});
ligar('conteúdo', () => {
  montarFaixa(CONFIG.ocasioes, pecasAtivas());
  montarPecasChips(pecasAtivas());
  montarBaloesFinais();
});
ligar('galeria', iniciarPortfolio);
ligar('cena', () => iniciarCena({ reduzir }));
ligar('cinema', () => iniciarCinema({ reduzir }));
ligar('interações', () => iniciarInteracoes({ reduzir }));
ligar('carrossel', () => iniciarGiro({ reduzir }));
ligar('assistente', iniciarAssistente);
ligar('história', iniciarHistoria);
ligar('estúdio 3D', iniciarPalco);
