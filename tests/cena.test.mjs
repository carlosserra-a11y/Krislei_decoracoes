import test from 'node:test';
import assert from 'node:assert/strict';
import { criarAleatorio, gerarElementos, quantidade, bandeirinhas, TIPOS } from '../js/cena-calculos.js';

test('o aleatório com semente repete e fica entre 0 e 1', () => {
  const a = criarAleatorio(42);
  const b = criarAleatorio(42);
  for (let i = 0; i < 50; i += 1) {
    const valor = a();
    assert.equal(valor, b());
    assert.ok(valor >= 0 && valor < 1);
  }
  assert.notEqual(criarAleatorio(1)(), criarAleatorio(2)());
});

test('gerarElementos é repetível e respeita as faixas do tipo', () => {
  Object.keys(TIPOS).forEach((tipo) => {
    const lista = gerarElementos({ tipo, n: 12, semente: 5, cores: 4 });
    assert.equal(lista.length, 12);
    assert.deepEqual(lista, gerarElementos({ tipo, n: 12, semente: 5, cores: 4 }));
    const { tamanho, duracao, deriva } = TIPOS[tipo];
    lista.forEach((item) => {
      assert.ok(item.s >= tamanho[0] && item.s <= tamanho[1]);
      assert.ok(item.t >= duracao[0] && item.t <= duracao[1]);
      assert.ok(item.dx >= deriva[0] && item.dx <= deriva[1]);
      assert.ok(item.x >= 0 && item.x <= 96);
      assert.ok(item.y >= 8 && item.y <= 86);
      assert.ok(item.d <= 0 && item.d >= -item.t);
      assert.ok(Number.isInteger(item.c) && item.c >= 0 && item.c < 4);
    });
  });
});

test('os enfeites ficam espalhados: nenhuma faixa vazia nem repetida', () => {
  const lista = gerarElementos({ tipo: 'balao', n: 8, semente: 9 });
  const faixas = lista.map((item) => Math.floor((item.x / 96) * 8));
  assert.equal(new Set(faixas).size, 8);
});

test('só balões grandes ganham carinha e tipo desconhecido ou n inválido não gera nada', () => {
  const baloes = gerarElementos({ tipo: 'balao', n: 30, semente: 3 });
  assert.ok(baloes.some((b) => b.rosto));
  baloes.filter((b) => b.rosto).forEach((b) => assert.ok(b.s >= 52));
  assert.ok(gerarElementos({ tipo: 'estrela', n: 10, semente: 3 }).every((e) => !e.rosto));
  assert.deepEqual(gerarElementos({ tipo: 'foguete', n: 5 }), []);
  assert.deepEqual(gerarElementos({ tipo: 'balao', n: 0 }), []);
});

test('quantidade diminui no celular e nunca zera', () => {
  assert.equal(quantidade(10, { largura: 1366 }), 10);
  assert.equal(quantidade(10, { largura: 800 }), 8);
  assert.equal(quantidade(10, { largura: 390 }), 6);
  assert.equal(quantidade(2, { largura: 320 }), 3);
});

test('bandeirinhas: pontas no alto, meio mais fundo, giros em sentidos opostos', () => {
  const lista = bandeirinhas({ quantidade: 11, flecha: 34, largura: 1200 });
  assert.equal(lista.length, 11);
  assert.ok(lista[5].y > lista[0].y && lista[5].y > lista[10].y);
  assert.ok(lista[5].y <= 34);
  assert.ok(lista[0].r > 0 && lista[10].r < 0);
  assert.equal(lista[5].r, 0);
  assert.ok(lista[0].x > 0 && lista[10].x < 100);
});
