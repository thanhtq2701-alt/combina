// Chụp màn hình và bắt lỗi console bằng Chrome/Edge headless qua DevTools Protocol
// (không cần gói ngoài, dùng WebSocket có sẵn của Node >= 22). Ảnh lưu vào var/shots/ (bị gitignore).
//
// Dùng: npm start (cổng 8080), rồi ở cửa sổ khác: npm run shot [baseUrl] [lọc tên cảnh]
// Thoát với mã 1 nếu có lỗi console hoặc lỗi trang.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.argv[2] || 'http://localhost:8080/';
const ONLY = process.argv[3];
const OUT = resolve(fileURLToPath(new URL('..', import.meta.url)), 'var', 'shots');
// SHOT_PART=1/3 chỉ chụp phần 1 trong 3 phần, để chạy ba phần cùng lúc.
const [PART, PARTS] = (process.env.SHOT_PART || '1/1').split('/').map(Number);
const PORT = 9333 + PART;
mkdirSync(OUT, { recursive: true });

const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const browser = process.env.CHROME || CANDIDATES.find((p) => existsSync(p));
if (!browser) {
  console.error('Không tìm thấy Chrome/Edge. Đặt biến CHROME=<đường dẫn>.');
  process.exit(1);
}

// Bấm hết các nút "Bốc 1" cho tới hết ván (người chơi luôn bốc 1).
const PLAY_ONES = `(async()=>{for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,520));const b=[...document.querySelectorAll('.take-btn')].find(x=>/^(Bốc|Take) 1$/.test(x.textContent)&&!x.disabled);if(!b)break;b.click();}})()`;
const CLICK = (sel) => `document.querySelector(${JSON.stringify(sel)})?.click()`;

/** [tên, hash, ms chờ, JS chạy trước khi chờ, rộng] */
const SHOTS = [
  ['home', '#/', 800],
  ['home-mobile', '#/', 800, '', 390],
  ['mot-dong', '#/bai/mot-dong', 800],
  ['mot-dong-ket-thuc', '#/bai/mot-dong', 16000, PLAY_ONES],
  ['nim', '#/bai/nim', 800],
  ['chomp', '#/bai/chomp', 800],
  ['ninh-binh', '#/bai/hsg9-ninh-binh-2025-b5', 800, `[...document.querySelectorAll('.btn')].find(b=>b.textContent==='Gợi ý').click()`],
  ['ninh-binh-ket-thuc', '#/bai/hsg9-ninh-binh-2025-b5', 9000, `(async()=>{for(let i=0;i<30;i++){const b=document.querySelector('.board .take-btn:not(:disabled)');if(b)b.click();await new Promise(r=>setTimeout(r,250));}})()`],
  ['hue', '#/bai/hsg9-hue-2026-c6', 800, `[...document.querySelectorAll('.btn')].find(b=>b.textContent==='Máy giải').click()`],
  ['hue-khong-duoc', '#/bai/hsg9-hue-2026-c6', 800, `document.querySelectorAll('.play .seg button')[1].click();[...document.querySelectorAll('.btn')].find(b=>b.textContent==='Máy giải').click()`],
  ['lai-chau', '#/bai/hsg9-lai-chau-2025-c5b', 800, `for(let i=0;i<4;i++)document.querySelectorAll('.coin')[i].dispatchEvent(new MouseEvent('click'));document.querySelector('.play .btn').click();[...document.querySelectorAll('.btn')].find(b=>b.textContent==='Máy giải').click()`],
  ['tuyen-quang', '#/bai/hsg9-tuyen-quang-2026-c5', 800, `[...document.querySelectorAll('.btn')].filter(b=>/^(Hiện tổng|Máy xét)/.test(b.textContent)).forEach(b=>b.click())`],
  ['tuyen-quang-ket-thuc', '#/bai/hsg9-tuyen-quang-2026-c5', 800, `[...document.querySelectorAll('.btn')].find(b=>b.textContent==='Hiện tổng cả bảng').click();for(let i=0;i<40;i++)document.querySelector('.sum-btn:not(:disabled)')?.click()`],
  ['tuyen-quang-8x8-mobile', '#/bai/hsg9-tuyen-quang-2026-c5', 800, `(()=>{const s=document.querySelector('.play select');s.value='8';s.dispatchEvent(new Event('change'))})()`, 390],
  ['thai-nguyen-2026', '#/bai/hsg9-thai-nguyen-2026-b6', 800, `(()=>{const t=i=>document.querySelectorAll('.play .num-tile')[i].click();const b=x=>[...document.querySelectorAll('.btn')].find(e=>e.textContent===x).click();t(2);t(3);b('Hiện 1 + 1/x');b('Máy xét hết');t(0)})()`],
  ['thai-nguyen-2026-xong-mobile', '#/bai/hsg9-thai-nguyen-2026-b6', 800, `(()=>{const t=i=>document.querySelectorAll('.play .num-tile')[i].click();const go=o=>{for(const [a,b] of o){t(a);t(b);}};go([[0,1],[0,1],[0,1],[0,1]]);[...document.querySelectorAll('.btn')].find(e=>e.textContent==='Chơi lại').click();go([[3,4],[0,3],[0,1],[0,1]])})()`, 390],
  ['ba-bai-moi-mobile', '#/bai/hsg9-hue-2026-c6', 800, '', 390],
  ['thai-nguyen', '#/bai/ts10-thai-nguyen-2012-c3b', 800],
  ['hai-phong', '#/bai/ts10-hai-phong-2017', 800],
  ['thanh-hoa', '#/bai/hsg9-thanh-hoa-2025-c10', 800],
  ['thanh-hoa-ngau-nhien', '#/bai/hsg9-thanh-hoa-2025-c10', 800, `[...document.querySelectorAll('button')].find(b=>b.textContent==='Tô ngẫu nhiên'||b.textContent==='Random colouring').click()`],
  ['can-tho', '#/bai/hsg9-can-tho-2026-c7', 800],
  ['can-tho-vet-can', '#/bai/hsg9-can-tho-2026-c7', 800, `[...document.querySelectorAll('button')].find(b=>b.textContent==='Máy vét cạn').click()`],
  ['loi-giai', '#/bai/hsg9-can-tho-2026-c7', 800, CLICK('details.solution summary')],
  ['mot-dong-mobile', '#/bai/mot-dong', 800, '', 390],
  ['thanh-hoa-mobile', '#/bai/hsg9-thanh-hoa-2025-c10', 800, '', 390],
  ['chomp-hai-nguoi', '#/bai/chomp', 1500, `[...document.querySelectorAll('.seg button')].find(b=>b.textContent==='Hai người').click();setTimeout(()=>{const c=()=>document.querySelector('.chomp .cell.hit');for(let i=0;i<20&&c();i++){const cs=[...document.querySelectorAll('.chomp .cell.hit')];cs[cs.length-1].dispatchEvent(new MouseEvent('click',{bubbles:true}));}},300)`],
  ['khong-tim-thay', '#/bai/khong-co-bai-nay', 800],
  // Tiếng Anh: soát câu sót và chữ tràn khung
  ['en-home', '?lang=en#/', 800],
  ['en-home-mobile', '?lang=en#/', 800, '', 390],
  ['en-mot-dong-ket-thuc', '?lang=en#/bai/mot-dong', 16000, PLAY_ONES],
  ['en-thanh-hoa', '?lang=en#/bai/hsg9-thanh-hoa-2025-c10', 800, `[...document.querySelectorAll('button')].find(b=>b.textContent==='Random colouring').click();document.querySelector('details.solution summary').click()`],
  ['en-can-tho', '?lang=en#/bai/hsg9-can-tho-2026-c7', 800],
  ['en-chomp', '?lang=en#/bai/chomp', 800],
  ['en-ninh-binh', '?lang=en#/bai/hsg9-ninh-binh-2025-b5', 800],
  ['en-hue', '?lang=en#/bai/hsg9-hue-2026-c6', 800, `document.querySelectorAll('.play .btn')[2].click()`],
  ['en-tuyen-quang', '?lang=en#/bai/hsg9-tuyen-quang-2026-c5', 800, `document.querySelectorAll('.play .btn')[3].click();document.querySelector('.solution summary').click()`],
  ['en-thai-nguyen-2026', '?lang=en#/bai/hsg9-thai-nguyen-2026-b6', 800, `document.querySelectorAll('.play .btn')[2].click();document.querySelectorAll('.play .btn')[3].click();document.querySelector('.solution summary').click()`],
  ['en-lai-chau', '?lang=en#/bai/hsg9-lai-chau-2025-c5b', 800, `document.querySelectorAll('.play .btn')[2].click()`],
  ['en-nim', '?lang=en#/bai/nim', 800],
];

