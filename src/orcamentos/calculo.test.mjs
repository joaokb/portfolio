import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preco, documento, r50, brl } from './calculo.mjs';

const sem = (s) => s.replace(/\s/g, ' ');

test('referência da calculadora: base 4000, fatores do teste, sem custos nem imposto = R$ 1.800', () => {
  assert.equal(preco(4000, [1, 0.8, 0.6, 0.9, 1.05, 1], 0, 0).rec[0], 1800);
});

test('imposto por dentro e faixas', () => {
  const p = preco(1000, [1], 0, 6);
  assert.equal(Math.round(p.preco * 100) / 100, 1063.83);
  assert.deepEqual(p.rec, [1050, 1400]);
  assert.deepEqual(p.eco, [800, 1050]);
  assert.equal(r50(1075), 1100);
});

test('proposta atual: R$ 800 em 35 h dá R$ 22,86/h, opcional fora do total', () => {
  const itens = [
    { tipo: 'horas', qtd: 1, horas: 10 },
    { tipo: 'horas', qtd: 1, horas: 15 },
    { tipo: 'horas', qtd: 8, horas: 1 },
    { tipo: 'horas', qtd: 1, horas: 2 },
    { tipo: 'fixo', qtd: 1, valor: 150, opcional: true },
    { tipo: 'cortesia', qtd: 2 },
  ];
  const d = documento(itens, 800, 7);
  assert.equal(d.horas, 35);
  assert.equal(d.valorHora, 22.86);
  assert.equal(d.total, 800);
  assert.equal(d.avista, 744);
  assert.equal(sem(brl(d.total)), 'R$ 800');
  assert.equal(sem(brl(d.valorHora)), 'R$ 22,86');
});

test('fixo obrigatório soma ao total; sem horas não divide por zero', () => {
  assert.deepEqual(documento([{ tipo: 'fixo', valor: 200 }], 1000, 0), { horas: 0, valorHora: 0, total: 1200, avista: 1200 });
});
