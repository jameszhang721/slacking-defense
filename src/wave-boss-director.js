let globalMobId = 100;

export const MONSTER_ARCHETYPES = {
  dot:  { kind: 'dot',  icon: '💬', title: '分裂红点怪', bg: '#991b1b', border: '#fca5a5', hp: 185, speed: 0.65, shield: 0 },
  doc:  { kind: 'doc',  icon: '📑', title: '护盾改道怪', bg: '#1e3a8a', border: '#93c5fd', hp: 330, speed: 0.52, shield: 120 },
  bug:  { kind: 'bug',  icon: '🐞', title: '闪现Bug怪',  bg: '#065f46', border: '#6ee7b7', hp: 230, speed: 0.62, shield: 0 },
  boss: { kind: 'boss', icon: '👹', title: '催命甲方BOSS', bg: '#4c1d95', border: '#fde047', hp: 740, speed: 0.38, shield: 0, isBoss: true }
};

export function createMonster(kind, row, x, y) {
  const arch = MONSTER_ARCHETYPES[kind] || MONSTER_ARCHETYPES.dot;
  return {
    id: ++globalMobId,
    row,
    x,
    y,
    hp: arch.hp,
    maxHp: arch.hp,
    kind: arch.kind,
    icon: arch.icon,
    title: arch.title,
    bg: arch.bg,
    border: arch.border,
    isBoss: !!arch.isBoss,
    shield: arch.shield || 0,
    switched: false,
    blinkCd: 80,
    atkCd: 30,
    speed: arch.speed,
    hitFlash: 0,
    squash: 0,
    phase: (globalMobId % 7) * 0.4
  };
}

export function applyDamageToMonster(m, dmg, isHeavy, rowCount = 5) {
  if (m.kind === 'doc' && m.shield > 0) {
    const shieldDmg = isHeavy ? dmg * 1.6 : dmg * 0.5;
    m.shield -= shieldDmg;
    m.hitFlash = 4;
    return { killed: false, shieldHit: true, shieldBroken: m.shield <= 0, laneSwitched: false, splitChildren: [] };
  }

  m.hp -= dmg;
  m.hitFlash = 5;
  m.squash = 0.85;
  m.x = Math.min(1100, m.x + (isHeavy ? 9 : 2));

  let laneSwitched = false;
  if (m.kind === 'doc' && !m.switched && m.hp > 0 && m.hp < m.maxHp * 0.65) {
    m.switched = true;
    m.row = (m.row + 1) % rowCount;
    laneSwitched = true;
  }

  if (m.hp <= 0) {
    const splitChildren = [];
    if (m.kind === 'dot') {
      for (const delta of [-1, 1]) {
        const nr = Math.max(0, Math.min(rowCount - 1, m.row + delta));
        splitChildren.push({
          id: ++globalMobId,
          row: nr,
          x: m.x + delta * 16,
          y: m.y,
          hp: 70,
          maxHp: 70,
          kind: 'mini_dot',
          icon: '❗',
          title: '分裂小怪',
          bg: '#b91c1c',
          border: '#fecaca',
          speed: 0.85,
          atkCd: 30,
          hitFlash: 0,
          squash: 0.7,
          phase: 0.5
        });
      }
    }
    return { killed: true, shieldHit: false, laneSwitched, splitChildren };
  }

  return { killed: false, shieldHit: false, laneSwitched, splitChildren: [] };
}
