const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ICONES_MATERIA, GRUPOS_ICONES, idIcone } = require('../frontend/assets/js/icones-materias.js');

test('24 ícones, cada um em um grupo só', () => {
  const ids = GRUPOS_ICONES.flatMap((g) => g.icones);
  assert.strictEqual(ids.length, 24);
  assert.strictEqual(new Set(ids).size, 24);
  assert.deepStrictEqual([...ids].sort(), Object.keys(ICONES_MATERIA).sort());
  for (const id of ids) assert.ok(ICONES_MATERIA[id].nome && ICONES_MATERIA[id].svg, id);
});

test('mesma lista da API (backend/rotas/materias.py)', () => {
  const py = fs.readFileSync(path.join(__dirname, '../backend/rotas/materias.py'), 'utf8');
  const naApi = [...py.match(/ICONES = \(([\s\S]*?)\n\)/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
  assert.deepStrictEqual(naApi.sort(), Object.keys(ICONES_MATERIA).sort());
});

test('ícone desconhecido ou ausente vira o livro', () => {
  assert.strictEqual(idIcone('chip'), 'chip');
  for (const v of [undefined, null, '', 'nada', 'constructor', 'toString']) assert.strictEqual(idIcone(v), 'livro');
});
