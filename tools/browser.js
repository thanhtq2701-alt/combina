// Điều khiển Chrome/Edge headless qua DevTools Protocol, không cần gói ngoài (WebSocket có sẵn từ Node 22).
// Phần dưới cùng của các công cụ screenshot.js, e2e.js và images.js; xem thêm site.js.
// Trình duyệt chạy với hồ sơ tạm riêng và luôn được tắt, kể cả khi công cụ gặp lỗi.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

export const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Đợi tới khi fn() trả về giá trị thật, hoặc báo lỗi.
 * @template T @param {() => T | Promise<T>} fn @param {string} what @param {number} [ms]
 * @returns {Promise<Exclude<T, false | null | undefined>>}
 */
export async function until(fn, what, ms = 8000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(40)) {
    const v = await fn();
    if (v) return /** @type {Exclude<T, false | null | undefined>} */ (v);
  }
  throw new Error(`Đợi quá lâu: ${what}`);
}

/**
 * @typedef {object} PageOptions
 * @property {number} [width]
 * @property {number} [height]
 * @property {boolean} [dark] Giả lập máy đang chọn giao diện tối.
 * @property {boolean} [still] Giả lập "giảm chuyển động": ảnh chụp không dính hiệu ứng dở dang.
 * @property {boolean} [touch] Giả lập màn hình cảm ứng.
 * @property {number} [scale] Số điểm ảnh thật trên một điểm CSS.
 */

/** @typedef {{ x: number, y: number }} Point */

/** Một thẻ trình duyệt, có kho lưu riêng nên các thẻ không ảnh hưởng nhau. */
export class Page {
  /** Lỗi console và lỗi trang từ lần goto() gần nhất. @type {string[]} */
  errors = [];

  /** @param {(method: string, params?: object, session?: string) => Promise<any>} send @param {string} session @param {string} target */
  constructor(send, session, target) {
    this.target = target;
    this.send = (/** @type {string} */ method, /** @type {object} */ params = {}) => send(method, params, session);
  }

  /** @param {any} m */
  onEvent(m) {
    if (m.method === 'Runtime.exceptionThrown') this.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') this.errors.push(m.params.args.map((/** @type {any} */ a) => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') this.errors.push(`${m.params.entry.text} ${m.params.entry.url ?? ''}`);
  }

  /** @param {PageOptions} o */
  async setup({ width = 1280, height = 860, dark = false, still = false, touch = false, scale = 1 }) {
    await Promise.all(['Runtime', 'Log', 'Page'].map((d) => this.send(`${d}.enable`)));
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: touch });
    await this.send('Emulation.setTouchEmulationEnabled', { enabled: touch });
    await this.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await this.send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' },
        { name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' },
      ],
    });
    return this;
  }

  /** Mở một địa chỉ và đợi trang dựng xong, font đã về. @param {string} url */
  async goto(url) {
    this.errors = [];
    // Qua trang trắng trước, vì đổi mỗi phần # thì trình duyệt không tải lại.
    await this.send('Page.navigate', { url: 'about:blank' });
    await this.send('Page.navigate', { url });
    await until(() => this.run(() => location.href !== 'about:blank' && document.readyState === 'complete' && Boolean(document.querySelector('#main > .page, body.plain'))), url);
    await this.run(() => document.fonts.ready.then(() => true));
  }

  /** Chạy một hàm trong trang và lấy kết quả. @template T @param {(...a: any[]) => T | Promise<T>} fn @param {...unknown} args @returns {Promise<T>} */
  async run(fn, ...args) {
    const { result, exceptionDetails: bad } = await this.send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
    if (bad) throw new Error(bad.exception?.description ?? bad.text);
    return result.value;
  }

  /**
   * Toạ độ giữa của phần tử đầu tiên khớp selector (và chữ, nếu có), sau khi cuộn tới nó và nó đã đứng yên:
   * hết ván thì trang tự cuộn mượt, bấm lúc nút còn đang trôi là bấm trượt.
   * @param {string} selector @param {string} [text] @returns {Promise<Point>}
   */
  async center(selector, text) {
    const at = await this.run(
      async (sel, txt) => {
        const find = () => [...document.querySelectorAll(sel)].find((x) => !txt || x.textContent?.trim() === txt);
        const STILL = 5;
        let old = { x: NaN, y: NaN };
        for (let frame = 0, same = 0; frame < 120 && same < STILL; frame++) {
          const el = find();
          if (!el) return null;
          const seen = el.getBoundingClientRect();
          if (seen.top < 0 || seen.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'instant' });
          const b = el.getBoundingClientRect();
          const now = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
          same = now.x === old.x && now.y === old.y ? same + 1 : 0;
          old = now;
          await new Promise((next) => requestAnimationFrame(next));
        }
        return old;
      },
      selector,
      text ?? null,
    );
    if (!at) throw new Error(`Không thấy ${selector}${text ? ` "${text}"` : ''}`);
    return at;
  }

  /** @param {'mousePressed' | 'mouseReleased' | 'mouseMoved'} type @param {Point} at */
  mouse = (type, at) => this.send('Input.dispatchMouseEvent', { type, ...at, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });

  /** Bấm chuột thật vào giữa phần tử. @param {string} selector @param {string} [text] */
  async click(selector, text) {
    const at = await this.center(selector, text);
    await this.mouse('mousePressed', at);
    await this.mouse('mouseReleased', at);
  }

  /** Kéo chuột (hoặc một ngón tay) qua các điểm. @param {Point[]} points @param {boolean} [finger] */
  async drag(points, finger = false) {
    for (const [i, at] of points.entries()) {
      if (finger) await this.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [at] });
      else await this.mouse(i ? 'mouseMoved' : 'mousePressed', at);
    }
    if (finger) await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await this.mouse('mouseReleased', points[points.length - 1]);
  }

  /** Nhấn một phím, ví dụ 'Tab', 'Enter', 'ArrowRight', '2'. @param {string} key */
  async key(key) {
    const text = key === 'Enter' ? '\r' : key.length === 1 ? key : undefined;
    const known = /** @type {Record<string, number>} */ ({ Tab: 9, Enter: 13, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Backspace: 8 });
    const windowsVirtualKeyCode = known[key] ?? key.toUpperCase().charCodeAt(0);
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', key, windowsVirtualKeyCode, text });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode });
  }

  /** Chụp ảnh: cả trang, hoặc chỉ vùng nhìn thấy, hoặc một phần tử. @param {string} [file] @param {{ full?: boolean, selector?: string }} [o] */
  async shot(file, { full = true, selector } = {}) {
    let clip;
    if (selector) {
      clip = await this.run((sel) => {
        const b = document.querySelector(sel)?.getBoundingClientRect();
        return b && { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height, scale: 1 };
      }, selector);
    } else if (full) {
      const { cssContentSize: s } = await this.send('Page.getLayoutMetrics');
      clip = { x: 0, y: 0, width: s.width, height: s.height, scale: 1 };
    }
    const { data } = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: Boolean(clip), clip });
    const png = Buffer.from(data, 'base64');
    if (file) writeFileSync(file, png);
    return png;
  }

  close = () => this.send('Target.closeTarget', { targetId: this.target });
}

