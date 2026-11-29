export const UNIT_META = {
  coffee: {
    icon: '☕', name: '冰美式咖啡机', isFusion: false, baseHp: 160, dmg: 0, coinPerTick: 15,
    role: '【基础件】自动产币 + 融合材料',
    stats: lv => `💰 每 2 秒产出 <b>+${lv * 15} 摸鱼币</b>`,
    synergy: '🧬 可与【⌨️键盘】【🍳平底锅】【🎧耳机】跨物种融合！',
    quote: '“打工人血液里流淌的不是血，是冰美式。”'
  },
  keyboard: {
    icon: '⌨️', name: '青轴机械键盘', isFusion: false, baseHp: 160, dmg: 22, coinPerTick: 0,
    role: '【基础件】360° 全场速射 + 融合材料',
    stats: lv => `⚔️ 伤害：<b>${lv * 22}</b> &nbsp;|&nbsp; 🎯 全场自动索敌`,
    synergy: '🧬 拖到【☕咖啡】上 = 🔥喷火键神；拖到【🍳锅】上 = ⚡闪电弹射锅！',
    quote: '“只要我敲键盘够快，老板就以为我在写代码。”'
  },
  pan: {
    icon: '🍳', name: '不粘甩锅炮', isFusion: false, baseHp: 180, dmg: 45, coinPerTick: 0,
    role: '【基础件】高伤破盾 + 融合材料',
    stats: lv => `💥 伤害：<b>${lv * 45}</b> &nbsp;|&nbsp; 🎯 专破需求怪护盾`,
    synergy: '🧬 拖到【⌨️键盘】上 = ⚡闪电弹射锅；拖到【☕咖啡】上 = 🌋滚烫美式炮！',
    quote: '“这锅我不背，直接甩回给甲方！”'
  },
  headphone: {
    icon: '🎧', name: '降噪耳机塔', isFusion: false, baseHp: 160, dmg: 28, coinPerTick: 0,
    role: '【基础件】音波减速 + 万能融合剂',
    stats: lv => `🌊 伤害：<b>${lv * 28}</b> &nbsp;|&nbsp; 🛡️ 拦截敌方红弹`,
    synergy: '🧬 与任意其他装备融合 = 【🎵 魔音散射电音王】！',
    quote: '“戴上耳机，老板喊我去开会我装没听见。”'
  },
  fire_key: {
    icon: '🔥', name: '喷火加特林键神', isFusion: true, baseHp: 240, dmg: 38, coinPerTick: 20,
    role: '🌟【融合神器：☕咖啡 + ⌨️键盘】',
    stats: lv => `🔥 狂射火焰键帽（伤害 <b>${lv * 38}</b>）+ 每 2 秒产币 <b>+${lv * 20}🪙</b>！`,
    synergy: '✨ 既能高频输出火球，又能双倍产钱！',
    quote: '“喝最猛的美式，敲最冒火的键盘！”'
  },
  thunder_pan: {
    icon: '⚡', name: '闪电乒乓甩锅王', isFusion: true, baseHp: 240, dmg: 52, coinPerTick: 0,
    role: '🌟【融合神器：⌨️键盘 + 🍳平底锅】',
    stats: lv => `⚡ 电光飞盘伤害 <b>${lv * 52}</b>，命中后<b>自动折线弹射 3 次</b>！`,
    synergy: '✨ 一锅甩出去，五路小怪连环遭雷劈！',
    quote: '“一口锅在办公室里弹来弹去，最后砸在了老板头上。”'
  },
  lava_coffee: {
    icon: '🌋', name: '沸腾美式重炮', isFusion: true, baseHp: 260, dmg: 65, coinPerTick: 0,
    role: '🌟【融合神器：☕咖啡 + 🍳平底锅】',
    stats: lv => `🌋 轰出沸腾咖啡弹（范围爆炸伤害 <b>${lv * 65}</b> + 破盾击退）！`,
    synergy: '✨ 每一炮都是一场滚烫的下午茶风暴！',
    quote: '“100度的热美式，专治各种临时改需求。”'
  },
  sonic_king: {
    icon: '🎵', name: '魔音散射电音王', isFusion: true, baseHp: 240, dmg: 34, coinPerTick: 0,
    role: '🌟【融合神器：🎧耳机 + 任意装备】',
    stats: lv => `🎵 每次扇形齐射 <b>3 发穿透电音激光</b>（单发伤害 <b>${lv * 34}</b>）！`,
    synergy: '✨ 自带 3 向散射弹幕，克制闪现 Bug 怪！',
    quote: '“BGM 一响，没人能拦住我准点下班。”'
  }
};

export function getFusionResult(typeA, typeB) {
  if (!typeA || !typeB || typeA === typeB) return null;
  if (UNIT_META[typeA]?.isFusion || UNIT_META[typeB]?.isFusion) return null;
  const pair = [typeA, typeB].sort().join('+');
  if (pair === 'coffee+keyboard') return 'fire_key';
  if (pair === 'keyboard+pan') return 'thunder_pan';
  if (pair === 'coffee+pan') return 'lava_coffee';
  if (typeA === 'headphone' || typeB === 'headphone') return 'sonic_king';
  return null;
}

export function createGridEngine(rows = 5, cols = 4) {
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));

  function getEmptySlots() {
    const slots = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!grid[r][c]) slots.push({ r, c });
      }
    }
    return slots;
  }

  function placeUnit(r, c, type, lv = 1) {
    const meta = UNIT_META[type];
    const maxHp = meta.baseHp * lv;
    const unit = { type, lv, cd: 0, hp: maxHp, maxHp, busyType: null, busyTimer: 0, revengeTimer: 0 };
    grid[r][c] = unit;
    return unit;
  }

  function interactCells(r1, c1, r2, c2) {
    if (r1 === r2 && c1 === c2) return { kind: 'noop' };
    const src = grid[r1][c1];
    const dst = grid[r2][c2];
    if (!src) return { kind: 'noop' };
    if (!dst) {
      grid[r2][c2] = src;
      grid[r1][c1] = null;
      return { kind: 'move', unit: src };
    }
    const fusedType = getFusionResult(src.type, dst.type);
    if (fusedType) {
      const newLv = Math.max(src.lv, dst.lv);
      const unit = placeUnit(r2, c2, fusedType, newLv);
      grid[r1][c1] = null;
      return { kind: 'fusion', unit };
    }
    if (src.type === dst.type && src.lv === dst.lv) {
      dst.lv += 1;
      dst.maxHp = UNIT_META[dst.type].baseHp * dst.lv;
      dst.hp = dst.maxHp;
      grid[r1][c1] = null;
      return { kind: 'upgrade', unit: dst };
    }
    grid[r2][c2] = src;
    grid[r1][c1] = dst;
    return { kind: 'swap', unit: src };
  }

  function damageUnit(r, c, amount) {
    const u = grid[r][c];
    if (!u) return { destroyed: false };
    u.hp -= amount;
    if (u.hp <= 0) {
      grid[r][c] = null;
      return { destroyed: true };
    }
    return { destroyed: false, remainingHp: u.hp };
  }

  function sellUnit(r, c) {
    const u = grid[r][c];
    if (!u) return 0;
    grid[r][c] = null;
    return u.lv * 40;
  }

  return { grid, getEmptySlots, placeUnit, interactCells, damageUnit, sellUnit };
}
