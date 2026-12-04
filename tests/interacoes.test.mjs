import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passoDoGiro, raioDoAnel, indiceDaFrente, rotacaoPara, encaixar, afastamento } from '../js/giro-calculos.js';
import { alternarFavorito, limparFavoritos } from '../js/favoritos-dados.js';
import { projetar, desprojetar, brilho } from '../js/pista-calculos.js';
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

test('pista: projetar e desprojetar são inversos', () => {
  const area = { largura: 800, altura: 400 };
  [[0.5, 0.5], [0.1, 0.9], [0.8, 0.2]].forEach(([u, v]) => {
    const p = projetar(u, v, area);
    const volta = desprojetar(p.x, p.y, area);
    assert.ok(Math.abs(volta.u - u) < 1e-6 && Math.abs(volta.v - v) < 1e-6);
  });
  assert.ok(projetar(0.5, 1, area).escala > projetar(0.5, 0, area).escala);
});

test('pista: o brilho cai com a distância e zera fora do raio', () => {
  assert.equal(brilho(0, 0.2), 1);
  assert.ok(brilho(0.1, 0.2) < 1 && brilho(0.1, 0.2) > 0);
  assert.equal(brilho(0.3, 0.2), 0);
});