const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const proc = spawn(
    /** @type {string} */ (browser),
    ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, '--window-size=1100,800', `--user-data-dir=${join(OUT, `.profile-${PART}`)}`, 'about:blank'],
    { stdio: 'ignore' },
  );
  /** @type {any} */
  let info;
  for (let i = 0; i < 50 && !info; i++) {
    try {
      info = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
    } catch {
      await sleep(200);
    }
  }
  if (!info) {
    proc.kill();
    throw new Error('Không kết nối được DevTools');
  }
  const ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  /** @type {Map<number, (m: any) => void>} */
  const pending = new Map();
  /** @type {string[]} */
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(String(ev.data));
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)?.(m);
      pending.delete(m.id);
    }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((/** @type {any} */ a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(`${m.params.entry.text} ${m.params.entry.url ?? ''}`);
  };
  /** @param {string} method @param {object} [params] @param {string} [sessionId] @returns {Promise<any>} */
  const send = (method, params = {}, sessionId) =>
    new Promise((res, rej) => {
      const i = ++id;
      const t = setTimeout(() => (pending.delete(i), rej(new Error(`DevTools không trả lời: ${method}`))), 20000);
      pending.set(i, (m) => (clearTimeout(t), res(m)));
      ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    });

  const { result } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: att } = await send('Target.attachToTarget', { targetId: result.targetId, flatten: true });
  const sid = att.sessionId;
  await send('Runtime.enable', {}, sid);
  await send('Log.enable', {}, sid);
  await send('Page.enable', {}, sid);

  let failed = false;
  for (const [i, [name, hash, wait, js, width]] of SHOTS.entries()) {
    if (i % PARTS !== PART - 1 || (ONLY && !String(name).includes(ONLY))) continue;
    errors.length = 0;
    const w = Number(width) || 1100;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 800, deviceScaleFactor: 1, mobile: w < 500 }, sid);
    await send('Page.navigate', { url: 'about:blank' }, sid);
    // Cảnh không ghi ngôn ngữ thì chạy tiếng Việt (lựa chọn được nhớ giữa các cảnh).
    const path = String(hash).startsWith('?') ? String(hash) : `?lang=vi${hash}`;
    await send('Page.navigate', { url: BASE + path }, sid);
    await sleep(700);
    if (js) await send('Runtime.evaluate', { expression: String(js), awaitPromise: false }, sid);
    await sleep(Number(wait));
    const { result: shot } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }, sid);
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(shot.data, 'base64'));
    const ok = errors.length === 0;
    failed ||= !ok;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + errors.join(' | ')}`);
  }
  ws.close();
  proc.kill();
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
