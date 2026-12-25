// Tạo lại mọi ảnh của dự án từ chính trang web, để ảnh không bao giờ cũ hơn giao diện:
//   web/preview.png           ảnh hiện ra khi chia sẻ link
//   web/apple-touch-icon.png  biểu tượng khi thêm trang vào màn hình điện thoại
//   docs/images/              ảnh và đoạn chơi thử trong README
//
// Dùng: npm run images [-- lọc-tên-ảnh]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allCells, has, hunt, miss, seaOf, size } from '../web/js/puzzles/submarine.js';
import { animate } from './apng.js';
import { sleep, until } from './browser.js';
import { withSite } from './site.js';

/** @typedef {import('./site.js').Visitor} Visitor */
/** @typedef {(v: import('./site.js').Visit) => Promise<Visitor>} Open */

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ONLY = process.argv[2] ?? '';

/** @param {string} file @param {Buffer} png */
function save(file, png) {
  writeFileSync(join(ROOT, file), png);
  console.log(`✓ ${file} (${Math.round(png.length / 1024)} KB)`);
}

/**
 * Dựng một tấm hình riêng bằng CSS và các hình vẽ của trang.
 * CSP của trang chặn thẻ style, nên riêng thẻ trình duyệt vẽ hình này được tắt CSP.
 * @param {Visitor} v @param {string} css @param {() => Promise<void>} build
 */
async function poster(v, css, build) {
  await v.page.send('Page.setBypassCSP', { enabled: true });
  await v.page.goto(v.url);
  await v.page.run((text) => {
    const style = document.createElement('style');
    style.textContent = text;
    document.head.append(style);
  }, css);
  await v.page.run(build);
  await v.page.run(() => document.fonts.ready.then(() => true));
  await sleep(150);
}

/* ── Ảnh chia sẻ và biểu tượng ────────────────────────────── */

/** @param {Open} open */
async function shareCard(open) {
  const v = await open({ width: 1200, height: 630, still: true });
  await poster(
    v,
    `body { background-position: 72px 30px; overflow: hidden; }
     body::before { display: none; }
     .card-page { position: relative; height: 630px; display: grid; grid-template-columns: 610px 1fr; gap: 40px; align-items: center; padding: 0 60px 0 112px; }
     .card-page::before { content: ''; position: absolute; left: 72px; top: 0; bottom: 0; width: 3px; background: var(--margin); }
     .words { display: grid; gap: 22px; }
     .name { display: flex; align-items: center; gap: 16px; font: 700 46px/1 var(--display); }
     .name .logo { width: 60px; height: 60px; }
     .words h1 { font-size: 104px; line-height: 1.02; }
     .words h2 { font-size: 46px; color: var(--accent); }
     .words p { font-size: 22px; line-height: 1.55; color: var(--muted); }
     .paper { display: grid; justify-items: center; padding: 30px 22px; transform: rotate(1.6deg); }
     .paper svg { max-width: 100%; height: auto; }`,
    async () => {
      const base = document.baseURI.split('?')[0];
      const { h } = await import(`${base}js/lib/dom.js`);
      const { stonesSvg, triangle } = await import(`${base}js/ui/boards.js`);
      const { penCircle } = await import(`${base}js/ui/redPen.js`);
      const stones = stonesSvg(15, 15, triangle);
      const top = stones.querySelectorAll('.stone')[14]?.querySelector('circle');
      stones.append(penCircle(Number(top?.getAttribute('cx')), Number(top?.getAttribute('cy')), 25, 24));
      stones.setAttribute('viewBox', '-10 -10 220 208');
      stones.setAttribute('width', '400');
      stones.setAttribute('height', '372');
      document.body.replaceChildren(
        h(
          'div',
          { class: 'card-page' },
          h(
            'div',
            { class: 'words' },
            h('div', { class: 'name' }, h('span', { class: 'logo' }), 'Combina'),
            h('h1', {}, 'Toán tổ hợp, chơi được'),
            h('h2', {}, 'Combinatorics you can play'),
            h('p', {}, 'Bài cuối đề thi Toán. Máy khoanh đỏ nước sai đầu tiên.', h('br'), 'Playable problems from Vietnamese maths exams.'),
          ),
          h('div', { class: 'paper sheet' }, stones),
        ),
      );
    },
  );
  save('web/preview.png', await v.page.shot(undefined, { full: false }));
}