/** Mở trình duyệt; nhớ gọi close(). */
export async function launch() {
  const exe = process.env.CHROME || CANDIDATES.find((p) => existsSync(p));
  if (!exe) throw new Error('Không tìm thấy Chrome/Edge. Đặt biến CHROME=<đường dẫn>.');
  const profile = mkdtempSync(join(tmpdir(), 'combina-chrome-'));
  const proc = spawn(
    exe,
    [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
      // Các thẻ chạy song song đều phải vẽ bình thường, không bị coi là chạy nền.
      '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
      '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
    ],
    { stdio: 'ignore' },
  );
  const kill = () => proc.kill();
  process.once('exit', kill);

  /** @type {WebSocket | undefined} */
  let ws;
  let id = 0;
  /** @type {Map<number, { res: (v: any) => void, rej: (e: Error) => void, timer: NodeJS.Timeout }>} */
  const waiting = new Map();
  /** @type {Map<string, Page>} */
  const pages = new Map();

  /** @param {string} method @param {object} [params] @param {string} [sessionId] @returns {Promise<any>} */
  const send = (method, params = {}, sessionId) =>
    new Promise((res, rej) => {
      const i = ++id;
      const timer = setTimeout(() => (waiting.delete(i), rej(new Error(`DevTools không trả lời: ${method}`))), 20_000);
      waiting.set(i, { res, rej, timer });
      ws?.send(JSON.stringify({ id: i, method, params, sessionId }));
    });

  async function close() {
    await Promise.race([send('Browser.close').catch(() => {}), sleep(2000)]);
    kill();
    await Promise.race([new Promise((r) => (proc.exitCode === null ? proc.once('exit', r) : r(0))), sleep(3000)]);
    process.off('exit', kill);
    // Windows giữ khoá file thêm một lúc sau khi trình duyệt tắt. Quá 5 giây vẫn khoá thì để lại trong thư mục tạm của máy.
    for (let i = 0; i < 25; i++) {
      try {
        return rmSync(profile, { recursive: true, force: true });
      } catch {
        await sleep(200);
      }
    }
  }

  try {
    const portFile = join(profile, 'DevToolsActivePort');
    await until(() => existsSync(portFile) && readFileSync(portFile, 'utf8').includes('\n'), 'DevTools mở cổng', 15_000);
    const [port, path] = readFileSync(portFile, 'utf8').trim().split('\n');
    ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
    await new Promise((res, rej) => ((/** @type {WebSocket} */ (ws).onopen = res), (/** @type {WebSocket} */ (ws).onerror = rej)));
    ws.onmessage = (ev) => {
      const m = JSON.parse(String(ev.data));
      const w = waiting.get(m.id);
      if (w) {
        clearTimeout(w.timer);
        waiting.delete(m.id);
        if (m.error) w.rej(new Error(m.error.message));
        else w.res(m.result);
      } else if (m.sessionId) pages.get(m.sessionId)?.onEvent(m);
    };
  } catch (e) {
    kill();
    throw e;
  }

  return {
    /** @param {PageOptions} [o] */
    async page(o = {}) {
      const { browserContextId } = await send('Target.createBrowserContext');
      const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const page = new Page(send, sessionId, targetId);
      pages.set(sessionId, page);
      return page.setup(o);
    },
    close,
  };
}

/**
 * Chạy một việc cho từng mục, nhiều mục cùng lúc.
 * @template T @param {T[]} items @param {number} lanes @param {(x: T, lane: number) => Promise<void>} work lane: số thứ tự của làn đang chạy
 */
export async function inParallel(items, lanes, work) {
  const queue = items.slice();
  await Promise.all(Array.from({ length: lanes }, async (_, lane) => {
    for (let x = queue.shift(); x !== undefined; x = queue.shift()) await work(x, lane);
  }));
}
