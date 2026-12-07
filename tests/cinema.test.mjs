import test from 'node:test';
import assert from 'node:assert/strict';
import { progressoDoHero, deveCarregarVideo, inclinacao, atracao, baloesNoPonto } from '../js/cinema-calculos.js';

test('progresso do hero fica entre 0 e 1', () => {
  assert.equal(progressoDoHero(0, 800), 0);
  assert.equal(progressoDoHero(400, 800), 0.5);
  assert.equal(progressoDoHero(5000, 800), 1);
  assert.equal(progressoDoHero(-30, 800), 0);
  assert.equal(progressoDoHero(100, 0), 0);
});

test('vídeo só no computador, com mouse, sem economia e sem conexão lenta', () => {
  const bom = { largura: 1366, ponteiroFino: true, conexao: '4g' };
  assert.equal(deveCarregarVideo(bom), true);
  assert.equal(deveCarregarVideo({ ...bom, largura: 800 }), false);
  assert.equal(deveCarregarVideo({ ...bom, ponteiroFino: false }), false);
  assert.equal(deveCarregarVideo({ ...bom, reduzir: true }), false);
  assert.equal(deveCarregarVideo({ ...bom, economiaDados: true }), false);
  assert.equal(deveCarregarVideo({ ...bom, conexao: '3g' }), false);
  assert.equal(deveCarregarVideo({ ...bom, conexao: '' }), true); // navegador sem a informação
  assert.equal(deveCarregarVideo(), false);
});

test('inclinação: centro parado, bordas opostas inclinam em sentidos opostos', () => {
  const centro = inclinacao({ x: 100, y: 150, largura: 200, altura: 300 });
  assert.deepEqual([centro.rx, centro.ry], [0, 0]);
  const esquerda = inclinacao({ x: 0, y: 150, largura: 200, altura: 300, max: 6 });
  const direita = inclinacao({ x: 200, y: 150, largura: 200, altura: 300, max: 6 });
  assert.equal(esquerda.ry, -6);
  assert.equal(direita.ry, 6);
  assert.equal(inclinacao({ x: 500, y: 500, largura: 200, altura: 300 }).ly, 100); // fora da caixa é limitado
  assert.deepEqual(inclinacao({ x: 1, y: 1, largura: 0, altura: 0 }), { rx: 0, ry: 0, lx: 50, ly: 50 });
});

test('atração do botão: só dentro do raio e nunca passa do limite', () => {
  assert.deepEqual(atracao({ dx: 200, dy: 0 }), { x: 0, y: 0 });
  assert.deepEqual(atracao({ dx: 40, dy: -20, forca: 0.2 }), { x: 8, y: -4 });
  assert.equal(atracao({ dx: 90, dy: 0, forca: 1, limite: 8 }).x, 8);
});

test('balão no ponto acha a caixa certa, com folga', () => {
  const caixas = [{ left: 0, top: 0, right: 40, bottom: 40 }, { left: 100, top: 100, right: 140, bottom: 140 }];
  assert.equal(baloesNoPonto(caixas, 120, 120), 1);
  assert.equal(baloesNoPonto(caixas, 20, 20), 0);
  assert.equal(baloesNoPonto(caixas, 60, 60), -1);
  assert.equal(baloesNoPonto(caixas, 146, 120, 8), 1);
  assert.equal(baloesNoPonto([], 1, 1), -1);
});
