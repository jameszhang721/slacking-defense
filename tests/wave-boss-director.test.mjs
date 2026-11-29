import test from 'node:test';
import assert from 'node:assert/strict';
import { createMonster, applyDamageToMonster } from '../src/wave-boss-director.js';

test('doc monster absorbs light damage with shield and switches lane below 65% HP', () => {
  const doc = createMonster('doc', 1, 900, 139);
  const r1 = applyDamageToMonster(doc, 40, false, 5);
  assert.equal(r1.shieldHit, true);
  assert.equal(doc.hp, doc.maxHp);

  applyDamageToMonster(doc, 100, true, 5);
  assert.ok(doc.shield <= 0);

  const r3 = applyDamageToMonster(doc, 140, true, 5);
  assert.equal(r3.laneSwitched, true);
  assert.notEqual(doc.row, 1);
});

test('dot monster splits into 2 mini_dot children upon death', () => {
  const dot = createMonster('dot', 2, 800, 227);
  const res = applyDamageToMonster(dot, 999, true, 5);
  assert.equal(res.killed, true);
  assert.equal(res.splitChildren.length, 2);
  assert.equal(res.splitChildren[0].kind, 'mini_dot');
});