/** @param {Open} open */
async function touchIcon(open) {
  const v = await open({ width: 180, height: 180, still: true });
  // iOS tự bo góc, nên nền phủ kín cả ô và không vẽ viền.
  const svg = readFileSync(join(ROOT, 'web/favicon.svg'), 'utf8').replace(/<rect[^>]*\/>/, '<rect width="48" height="48" fill="#fcfdff"/>');
  await v.page.run((src) => {
    const img = new Image(180, 180);
    img.src = src;
    document.body.replaceChildren(img);
    return img.decode();
  }, `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
  save('web/apple-touch-icon.png', await v.page.shot(undefined, { full: false }));
}

/* ── Đoạn chơi thử trong README ───────────────────────────── */

/** Một ván trên trang chủ: đi sai ở nước thứ ba, thua, rồi máy khoanh đỏ đúng nước đó. @param {Open} open @param {boolean} dark */
async function playThrough(open, dark) {
  const v = await open({ width: 600, height: 640, lang: 'en', dark, scale: 1.5 });
  /** @type {{ png: Buffer, ms: number }[]} */
  const film = [];
  /** Giữ hình đang thấy trong ms. @param {number} ms */
  const hold = async (ms) => void film.push({ png: await v.page.shot(undefined, { full: false }), ms });
  /** Quay những gì xảy ra trong ms, nhiều nhất 15 hình một giây để file không phình to trên máy nhanh. @param {number} ms */
  const roll = async (ms) => {
    const end = Date.now() + ms;
    for (let at = Date.now(); at < end; ) {
      const png = await v.page.shot(undefined, { full: false });
      await sleep(Math.max(0, 66 - (Date.now() - at)));
      const now = Date.now();
      film.push({ png, ms: now - at });
      at = now;
    }
  };

  // Máy ở thế thua thì chọn ngẫu nhiên giữa các nước khó đáp như nhau; cố định lại để lần nào cũng ra cùng một ván.
  await v.page.run(() => {
    Math.random = () => 0;
    document.querySelector('.trial')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    window.scrollBy(0, -20);
  });
  await sleep(500);
  await hold(1300);
  for (const take of [3, 1, 3, 2]) {
    if (await v.page.run(() => Boolean(document.querySelector('.verdict')))) break;
    const at = await v.page.center('.take-btn', `Take ${take}`);
    await v.page.mouse('mouseMoved', at);
    await sleep(120);
    await hold(650);
    await v.page.mouse('mousePressed', at);
    await v.page.mouse('mouseReleased', at);
    await roll(1250);
    await hold(300);
  }
  await until(() => v.page.run(() => Boolean(document.querySelector('.verdict'))), 'ván kết thúc');
  await roll(1500); // trang tự cuộn tới kết luận, rồi bút đỏ khoanh nước sai
  await hold(4200);
  const look = dark ? 'dark' : 'light';
  save(`docs/images/play-${look}.png`, animate(film));
  // Cho người đọc đã chọn giảm chuyển động: chỉ hình cuối, khi nước sai đã được khoanh.
  save(`docs/images/play-${look}-still.png`, film[film.length - 1].png);
}

/* ── Ảnh tĩnh trong README ────────────────────────────────── */

/**
 * Chụp một đoạn của thẻ, từ phần tử này tới phần tử kia.
 * @param {Visitor} v @param {string} file @param {string} from @param {string} to @param {number} [above] lề phía trên
 */
async function still(v, file, from, to, above = 20) {
  const clip = await v.page.run(
    (a, b, gap) => {
      const [first, last] = [document.querySelector(a), document.querySelector(b)].map((e) => e?.getBoundingClientRect());
      const card = document.querySelector(a)?.closest('.sheet')?.getBoundingClientRect();
      return first && last && card && { x: card.x + scrollX, y: first.y + scrollY - gap, width: card.width, height: last.bottom - first.y + gap + 12, scale: 1 };
    },
    from,
    to,
    above,
  );
  const { data } = await v.page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
  save(`docs/images/${file}.png`, Buffer.from(data, 'base64'));
}

/** Bảng thắng/thua xếp lại theo chu kì, kèm lời chứng minh. @param {Open} open @param {boolean} dark */
async function periodShot(open, dark) {
  const v = await open({ path: '#/may-nghi-the-nao', lang: 'en', still: true, scale: 1.5, dark });
  await v.press('Hiện quy luật');
  await v.page.run(() => /** @type {HTMLElement} */ (document.activeElement).blur());
  await still(v, `period-${dark ? 'dark' : 'light'}`, '.table-view', '.apply-out');
}

/** Bảng 10×10 máy tô mà không có hình chữ nhật nào cùng màu. @param {Open} open @param {boolean} dark */
async function gridShot(open, dark) {
  const v = await open({ path: '#/bai/hsg9-thanh-hoa-2025-c10', lang: 'en', still: true, scale: 1.5, dark });
  await steady(v); // máy đổi chỗ hàng, cột và màu một cách ngẫu nhiên
  await v.page.run(() => {
    const size = /** @type {HTMLSelectElement} */ (document.querySelector('.play select'));
    size.value = '10';
    size.dispatchEvent(new Event('change'));
  });
  await v.press('Máy tô tránh');
  await still(v, `grid-${dark ? 'dark' : 'light'}`, '.play .controls', '.play .board');
}

/** Trang bốc ngẫu nhiên từ một dãy cố định, để ảnh không đổi giữa các lần tạo. @param {Visitor} v */
const steady = (v) =>
  v.page.run(() => {
    let seed = 7;
    Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  });

/** Bảng 20×20 có một số đi qua mọi hàng hoặc mọi cột. @param {Open} open @param {boolean} dark */
async function mapShot(open, dark) {
  const v = await open({ path: '#/bai/hsg9-bac-ninh-2026-c5-2', lang: 'en', still: true, scale: 1.5, dark });
  await steady(v);
  await v.press('Xem bảng 20×20');
  await still(v, `map-${dark ? 'dark' : 'light'}`, '.map-box p', '.map-box .board');
}

/** Bắt được tàu ngầm nhưng chậm một lượt: máy khoanh lượt hỏi đầu tiên không giúp được gì. @param {Open} open @param {boolean} dark */
async function huntShot(open, dark) {
  const v = await open({ path: '#/bai/ts10-tp-ho-chi-minh-2025-c5', lang: 'en', still: true, scale: 1.5, dark });
  const game = hunt(5, 3);
  let ask = seaOf([{ r: 0, c: 0 }, { r: 0, c: 2 }, { r: 0, c: 4 }]);
  for (let sea = game.start; size(sea); ask = game.best(sea) ?? ask) {
    const cells = [...allCells(5).entries()].filter(([, x]) => has(ask, x)).map(([i]) => i);
    await v.page.run((list) => {
      for (const i of list) document.querySelectorAll('.board .sea')[i].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      /** @type {HTMLElement} */ (document.querySelector('.hunt-ask > .btn')).click();
    }, cells);
    sea = miss(5, sea, ask);
  }
  await v.page.run(() => /** @type {HTMLElement} */ (document.activeElement).blur());
  await still(v, `hunt-${dark ? 'dark' : 'light'}`, '.play .status', '.hunt-review .pic', 8);
}

/* ── Chạy ─────────────────────────────────────────────────── */

mkdirSync(join(ROOT, 'docs', 'images'), { recursive: true });
/** @type {[string, (open: Open) => Promise<void>][]} */
const JOBS = [
  ['og', shareCard],
  ['icon', touchIcon],
  ...[false, true].flatMap((dark) => {
    const look = dark ? 'dark' : 'light';
    return /** @type {[string, (open: Open) => Promise<void>][]} */ ([
      [`play-${look}`, (open) => playThrough(open, dark)],
      [`period-${look}`, (open) => periodShot(open, dark)],
      [`grid-${look}`, (open) => gridShot(open, dark)],
      [`map-${look}`, (open) => mapShot(open, dark)],
      [`hunt-${look}`, (open) => huntShot(open, dark)],
    ]);
  }),
];
await withSite(async (open) => {
  await Promise.all(JOBS.filter(([name]) => name.includes(ONLY)).map(([, job]) => job(open)));
});
