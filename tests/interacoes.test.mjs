import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passoDoGiro, raioDoAnel, indiceDaFrente, rotacaoPara, encaixar, afastamento } from '../js/giro-calculos.js';
import { alternarFavorito, limparFavoritos } from '../js/favoritos-dados.js';
import { dataUtil, mensagemFavoritos } from '../js/whatsapp.js';

const HOJE = new Date(2026, 11, 3); // 03/12/2026

test('giro: passo e raio do anel', () => {
  assert.equal(passoDoGiro(8), 45);
  assert.equal(passoDoGiro(0), 0);
  // 8 painéis de 200px: raio = 100 / tan(22,5°) ≈ 241,4
  assert.ok(Math.abs(raioDoAnel(200, 8) - 241.42) < 0.1);
  assert.equal(raioDoAnel(200, 8, 10), raioDoAnel(200, 8) + 10);
});

test('giro: índice da frente dá a volta nos dois sentidos', () => {
  assert.equal(indiceDaFrente(0, 8), 0);
  assert.equal(indiceDaFrente(-45, 8), 1);
  assert.equal(indiceDaFrente(45, 8), 7);
  assert.equal(indiceDaFrente(-360 - 90, 8), 2);
  assert.equal(indiceDaFrente(-20, 8), 0);
  assert.equal(indiceDaFrente(-25, 8), 1);
});

test('giro: vai ao índice pelo caminho mais curto', () => {
  assert.equal(rotacaoPara(0, 1, 8), -45);
  assert.equal(rotacaoPara(0, 7, 8), 45);
  assert.equal(rotacaoPara(-720, 1, 8), -765);
});

test('giro: encaixa no painel mais próximo, considerando o embalo', () => {
  assert.equal(encaixar(-20, 8), 0);
  assert.equal(encaixar(-30, 8), -45);
  assert.equal(encaixar(-20, 8, -200), -45);
});

test('giro: afastamento em graus entre o painel e a frente (0 a 180)', () => {
  assert.equal(afastamento(0, 0, 8), 0);
  assert.equal(afastamento(0, 4, 8), 180);
  assert.equal(afastamento(0, 7, 8), 45);
  assert.equal(afastamento(-405, 1, 8), 0);
});

test('favoritos: alterna sem mudar a lista original', () => {
  const antes = ['mini'];
  assert.deepEqual(alternarFavorito(antes, 'led'), ['mini', 'led']);
  assert.deepEqual(alternarFavorito(antes, 'mini'), []);
  assert.deepEqual(antes, ['mini']);
});

test('favoritos: ignora dado salvo corrompido, repetido ou desconhecido', () => {
  const validos = ['mini', 'led'];
  assert.deepEqual(limparFavoritos(null, validos), []);
  assert.deepEqual(limparFavoritos({ a: 1 }, validos), []);
  assert.deepEqual(limparFavoritos(['led', 'led', 'x', 3], validos), ['led']);
});

test('mensagemFavoritos lista os cenários escolhidos', () => {
  const texto = mensagemFavoritos(['Mini table', 'Marinho e dourado']);
  assert.match(texto, /• Mini table\n• Marinho e dourado/);
  assert.match(mensagemFavoritos([]), /aluguel de decorações/);
});

test('dataUtil só aceita data completa, existente e a partir de hoje', () => {
  assert.equal(dataUtil('2026-12-03', HOJE), '2026-12-03');
  assert.equal(dataUtil('2027-01-10', HOJE), '2027-01-10');
  assert.equal(dataUtil('2026-12-02', HOJE), '');
  assert.equal(dataUtil('0202-12-05', HOJE), ''); // ano ainda sendo digitado
  assert.equal(dataUtil('2027-02-30', HOJE), '');
  assert.equal(dataUtil('', HOJE), '');
});
