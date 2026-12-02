import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'slacking-ui-'));
const chrome = spawn(chromePath, [
  '--headless', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=9223',
  `--user-data-dir=${profile}`,
  '--window-size=1400,900',
  'file:///D:/zhangjiabao1/Desktop/slacking-defense/index.html'
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
try {
  let pages;
  for (let i = 0; i < 30; i++) {
    try {
      pages = await fetch('http://127.0.0.1:9223/json/list').then(r => r.json());
      if (pages.some(p => p.type === 'page')) break;
    } catch {}
    await sleep(100);
  }
  const page = pages.find(p => p.type === 'page');
  assert.ok(page, 'Chrome debug page not found');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let seq = 0;
  const pending = new Map();
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (!msg.id) return;
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
    else p.resolve(msg.result);
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };

  await call('Runtime.enable');
  await sleep(1200);

  const initialCells = await evaluate(`document.querySelectorAll('#chessboard .cell').length`);
  assert.equal(initialCells, 50);
  await evaluate(`startStage(1)`);
  await sleep(150);

  // 同级咖啡机：从第1行第1列拖到第3行第1列，应升级为 Lv.2
  const src = await evaluate(`(() => { const r = document.getElementById('cell-0-1').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  const dst = await evaluate(`(() => { const r = document.getElementById('cell-2-1').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: src.x, y: src.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: (src.x + dst.x) / 2, y: (src.y + dst.y) / 2, button: 'left', buttons: 1, pointerType: 'mouse' });
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dst.x, y: dst.y, button: 'left', buttons: 1, pointerType: 'mouse' });
  const dragging = await evaluate(`document.getElementById('dragGhost').style.display`);
  assert.equal(dragging, 'flex');
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: dst.x, y: dst.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(150);
  const mergeResult = await evaluate(`({src:grid[0][0], dstType:grid[2][0]?.type, dstLv:grid[2][0]?.lv, hint:document.getElementById('actionHint').innerText})`);
  assert.equal(mergeResult.src, null);
  assert.equal(mergeResult.dstType, 'coffee');
  assert.equal(mergeResult.dstLv, 2);

  // 暂停 500ms：tick、HP、怪物位置均不得变化
  await evaluate(`togglePause(true)`);
  const before = await evaluate(`({tick, hp:playerHp, x:monsters[0]?.x ?? null})`);
  await sleep(500);
  const after = await evaluate(`({tick, hp:playerHp, x:monsters[0]?.x ?? null, modal:document.getElementById('pauseModal').classList.contains('show')})`);
  assert.equal(after.modal, true);
  assert.deepEqual({ tick: after.tick, hp: after.hp, x: after.x }, before);

  await evaluate(`togglePause(false)`);
  await sleep(250);
  const resumedTick = await evaluate(`tick`);
  assert.ok(resumedTick > after.tick);

  // 快速验证 4 波状态机：清空当前波与待出怪数，最终进入通关结算
  for (let wave = 0; wave < 4; wave++) {
    await evaluate(`monsters = []; waveSpawnRemaining = 0;`);
    await sleep(120);
  }
  const clearState = await evaluate(`({cleared:stageCleared, modal:document.getElementById('clearModal').classList.contains('show'), gems, tp})`);
  assert.equal(clearState.cleared, true);
  assert.equal(clearState.modal, true);
  assert.ok(clearState.gems >= 1450);

  console.log('UI smoke PASS: 50 cells, start stage, drag upgrade, drag ghost, pause freeze, resume, four-wave stage clear');
} finally {
  if (ws) ws.close();
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
