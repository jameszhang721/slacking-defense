import test from 'node:test';
import assert from 'node:assert/strict';
import { findNearestEnemy, createFanBullets, createComboTracker } from '../src/combat-ricochet-engine.js';

test('findNearestEnemy locates closest living monster across all 5 lanes and respects excludeSet', () => {
  const mobs = [
    { id: 1, x: 900, y: 50, hp: 100 },
    { id: 2, x: 700, y: 315, hp: 100 },
    { id: 3, x: 650, y: 139, hp: 0 }
  ];
  const nearest = findNearestEnemy(300, 300, mobs);
  assert.equal(nearest.id, 2);

  const nextBounce = findNearestEnemy(700, 315, mobs, new Set([2]));
  assert.equal(nextBounce.id, 1);
});

test('createFanBullets scales projectile count with evoSplit and bounce count with evoBounce', () => {
  const bullets = createFanBullets({
    sx: 200, sy: 100,
    target: { x: 800, y: 100 },
    baseDmg: 40, bType: 'thunder',
    baseBounces: 3, baseCount: 1,
    evoSplit: 2, evoBounce: 1, evoBlast: 1
  });
  assert.equal(bullets.length, 5);
  assert.equal(bullets[0].bounces, 6);
  assert.equal(bullets[0].dmg, 56);
});

test('createComboTracker increments kill combo and generates clean combo callouts', () => {
  const tracker = createComboTracker();
  const res1 = tracker.registerKill(false);
  assert.equal(res1.combo, 1);
  assert.equal(res1.bannerText, '💥 KO!');
  const res2 = tracker.registerKill(false);
  assert.equal(res2.bannerText, '⚡ COMBO x2!');
  tracker.tickDecay(250);
  assert.equal(tracker.getState().combo, 0);
});
