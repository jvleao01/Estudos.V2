const test = require('node:test');
const assert = require('node:assert');
const { tamanhoIcone, passoMola } = require('../frontend/assets/js/dock-utils.js');

test('ícone sob o mouse fica no pico; longe, no tamanho de repouso', () => {
  assert.strictEqual(tamanhoIcone(0, 48, 72, 150), 72);
  assert.strictEqual(tamanhoIcone(150, 48, 72, 150), 48);
  assert.strictEqual(tamanhoIcone(900, 48, 72, 150), 48);
  assert.strictEqual(tamanhoIcone(null, 48, 72, 150), 48); // mouse fora do Dock
});

test('cresce igual dos dois lados e diminui com a distância', () => {
  const t = (d) => tamanhoIcone(d, 48, 72, 150);
  assert.strictEqual(t(-60), t(60));
  assert.ok(t(0) > t(40) && t(40) > t(80) && t(80) > t(149));
  assert.ok(Math.abs(t(75) - 60) < 1e-9);
});

test('a mola chega ao alvo e para', () => {
  let e = { tamanho: 48, velocidade: 0 };
  let quadros = 0;
  while ((e.tamanho !== 72 || e.velocidade !== 0) && quadros < 300) { e = passoMola(e, 72, 1 / 60); quadros += 1; }
  assert.strictEqual(e.tamanho, 72);
  assert.ok(quadros < 120, `levou ${quadros} quadros`);
});

test('a mola não explode quando a aba volta depois de muito tempo', () => {
  const e = passoMola({ tamanho: 48, velocidade: 0 }, 72, 10);
  assert.ok(e.tamanho > 40 && e.tamanho < 90);
});
