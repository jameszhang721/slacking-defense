export function findNearestEnemy(sx, sy, monsters, excludeSet = null) {
  let best = null;
  let bestDist = Infinity;
  for (const m of monsters) {
    if (!m || m.hp <= 0) continue;
    if (excludeSet && excludeSet.has(m.id)) continue;
    const d = Math.hypot(m.x - sx, m.y - sy);
    if (d < bestDist) {
      bestDist = d;
      best = m;
    }
  }
  return best;
}

export function createFanBullets({
  sx, sy, target, baseDmg, bType,
  baseBounces = 0, baseCount = 1,
  evoSplit = 0, evoBounce = 0, evoBlast = 0,
  color = '#10b981', heavy = false
}) {
  const baseAngle = Math.atan2(target.y - sy, target.x - sx);
  const totalCount = baseCount + evoSplit * 2;
  const spread = 0.16;
  const speed = bType === 'pan' ? 11.5 : 14.0;
  const scaledDmg = Math.round(baseDmg * (1 + evoBlast * 0.4));
  const totalBounces = baseBounces + evoBounce * 3;

  const out = [];
  for (let i = 0; i < totalCount; i++) {
    const offset = i - (totalCount - 1) / 2;
    const ang = baseAngle + offset * spread;
    out.push({
      x: sx,
      y: sy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      dmg: scaledDmg,
      type: bType,
      bounces: totalBounces,
      color,
      heavy,
      rot: 0,
      hitSet: new Set()
    });
  }
  return out;
}

const SHOUTS = [
  '💥 暴击秒杀·爽！',
  '🔥 暴爽连斩！',
  '⚡ 爽爽爽！电光清场！',
  '🚀 满屏暴走！太爽了！',
  '💎 绝杀粉碎！爽翻天！'
];

export function createComboTracker(decayFrames = 210) {
  let combo = 0;
  let timer = 0;

  function registerKill(isBoss = false) {
    combo += 1;
    timer = decayFrames;
    const bannerText = isBoss
      ? '👑 BOSS秒杀·爽翻天!'
      : (combo >= 3 ? `🔥 ${combo}连斩·爽爽爽!` : SHOUTS[combo % SHOUTS.length]);
    return { combo, bannerText };
  }

  function tickDecay(frames = 1) {
    if (timer > 0) {
      timer = Math.max(0, timer - frames);
      if (timer === 0) combo = 0;
    }
  }

  function getState() {
    return { combo, active: timer > 0 };
  }

  return { registerKill, tickDecay, getState };
}
