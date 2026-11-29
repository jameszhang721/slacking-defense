const RELIC_POOL = ['🥇', '🧋', '🖨️', '🧧'];

export function createProgressionStore() {
  const state = {
    gems: 1200,
    talentPoints: 2,
    bountyKills: 0,
    bountyTarget: 5,
    bountyReady: false,
    relics: ['🥇'],
    deskLevels: [2, 3, 2, 2]
  };

  function recordKillForBounty() {
    state.bountyKills += 1;
    if (state.bountyKills >= state.bountyTarget) {
      state.bountyReady = true;
    }
    return state.bountyReady;
  }

  function claimBounty(choice) {
    if (!state.bountyReady) return { ok: false };
    state.bountyKills = 0;
    state.bountyTarget += 3;
    state.bountyReady = false;

    if (choice === 'relic' && state.relics.length < RELIC_POOL.length) {
      state.relics.push(RELIC_POOL[state.relics.length]);
    } else if (choice === 'gems') {
      state.gems += 300;
      state.talentPoints += 1;
    }
    return { ok: true, state };
  }

  function upgradeDeskItem(index) {
    if (state.gems < 200) return false;
    state.gems -= 200;
    state.deskLevels[index] += 1;
    return true;
  }

  return { state, recordKillForBounty, claimBounty, upgradeDeskItem };
}
