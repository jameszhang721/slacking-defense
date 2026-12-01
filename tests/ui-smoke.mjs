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
  'http://127.0.0.1:8088/'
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

  // 同级咖啡机：从第1行第1列拖到第2行第1列，应升级为 Lv.2
  const src = await evaluate(`(() => { const r = document.getElementById('cell-0-1').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  const dst = await evaluate(`(() => { const r = document.getElementById('cell-1-1').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: src.x, y: src.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: (src.x + dst.x) / 2, y: (src.y + dst.y) / 2, button: 'left', buttons: 1, pointerType: 'mouse' });
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dst.x, y: dst.y, button: 'left', buttons: 1, pointerType: 'mouse' });
  const dragging = await evaluate(`document.getElementById('dragGhost').style.display`);
  assert.equal(dragging, 'flex');
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: dst.x, y: dst.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(150);
  const mergeResult = await evaluate(`({src:grid[0][0], dstType:grid[1][0]?.type, dstLv:grid[1][0]?.lv, hint:document.getElementById('actionHint').innerText})`);
  assert.equal(mergeResult.src, null);
  assert.equal(mergeResult.dstType, 'coffee');
  assert.equal(mergeResult.dstLv, 2);

  // 暂停 500ms：tick、HP、怪物位置均不得变化
  const before = await evaluate(`({tick, hp:playerHp, x:monsters[0]?.x})`);
  await evaluate(`togglePause(true)`);
  await sleep(500);
  const after = await evaluate(`({tick, hp:playerHp, x:monsters[0]?.x, modal:document.getElementById('pauseModal').classList.contains('show')})`);
  assert.equal(after.modal, true);
  assert.deepEqual({ tick: after.tick, hp: after.hp, x: after.x }, before);

  await evaluate(`togglePause(false)`);
  await sleep(250);
  const resumedTick = await evaluate(`tick`);
  assert.ok(resumedTick > after.tick);

  console.log('UI smoke PASS: 50 cells, drag upgrade, drag ghost, pause freeze, resume');
} finally {
  if (ws) ws.close();
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
