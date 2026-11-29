import test from 'node:test';
import assert from 'node:assert/strict';
import { getFusionResult, createGridEngine } from '../src/grid-fusion-engine.js';

test('getFusionResult returns expected cross-species fusion types', () => {
  assert.equal(getFusionResult('coffee', 'keyboard'), 'fire_key');
  assert.equal(getFusionResult('keyboard', 'pan'), 'thunder_pan');
  assert.equal(getFusionResult('coffee', 'pan'), 'lava_coffee');
  assert.equal(getFusionResult('headphone', 'keyboard'), 'sonic_king');
  assert.equal(getFusionResult('keyboard', 'keyboard'), null);
});

test('createGridEngine supports 5x4 grid placement, cross-fusion, and same-type upgrade', () => {
  const engine = createGridEngine(5, 4);
  assert.equal(engine.getEmptySlots().length, 20);

  engine.placeUnit(0, 0, 'coffee', 1);
  engine.placeUnit(0, 1, 'keyboard', 1);

  const action = engine.interactCells(0, 0, 0, 1);
  assert.equal(action.kind, 'fusion');
  assert.equal(action.unit.type, 'fire_key');
  assert.equal(engine.grid[0][0], null);
  assert.equal(engine.grid[0][1].type, 'fire_key');

  engine.placeUnit(1, 0, 'fire_key', 1);
  const upAction = engine.interactCells(1, 0, 0, 1);
  assert.equal(upAction.kind, 'upgrade');
  assert.equal(engine.grid[0][1].lv, 2);
});
