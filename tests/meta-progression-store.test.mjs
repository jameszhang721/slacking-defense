import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressionStore } from '../src/meta-progression-store.js';

test('bounty progress unlocks chest after target kills and grants relics or gems', () => {
  const store = createProgressionStore();
  for (let i = 0; i < 5; i++) store.recordKillForBounty();
  assert.equal(store.state.bountyReady, true);

  const res = store.claimBounty('relic');
  assert.equal(res.ok, true);
  assert.equal(store.state.relics.length, 2);
  assert.equal(store.state.bountyKills, 0);
  assert.equal(store.state.bountyTarget, 8);
});
