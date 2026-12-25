// Bấm thử trang thật như một người chơi: chuột, bàn phím, ngón tay, nút lùi của trình duyệt.
// Mỗi ca mở trang mới trong kho lưu riêng, và ca nào cũng phải không có lỗi console.
//
// Dùng: npm run e2e [-- lọc-tên-ca]
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { makeCandyGame } from '../web/js/games/candy.js';
import { cards, cardsStart, partner } from '../web/js/games/cards.js';
import { divisorGame } from '../web/js/games/divisor.js';
import { notebooks } from '../web/js/games/notebooks.js';
import { matches } from '../web/js/lib/filter.js';
import { START as GIA_LAI } from '../web/js/problems/hsg9-gia-lai-2026-c5.js';
import { PROBLEMS } from '../web/js/problems/index.js';
import { ballPuzzle, push } from '../web/js/puzzles/balls.js';
import { add, inRow, marblePuzzle } from '../web/js/puzzles/marbles.js';
import { byDiagonals } from '../web/js/puzzles/pieces.js';
import { allCells, has, hunt, miss, seaOf } from '../web/js/puzzles/submarine.js';
import { provenStart } from '../web/js/puzzles/numberSpread.js';
import { inParallel, sleep, until } from './browser.js';
import { withSite, word } from './site.js';

/** @typedef {import('./site.js').Visitor} Visitor */
/** @typedef {(v?: import('./site.js').Visit) => Promise<Visitor>} Open */

const ONLY = process.argv[2] ?? '';

/* ── Nhìn trang ───────────────────────────────────────────── */

/** Chữ của phần tử đầu tiên khớp selector. @param {Visitor} v @param {string} selector */
const text = (v, selector) => v.page.run((sel) => document.querySelector(sel)?.textContent?.trim() ?? '', selector);

/** @param {Visitor} v @param {string} selector */
const count = (v, selector) => v.page.run((sel) => document.querySelectorAll(sel).length, selector);

/** Đợi tới khi thấy một phần tử. @param {Visitor} v @param {string} selector */
const appears = (v, selector) => until(async () => (await count(v, selector)) > 0, selector);

/** Đợi trang ngừng cuộn (vuốt xong thì trang còn trôi thêm một đoạn) rồi cho biết đang ở đâu. @param {Visitor} v */
async function restingAt(v) {
  const y = () => v.page.run(() => window.scrollY);
  let last = -1;
  return until(async () => {
    const now = await y();
    await sleep(120);
    const still = now === last && now === (await y());
    last = now;
    return still && { y: now };
  }, 'trang ngừng cuộn');
}

/** Phần tử đang giữ tiêu điểm. @param {Visitor} v */
const focused = (v) =>
  v.page.run(() => {
    const e = document.activeElement;
    return { text: e?.textContent?.trim() ?? '', id: e?.id ?? '', cls: e?.getAttribute('class') ?? '', key: e?.getAttribute('data-k') ?? '', r: Number(e?.getAttribute('data-r')), c: Number(e?.getAttribute('data-c')) };
  });

/** Lớp màu của từng ô trong hàng đầu của bảng tô. @param {Visitor} v @param {number} n */
const firstRow = (v, n) => v.page.run((k) => [...document.querySelectorAll('.gcell[data-r="0"]')].slice(0, k).map((e) => (e.getAttribute('class') ?? '').replace('gcell ', '')), n);

/* ── Làm như người chơi ───────────────────────────────────── */

/** Nhấn Tab tới khi tiêu điểm ở đúng chỗ. @param {Visitor} v @param {(at: Awaited<ReturnType<typeof focused>>) => boolean} ok */
async function tabTo(v, ok) {
  for (let i = 0; i < 60; i++) {
    await v.page.key('Tab');
    if (ok(await focused(v))) return;
  }
  throw new Error('Nhấn Tab 60 lần mà không tới');
}

/** Chọn một giá trị trong hộp chọn. @param {Visitor} v @param {string} selector @param {string} value */
const choose = (v, selector, value) =>
  v.page.run(
    (sel, x) => {
      const el = /** @type {HTMLSelectElement} */ (document.querySelector(sel));
      el.focus();
      el.value = x;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    },
    selector,
    value,
  );

/** Đợi tới lượt người chơi rồi đếm sỏi còn lại; -1 là ván đã hết. @param {Visitor} v */
async function stonesLeft(v) {
  await appears(v, '.verdict, .board .take-btn:not(:disabled)');
  return (await count(v, '.verdict')) ? -1 : count(v, '.board .stone:not(.leaving)');
}

/** Chơi trò một đống tới hết ván; choose cho biết bốc mấy viên khi còn n viên. @param {Visitor} v @param {(n: number) => number} take */
async function playPile(v, take) {
  for (let n = await stonesLeft(v); n >= 0; n = await stonesLeft(v)) await v.page.click(`[data-k="take-${take(n)}"]`);
  await restingAt(v); // hết ván thì trang tự cuộn tới kết luận
}

/** Nước đúng của trò bốc 1 đến 3; ở thế thua thì bốc 1. @param {number} n */
const right = (n) => n % 4 || 1;

/** Trò chơi thẻ: giữ một thẻ, bỏ thẻ liền kề, rồi đợi máy đáp. @param {Visitor} v @param {number} keep @param {number} drop */
async function pickUp(v, keep, drop) {
  for (const x of [keep, drop]) await v.page.click(`.board [data-k="c${x}"]`);
  await appears(v, '.verdict, .board button.tcard');
}

/** Các nước đã đi trong trò chơi thẻ, đọc từ nhật kí dưới bàn. @param {Visitor} v @returns {Promise<{ keep: number, drop: number }[]>} */
const cardLog = (v) =>
  v.page.run(() =>
    [...document.querySelectorAll('.log li')].map((li) => {
      const [keep, drop] = (li.textContent?.match(/\d+/g) ?? []).map(Number);
      return { keep, drop };
    }),
  );

/** Điền bảng số bằng phím: đi qua mọi ô theo từng hàng, dấu chấm là bỏ qua. @param {Visitor} v @param {string} rows ví dụ '.22. 1234 2345 .45.' */
async function typeGrid(v, rows) {
  const lines = rows.split(' ');
  await v.page.run(() => /** @type {SVGElement} */ (document.querySelector('.board .tcell')).focus());
  for (const [r, line] of lines.entries()) {
    if (r) for (const key of ['ArrowDown', ...Array(line.length - 1).fill('ArrowLeft')]) await v.page.key(key);
    for (const [c, x] of [...line].entries()) {
      if (c) await v.page.key('ArrowRight');
      if (x !== '.') await v.page.key(x);
    }
  }
}

/** Các số đang có trên bảng điền số, đọc theo hàng; ô trống là dấu chấm. @param {Visitor} v */
const gridNow = (v) => v.page.run(() => [...document.querySelectorAll('.board .with-scale .tcell')].map((e) => e.textContent || '.').join(''));

/** Máy chọn ngẫu nhiên giữa các nước ngang nhau; cố định lại để ca nào cũng ra cùng một ván. @param {Visitor} v */
const noLuck = (v) => v.page.run(() => void (Math.random = () => 0));

/* ── Các ca ───────────────────────────────────────────────── */

const PILE = '#/bai/mot-dong';
const RECT = '#/bai/hsg9-thanh-hoa-2025-c10';
const CARDS = '#/bai/thpt-binh-phuoc-2023-c4';
const TERRAIN = '#/bai/hsg9-bac-ninh-2026-c5-2';
const DIGITS = '#/bai/thpt-tien-giang-2024-b4';
const COPRIME = '#/bai/hsg9-lang-son-2025-c5';

/** @type {[string, (open: Open) => Promise<void>][]} */
const CASES = [
  ['chỉ bằng bàn phím: bỏ qua đầu trang, chơi hết ván, đi lại từ nước sai', async (open) => {
    const v = await open({ path: PILE });
    await noLuck(v);
    await v.page.key('Tab');
    assert.equal((await focused(v)).id, 'skip', 'Tab đầu tiên là link bỏ qua');
    await v.page.key('Enter');
    assert.equal((await focused(v)).id, 'main');
    await tabTo(v, (at) => at.key === 'take-1');
    for (let n = await stonesLeft(v); n >= 0; n = await stonesLeft(v)) {
      assert.equal((await focused(v)).key, 'take-1', 'máy đi xong thì tiêu điểm về lại nút cũ');
      await v.page.key('Enter');
      assert.equal((await focused(v)).cls, 'board', 'máy đang nghĩ thì tiêu điểm chờ ở bàn');
    }
    const again = word('vi', 'Đi lại từ nước {i}', { i: 3 });
    await tabTo(v, (at) => at.text === again);
    await v.page.key('Enter');
    assert.equal(await count(v, '.log li'), 2, 'giữ nguyên hai nước trước đó');
    assert.equal((await focused(v)).key, 'take-1', 'tiêu điểm về lại bàn');
  }],

  ['ván mới và lùi nước lúc máy đang nghĩ: máy không đi nhầm vào ván khác', async (open) => {
    const v = await open({ path: PILE });
    for (const button of ['Ván mới', 'Lùi một nước']) {
      await v.press('Bốc {n}', { n: 1 });
      await v.press(button);
      await sleep(900);
      assert.equal(await stonesLeft(v), 21, button);
      assert.equal(await count(v, '.log li'), 0, button);
    }
    await v.press('Bốc {n}', { n: 1 });
    assert.ok((await stonesLeft(v)) < 20, 'máy đã đáp');
    await v.press('Lùi một nước');
    assert.equal(await stonesLeft(v), 21, 'lùi gỡ cả nước máy đáp');
  }],

  ['gợi ý bật rồi tắt, chỉ đúng nước', async (open) => {
    const v = await open({ path: PILE });
    const pressed = () => v.page.run(() => document.querySelector('.play .actions .btn')?.getAttribute('aria-pressed'));
    assert.equal(await pressed(), 'false');
    await v.press('Gợi ý');
    assert.equal(await pressed(), 'true');
    assert.equal(await text(v, '.take-btn.good'), 'Bốc 1');
    assert.equal(await count(v, '.board .stone.good'), 1);
    await v.press('Gợi ý');
    assert.equal(await count(v, '.good'), 0);
  }],

  ['cài đặt: bấm nhãn hay bấm lại lựa chọn cũ thì ván đang chơi còn nguyên', async (open) => {
    const v = await open({ path: PILE });
    await v.press('Đổi cài đặt');
    await v.press('Bốc {n}', { n: 1 });
    const left = await stonesLeft(v);
    await v.page.click('.field-name', 'Chế độ');
    await v.press('Đấu với máy');
    assert.equal(await stonesLeft(v), left);
    assert.equal(await text(v, '[role=radio][aria-checked=true]'), 'Đấu với máy');
    await choose(v, '.setup select', '4');
    assert.equal(await stonesLeft(v), 21, 'đổi luật thì sang ván mới');
    assert.equal(await count(v, '.board .take-btn'), 4);
    assert.equal(await v.page.run(() => document.activeElement?.tagName), 'SELECT', 'tiêu điểm ở nguyên hộp chọn');
  }],

  ['bàn nhiều ô: một điểm dừng Tab, mũi tên đi giữa các ô', async (open) => {
    const v = await open();
    for (const id of ['nim', 'chomp', 'hsg9-hue-2026-c6', 'hsg9-can-tho-2026-c7', 'hsg9-gia-lai-2026-c5', 'hsg9-thanh-hoa-2025-c10', 'hsg9-lai-chau-2025-c5b', 'thpt-binh-phuoc-2023-c4', 'hsg9-bac-ninh-2026-c5-2', 'hsg12-gia-lai-2021-c5', 'thpt-ha-tinh-2022-b4', 'thpt-tien-giang-2024-b4', 'hsg9-lang-son-2025-c5', 'ts10-tp-ho-chi-minh-2025-c5', 'ts10-ha-noi-2022-c2-2', 'ts10-ha-noi-2024-c4', 'thpt-nghe-an-2026-b7', 'ts10-tp-ho-chi-minh-2026-c5', 'ts10-ha-noi-2023-b4']) {
      await v.walk(`#/bai/${id}`);
      assert.equal(await count(v, '.board [tabindex="0"]:not([role=radio])'), 1, id);
      await tabTo(v, (at) => at.key !== '' || at.cls.includes('gcell'));
      const from = await focused(v);
      await v.page.key('ArrowRight');
      const to = await focused(v);
      assert.equal(to.c, from.c + 1, `${id}: mũi tên phải sang cột kế tiếp`);
      await v.page.key('ArrowLeft');
      assert.equal((await focused(v)).c, from.c, `${id}: mũi tên trái quay lại`);
      assert.equal(await count(v, '.board [tabindex="0"]:not([role=radio])'), 1, id);
    }
  }],

  ['đổi ngôn ngữ: tải lại vẫn giữ, và trang chỉ lưu đúng một thứ', async (open) => {
    const v = await open({ path: '#/bai/nim' });
    await v.page.click('.lang-btn');
    const saved = () => v.page.run(() => ({ lang: document.documentElement.lang, title: document.querySelector('h1')?.textContent, store: { ...localStorage }, session: sessionStorage.length, cookie: document.cookie }));
    const english = { lang: 'en', title: 'Nim', store: { 'combina.lang': 'en' }, session: 0, cookie: '' };
    assert.deepEqual(await saved(), english);
    assert.equal((await focused(v)).cls, 'lang-btn', 'tiêu điểm ở nguyên nút đổi ngôn ngữ');
    await v.page.send('Page.reload');
    await sleep(300);
    await appears(v, '#main > .page');
    assert.deepEqual(await saved(), english, 'tải lại khi địa chỉ có ?lang');
    await v.page.goto(v.base('localhost'));
    assert.equal(await text(v, 'h1'), 'Combinatorics you can play', 'địa chỉ không có ?lang thì theo lựa chọn đã lưu');
  }],

  ['lần đầu mở trang: chọn tiếng theo trình duyệt mà không lưu, bấm nút thì mới nhớ', async (open) => {
    const v = await open();
    const userAgent = await v.page.run(() => navigator.userAgent);
    const seen = () => v.page.run(() => ({ lang: document.documentElement.lang, stored: localStorage.length }));
    for (const [acceptLanguage, lang] of [['en-US,en', 'en'], ['fr-FR', 'en'], ['vi-VN,vi', 'vi'], ['en-US,vi', 'vi']]) {
      await v.page.send('Emulation.setUserAgentOverride', { userAgent, acceptLanguage });
      await v.page.run(() => localStorage.clear());
      await v.page.goto(v.base('localhost'));
      assert.deepEqual(await seen(), { lang, stored: 0 }, acceptLanguage);
    }
    await v.page.click('.lang-btn');
    await v.page.goto(v.base('localhost'));
    assert.deepEqual(await seen(), { lang: 'en', stored: 1 }, 'lựa chọn đã bấm thắng ngôn ngữ trình duyệt');
  }],

  ['trang chủ nhớ chỗ đang đọc khi quay lại', async (open) => {
    const v = await open();
    await v.page.run(() => document.querySelectorAll('.card')[5]?.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await sleep(100);
    const y = await v.page.run(() => window.scrollY);
    assert.ok(y > 300, 'đã cuộn xuống');
    const title = await v.page.run(() => document.querySelectorAll('.card h3')[5]?.textContent ?? '');
    await v.page.click('.card h3', title);
    await appears(v, '.at-problem');
    assert.equal(await text(v, 'h1'), title);
    assert.equal(await v.page.run(() => window.scrollY), 0, 'bài mới mở từ đầu trang');
    assert.equal((await focused(v)).id, 'main');
    await v.page.run(() => history.back());
    await appears(v, '.at-home');
    assert.ok(Math.abs((await v.page.run(() => window.scrollY)) - y) < 3, 'về đúng chỗ cũ');
  }],

  ['lọc bài: theo dạng và cấp thi, giữ trên địa chỉ, vào bài rồi quay lại vẫn còn', async (open) => {
    const v = await open({ host: '127.0.0.2' });
    const live = PROBLEMS.filter((p) => p.status === 'da-duyet');
    /** @param {import('../web/js/lib/filter.js').Filter} f */
    const size = (f) => live.filter((p) => matches(p, f)).length;
    const shown = () => v.page.run(() => [...document.querySelectorAll('.card')].filter((e) => e.getClientRects().length > 0).length);
    const hash = () => v.page.run(() => location.hash);
    const radio = (/** @type {number} */ row, /** @type {number} */ i) => `.filters .field:nth-child(${row}) button:nth-child(${i})`;
    const games = size({ kind: 'tro-choi', level: 'tat-ca' });
    const both = size({ kind: 'tro-choi', level: 'lop-9' });

    await v.page.click(radio(1, 2));
    assert.equal(await shown(), games);
    assert.equal(await hash(), '#/?dang=tro-choi');
    assert.equal(await text(v, radio(2, 2)), `Lớp 9 (${both})`, 'số trên nút tính cả lựa chọn ở hàng kia');
    await v.page.click(radio(2, 2));
    assert.equal(await shown(), both);
    assert.equal(await text(v, '.found span'), `Đang hiện ${both}/${live.length} bài.`);
    assert.equal(await v.page.run(() => document.querySelectorAll('.shelf:not([hidden])').length), 1, 'mục Kinh điển trống thì ẩn');

    await v.page.run(() => /** @type {HTMLElement} */ (document.querySelector('.card:not([hidden])')).click());
    await appears(v, '.at-problem');
    assert.equal(await text(v, '.crumb a'), '← Các bài đang lọc');
    await v.page.click('.crumb a');
    await appears(v, '.at-home');
    assert.equal(await shown(), both, 'quay lại bằng link vẫn còn lọc');
    await v.page.click('.lang-btn');
    assert.equal(await shown(), both, 'đổi ngôn ngữ vẫn còn lọc');
    await v.page.click('.lang-btn');

    await v.press('Bỏ lọc');
    assert.equal(await shown(), live.length);
    assert.equal(await hash(), '#/');
    assert.equal((await focused(v)).text, `Tất cả (${live.length})`, 'tiêu điểm không rơi mất khi nút Bỏ lọc biến mất');
    await v.page.key('ArrowRight');
    assert.equal(await shown(), games, 'phím mũi tên đổi được nhóm');

    await v.walk('#/?dang=bien-doi&cap=vao-10');
    assert.equal(await shown(), size({ kind: 'bien-doi', level: 'vao-10' }));
    await v.page.click('#nav a');
    await until(async () => (await shown()) === live.length, 'bấm "Các bài" thì về danh sách đầy đủ');
  }],

  ['trang thật: chỉ hiện bài đã duyệt, địa chỉ lạ thì báo không tìm thấy', async (open) => {
    // 127.0.0.2 vẫn là máy này nhưng trang không coi là máy nhà, giống hệt trên mạng.
    const v = await open({ host: '127.0.0.2' });
    assert.equal(await count(v, '.card'), PROBLEMS.filter((p) => p.status === 'da-duyet').length);
    const hidden = PROBLEMS.filter((p) => p.status !== 'da-duyet').map((p) => p.id);
    for (const id of [...hidden, 'khong-co-bai-nay']) {
      await v.walk(`#/bai/${id}`);
      assert.equal(await count(v, '.at-missing'), 1, id);
    }
  }],

  ['mở thẳng từng trang, cả hai ngôn ngữ: đủ nội dung, không tải gì từ nơi khác', async (open) => {
    await Promise.all(
      /** @type {const} */ (['vi', 'en']).map(async (lang) => {
        const v = await open({ lang });
        for (const p of PROBLEMS) {
          await v.page.goto(`${v.base('localhost')}?lang=${lang}#/bai/${p.id}`);
          assert.equal(await text(v, 'h1'), lang === 'en' ? p.en.title : p.title);
          assert.ok(await count(v, '.board'), p.id);
          const away = await v.page.run(() => performance.getEntriesByType('resource').map((r) => r.name).filter((url) => !url.startsWith(location.origin)));
          assert.deepEqual(away, [], p.id);
          assert.deepEqual(v.page.errors, [], p.id);
        }
      }),
    );
  }],

  ['mạng chậm: khung trang hiện trước, và không giật khi nội dung về', async (open) => {
    const v = await open({ phone: true });
    await v.page.send('Network.enable');
    await v.page.send('Network.setCacheDisabled', { cacheDisabled: true });
    await v.page.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 1e6, uploadThroughput: 1e6 });
    for (const path of ['#/', PILE, '#/may-nghi-the-nao']) {
      await v.page.goto(`${v.base('localhost')}?lang=en${path}`);
      const { early, shifts } = await v.page.run(async () => {
        /** @type {{ value: number, what: string }[]} */
        const found = [];
        new PerformanceObserver((list) =>
          list.getEntries().forEach((/** @type {any} */ e) => {
            if (!e.hadRecentInput) found.push({ value: e.value, what: e.sources.map((/** @type {any} */ s) => s.node?.outerHTML?.slice(0, 70)).join(' | ') });
          }),
        ).observe({ type: 'layout-shift', buffered: true });
        await new Promise((r) => setTimeout(r, 300));
        const lastScript = Math.max(...performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).map((r) => /** @type {PerformanceResourceTiming} */ (r).responseEnd));
        return { early: performance.getEntriesByName('first-contentful-paint')[0].startTime < lastScript, shifts: found };
      });
      assert.ok(early, `${path}: khung trang phải hiện trước khi mã về hết`);
      const total = shifts.reduce((t, s) => t + s.value, 0);
      assert.ok(total < 0.05, `${path}: giật ${total.toFixed(3)} (nên dưới 0.05): ${shifts.map((s) => `${s.value.toFixed(3)} ${s.what}`).join('; ')}`);
    }
  }],

  ['đi đúng hết thì thắng máy mức khó và được điểm 10', async (open) => {
    const v = await open({ path: PILE });
    await playPile(v, right);
    assert.equal(await text(v, '.outcome'), 'Bạn thắng. Chúc mừng!');
    assert.equal(await count(v, '.top-mark'), 1);
    assert.equal(await count(v, '.advantage .pen'), 0, 'không có gì để khoanh');
    await until(() => count(v, '.top-mark.writing'), 'bút đỏ viết điểm 10');
  }],

  ['hết ván: kết luận và vòng khoanh đỏ cùng nằm trong màn hình', async (open) => {
    await Promise.all(
      [{ width: 1280, height: 720 }, { phone: true }].map(async (look) => {
        const v = await open(look);
        await playPile(v, (n) => (n === 15 ? 1 : right(n)));
        // Máy bận thì trang có thể chưa kịp bắt đầu cuộn, nên đợi chứ không đo một lần.
        await until(
          () =>
            v.page.run(() => {
              const box = (/** @type {string} */ sel) => /** @type {Element} */ (document.querySelector(sel)).getBoundingClientRect();
              return box('.outcome').top >= 0 && box('.advantage .pen').bottom <= window.innerHeight;
            }),
          'kết luận và vòng khoanh nằm trong màn hình',
        );
        await until(() => count(v, '.advantage-box.writing'), 'bút đỏ khoanh nước sai');
      }),
    );
  }],

  ['thắng mức dễ sau khi đi sai: vẫn chỉ ra nước sai, không cho điểm 10', async (open) => {
    const v = await open({ path: PILE });
    await noLuck(v);
    await v.press('Đổi cài đặt');
    await v.press('Dễ');
    await playPile(v, (n) => (n === 21 ? 2 : right(n)));
    assert.equal(await text(v, '.outcome'), 'Bạn thắng, nhưng có lúc đã để tuột thế thắng.');
    assert.equal(await count(v, '.top-mark'), 0);
    assert.equal(await count(v, '.advantage .pen'), 1, 'khoanh nước sai đầu tiên');
    assert.ok((await text(v, '.verdict')).includes('Đi lại từ nước 1'));
  }],

  ['thua mà không đi sai: nói rõ, rồi mời đổi người đi trước', async (open) => {
    const v = await open({ path: PILE });
    await v.press('Đổi cài đặt');
    await v.page.click('.setup .step');
    assert.equal(await stonesLeft(v), 20);
    await playPile(v, right);
    assert.equal(await text(v, '.outcome'), 'Máy thắng, nhưng bạn không đi sai nước nào.');
    await v.press('Để máy đi trước');
    assert.ok((await stonesLeft(v)) < 20, 'máy đã đi nước đầu');
    assert.ok((await text(v, '.setup-now')).includes('Máy đi trước'));
    await playPile(v, right);
    assert.equal(await text(v, '.outcome'), 'Bạn thắng. Chúc mừng!');
  }],

  ['hai người cùng chơi: máy không chen vào, xem lại nói về từng người', async (open) => {
    const v = await open({ path: PILE });
    await v.press('Đổi cài đặt');
    await v.press('Hai người');
    await v.press('Bốc {n}', { n: 2 });
    await sleep(700);
    assert.equal(await stonesLeft(v), 19);
    await playPile(v, right);
    const said = await text(v, '.verdict');
    assert.ok(said.startsWith('Người 2 thắng.'), said);
    assert.ok(said.includes('Nước sai đầu tiên của Người 1: nước 1') && said.includes('Người 2 không đi sai nước nào.'), said);
  }],

  ['xem lại ván: chọn một nước đúng rồi thử đi thay đối thủ', async (open) => {
    const v = await open({ path: PILE });
    await playPile(v, right);
    await v.page.click('.plies li:nth-child(3) button');
    await v.press('Thử một nước của đối thủ');
    await v.page.click('.viewer .take-btn:not(:disabled)');
    assert.ok((await text(v, '.viewer')).startsWith('Đối thủ chọn bốc 1 viên. Máy đáp: bốc 3 viên'), await text(v, '.viewer'));
    await v.press('Quay lại');
    assert.ok((await text(v, '.view-head')).startsWith('Trước nước 3.'));
  }],

  ['bảng thắng/thua: hiện quy luật, áp vào một số bất kì', async (open) => {
    const v = await open({ path: '#/bai/ts10-thai-nguyen-2012-c3b' });
    await v.press('Hiện quy luật');
    assert.ok((await text(v, '.rule')).startsWith('Bảng lặp lại với chu kì 31.'));
    assert.ok((await text(v, '.apply-out')).includes('n = 2012') && (await text(v, '.apply-out')).includes('thế thắng'));
    await v.page.run(() => /** @type {HTMLInputElement} */ (document.querySelector('.rule input')).select());
    for (const digit of '2015') await v.page.key(digit);
    await v.page.key('Enter');
    assert.ok((await text(v, '.apply-out')).includes('n = 2015') && (await text(v, '.apply-out')).includes('thế thua'), await text(v, '.apply-out'));
  }],

  ['điện thoại: bảng rộng hơn khung thì kéo ngang được bằng phím mũi tên', async (open) => {
    const v = await open({ path: '#/may-nghi-the-nao', phone: true });
    const frame = () =>
      v.page.run(() => {
        const e = /** @type {HTMLElement} */ (document.querySelector('.table-view .scroll'));
        return { stop: e.tabIndex === 0, left: e.scrollLeft };
      });
    assert.equal((await frame()).stop, false, 'bảng còn vừa khung thì phím Tab đi qua luôn');
    await v.press('Hiện quy luật');
    await until(async () => (await frame()).stop, 'khung nhận phím Tab');
    await v.page.run(() => /** @type {HTMLElement} */ (document.querySelector('.table-view .scroll')).focus());
    await v.page.key('ArrowRight');
    await until(async () => (await frame()).left > 0, 'bảng kéo sang phải');
  }],

  ['tô màu bằng chuột: kéo để tô, kéo lại để xoá, phím số để đổi màu', async (open) => {
    const v = await open({ path: RECT });
    const at = await v.page.center('.gcell[data-r="0"][data-c="0"]');
    const step = (await v.page.center('.gcell[data-r="0"][data-c="1"]')).x - at.x;
    const across = [0, 0.5, 1, 1.5, 2].map((k) => ({ x: at.x + k * step, y: at.y }));
    await v.page.drag(across);
    assert.deepEqual(await firstRow(v, 4), ['c0', 'c0', 'c0', 'blank']);
    await v.page.drag(across);
    assert.deepEqual(await firstRow(v, 4), ['blank', 'blank', 'blank', 'blank']);
    for (const type of ['mousePressed', 'mouseReleased']) await v.page.send('Input.dispatchMouseEvent', { type, ...at, button: 'right', clickCount: 1 });
    assert.deepEqual(await firstRow(v, 1), ['blank'], 'chuột phải thì không tô');
    await v.page.run(() => /** @type {SVGElement} */ (document.querySelector('.gcell')).focus());
    await v.page.key('2');
    await v.page.key('ArrowRight');
    await v.page.key('Enter');
    assert.deepEqual(await firstRow(v, 3), ['c1', 'c0', 'blank']);
    await v.page.key('Backspace');
    assert.deepEqual(await firstRow(v, 3), ['c1', 'blank', 'blank']);
  }],

  ['tô màu trên điện thoại: chạm là tô, vuốt dọc là cuộn trang', async (open) => {
    const v = await open({ path: RECT, phone: true });
    const at = await v.page.center('.gcell[data-r="0"][data-c="0"]');
    const step = (await v.page.center('.gcell[data-r="0"][data-c="1"]')).x - at.x;
    await v.page.drag([at], true);
    assert.deepEqual(await firstRow(v, 3), ['c0', 'blank', 'blank'], 'chạm một ô');
    const before = await v.page.run(() => window.scrollY);
    const low = await v.page.center('.gcell[data-r="4"][data-c="2"]');
    await v.page.drag([0, 10, 30, 60, 100, 150].map((dy) => ({ x: low.x, y: low.y - dy })), true);
    assert.ok((await restingAt(v)).y > before + 60, 'vuốt dọc trên bảng vẫn cuộn được trang');
    assert.equal(await count(v, '.gcell:not(.blank)'), 1, 'vuốt dọc không tô thêm ô nào');
    const from = await v.page.center('.gcell[data-r="1"][data-c="0"]');
    await v.page.drag([0, 0.5, 1, 1.5, 2].map((k) => ({ x: from.x + k * step, y: from.y })), true);
    assert.equal(await count(v, '.gcell[data-r="1"]:not(.blank)'), 3, 'kéo ngang thì tô cả vệt');
  }],

  ['câu đố lan màu và đèn: cách tốt nhất được điểm 10, cách dài hơn thì không', async (open) => {
    const v = await open({ path: '#/bai/hsg9-can-tho-2026-c7' });
    for (const k of ['0-0', '2-2']) await v.page.click(`[data-k="${k}"]`);
    await v.press('Chạy');
    await appears(v, '.top-mark');
    assert.equal(await text(v, '.status strong'), 'Cả bảng đỏ sau k = 2 bước.');

    await v.walk('#/bai/hsg9-hue-2026-c6');
    for (const k of [0, 4, 8, 12]) await v.page.click(`[data-k="${k}"]`);
    assert.equal(await text(v, '.status strong'), 'Tới đích! Số lần bấm: 4.');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Làm lại');
    for (const k of [0, 0, 0, 0, 4, 8, 12]) await v.page.click(`[data-k="${k}"]`);
    assert.equal(await text(v, '.status strong'), 'Tới đích! Số lần bấm: 7.');
    assert.equal(await count(v, '.top-mark'), 0);
  }],

  ['đèn trong tòa nhà: tự bật sáng được điểm 10, máy giúp thì không; tự nối phòng rồi đố máy; dây một chiều thì chịu', async (open) => {
    const v = await open({ path: '#/bai/hsg12-gia-lai-2021-c5' });
    const say = () => text(v, '.status strong');
    /** @param {...number} rooms */
    const tapRooms = async (...rooms) => {
      for (const i of rooms) await v.page.click(`.board [data-k="room-${i}"]`);
    };
    await tapRooms(1, 2, 3, 6);
    assert.equal(await say(), 'Cả tòa nhà sáng! Số lần bấm: 4.');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Lùi một bước');
    assert.equal(await count(v, '.top-mark'), 0, 'lùi lại thì đang chơi tiếp');
    await v.press('Làm lại');
    await tapRooms(4, 4, 1, 2, 3, 6);
    assert.equal(await say(), 'Cả tòa nhà sáng! Số lần bấm: 6.');
    assert.equal(await count(v, '.top-mark'), 0, 'bấm thừa thì chưa được điểm 10');

    await v.press('Làm lại');
    await v.press('Máy giải');
    assert.equal(await count(v, '.room.good'), 4);
    await tapRooms(6, 3, 2);
    assert.equal(await count(v, '.room.good'), 1, 'bấm đúng phòng máy chỉ thì bớt dần');
    await tapRooms(1);
    assert.equal(await say(), 'Cả tòa nhà sáng! Số lần bấm: 4.');
    assert.equal(await count(v, '.top-mark'), 0, 'có máy giúp thì không chấm điểm');

    await v.press('Nối phòng');
    await v.press('Bỏ hết dây');
    await tapRooms(1, 2, 3, 4);
    assert.equal(await count(v, '.wire'), 3);
    await tapRooms(4, 1, 5, 6);
    assert.equal(await count(v, '.wire'), 3, 'bỏ dây 1–4, thôi chọn phòng 1, rồi nối 5–6');
    await v.press('Máy giải');
    assert.equal(await count(v, '.room.good'), 3, 'phòng 1, phòng 4, và một trong hai phòng 5, 6');

    await v.press('Thử dây một chiều');
    assert.equal(await count(v, '.arrow'), 3);
    assert.equal(await v.page.run(() => /** @type {HTMLSelectElement} */ (document.querySelector('.play select')).value), '3');
    await v.press('Máy giải');
    assert.match(await text(v, '.note'), /không cách nào được.*số đèn sáng luôn chẵn/);
    await choose(v, '.play select', '8');
    assert.equal(await count(v, '.room'), 8);
    assert.equal(await count(v, '.arrow'), 0);
  }],

  ['đổi chỗ bi: tới đích được điểm 10, kẹt thì máy khoanh bước sai đầu tiên, cặp xấu thì nói rõ', async (open) => {
    const v = await open({ path: '#/bai/thpt-ha-tinh-2022-b4' });
    const game = ballPuzzle(2, 4);
    const say = () => text(v, '.status strong');
    /** @param {import('../web/js/puzzles/balls.js').Push} p */
    const step = async ({ i, j }) => {
      await v.page.click(`.board [data-k="black-${i}"]`);
      await v.page.click(`.board [data-k="white-${j}"]`);
    };
    let s = game.start;
    for (let p = game.next(s); p && !game.solved(s); p = game.next(s)) {
      await step(p);
      s = push(s, p);
    }
    assert.equal(await say(), 'Đổi chỗ xong! Số bước: 8.');
    assert.equal(await count(v, '.top-mark'), 1);

    await v.press('Làm lại');
    await v.page.click('.board [data-k="black-1"]');
    assert.equal(await count(v, '.ball-box.ready'), 2, 'bi đen ở hộp 1 ghép được với bi trắng ở hộp 3 và 5');
    await v.page.click('.board [data-k="white-4"]');
    assert.equal(await say(), 'Số bước: 0.', 'cách nhau một số lẻ hộp thì không đi được');
    await v.page.click('.board [data-k="black-1"]');
    assert.equal(await count(v, '.ball-box.picked'), 0, 'bấm lại thì thôi chọn');

    /** @type {import('../web/js/puzzles/balls.js').Push[]} */
    const pushes = [];
    for (s = game.start; game.moves(s).length; s = push(s, pushes[pushes.length - 1])) {
      pushes.push(game.moves(s)[game.moves(s).length - 1]);
      await step(pushes[pushes.length - 1]);
    }
    const wrong = game.firstWrong(pushes);
    assert.equal(await say(), 'Kẹt rồi: không còn bước nào đi được.');
    assert.ok((await text(v, '.ball-review')).startsWith(`Bước sai đầu tiên là bước ${wrong + 1}.`));
    assert.equal(await count(v, '.ball-review .pen'), 2, 'khoanh hai viên');
    await v.press('Đi lại từ bước {k}', { k: wrong + 1 });
    assert.equal(await say(), `Số bước: ${wrong}.`);
    assert.equal((await focused(v)).key.slice(0, 5), 'black', 'tiêu điểm về lại bàn');
    await v.press('Máy chỉ bước tiếp');
    assert.equal(await count(v, '.ball-box.good'), 2);

    await v.press('Đếm bi ở hộp số lẻ');
    assert.ok((await text(v, '.play')).includes('hiệu là −1. Ở đích, hiệu phải là −1.'));
    for (const name of ['Số bi đen: thêm 1', 'Số bi trắng: bớt 1']) await v.page.click(`[aria-label="${name}"]`);
    assert.ok((await text(v, '.play')).includes('hiệu là 1. Ở đích, hiệu phải là −1.'));
    await v.press('Máy chỉ bước tiếp');
    assert.ok((await text(v, '.note')).startsWith('Bạn không đi sai bước nào.'));
  }],

  ['Bảy lục giác: tới đích nhanh nhất thì được điểm 10, bấm thừa thì bị khoanh, Hình 2 của đề thì không trách ai', async (open) => {
    const v = await open({ path: '#/bai/ts10-ha-noi-2023-b4' });
    const say = () => text(v, '.status strong');
    /** @param {number[]} cells */
    const tapAll = async (cells) => {
      for (const i of cells) await v.page.click(`.board [data-k="h${i}"]`);
    };
    /** @param {number} i */
    const goal = (i) => v.page.click(`.controls .seg button:nth-child(${i})`);
    await tapAll([1, 3, 5, 6]);
    assert.equal(await say(), 'Tới đích! Số lần bấm: 4.');
    assert.equal(await count(v, '.board .hex.white'), 7);
    assert.equal(await count(v, '.top-mark'), 1);

    // Bấm thừa ngay từ đầu, rồi đi lại.
    await v.press('Làm lại');
    await tapAll([0, 0, 1, 3, 5, 6]);
    assert.equal(await count(v, '.top-mark'), 0);
    assert.match(await text(v, '.hex-review'), /^Lần bấm thừa đầu tiên là lần \d\./);
    assert.equal(await count(v, '.hex-review .pen:not(.halo)'), 1);
    const k = Number((await text(v, '.hex-review')).match(/lần (\d)/)?.[1]);
    await v.press('Đi lại từ lần {k}', { k });
    assert.equal(await say(), `Số lần bấm: ${k - 1}.`);
    assert.equal((await focused(v)).key[0], 'h', 'tiêu điểm về lại bàn');
    await v.press('Máy chỉ bước tiếp');
    assert.equal(await count(v, '.board .good'), 1);

    await goal(3);
    await tapAll([0]);
    await v.press('Nhờ máy chấm');
    assert.match(await text(v, '.note'), /^Bạn không bấm sai lần nào: máy đã thử cả 128 cách/);
    await v.press('Ba cặp đối diện');
    assert.match(await text(v, '.play'), /đang là 0, 2, 2; ở hình đích là 1, 0, 1\./);

    // Tự tô: thêm ô trên bên phải vào Hình 2 thì ba cặp cùng lẻ, nên tới được.
    await goal(4);
    await v.page.click('.hex-goal [data-k="t1"]');
    assert.equal(await count(v, '.hex-goal .black'), 3);
    await v.press('Máy chỉ bước tiếp');
    assert.equal(await count(v, '.board .good'), 1);
  }],

  ['Ma phương: tự điền thì được điểm 10, cộng 1 vào mọi ô thì sang tổng 18, số sai bị khoanh, tổng 16 thì không trách ai', async (open) => {
    const v = await open({ path: '#/bai/ts10-tp-ho-chi-minh-2026-c5' });
    const say = () => text(v, '.status strong');
    /** @param {number[][]} entries từng cặp [ô, số] */
    const fill = async (entries) => {
      for (const [i, x] of entries) {
        await v.page.click(`.tray button:nth-child(${x})`);
        await v.page.click(`.board [data-k="m${i}"]`);
      }
    };
    /** @param {string} n */
    const total = async (n) => {
      await v.page.run((x) => {
        const box = /** @type {HTMLInputElement} */ (document.querySelector('.controls input'));
        box.value = x;
        box.dispatchEvent(new Event('change', { bubbles: true }));
      }, n);
    };
    await fill([2, 7, 6, 9, 5, 1, 4, 3, 8].map((x, i) => [i, x]));
    assert.equal(await say(), 'Đúng rồi! Cả tám tổng đều bằng 15.');
    assert.equal(await count(v, '.top-mark'), 1);
    assert.equal(await count(v, '.line-sum.right'), 8);
    await v.press('Cộng 1 vào mọi ô');
    assert.equal(await say(), 'Đúng rồi! Cả tám tổng đều bằng 18.');
    assert.equal(await count(v, '.top-mark'), 0);

    // Điền lại một số là chuyển nó đi; ô giữa phải là 6.
    await v.press('Làm lại');
    await fill([[0, 1], [8, 1]]);
    assert.equal(await say(), 'Ô trống: 8.');
    await v.press('Làm lại');
    await fill([[4, 6], [1, 4], [0, 6]]);
    await v.press('Nhờ máy chấm');
    assert.match(await text(v, '.note'), /^Số sai đầu tiên là số 6 ở hàng 1, cột 1,/);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    await v.press('Xoá từ số bị khoanh');
    assert.equal(await say(), 'Ô trống: 8.');
    assert.equal((await focused(v)).key[0], 'm', 'tiêu điểm về lại bàn');
    await v.press('Máy chỉ một ô');
    assert.equal(await count(v, '.board .must'), 1);

    await total('16');
    await fill([[0, 1]]);
    await v.press('Nhờ máy chấm');
    assert.equal(await text(v, '.note'), 'Bạn không sai số nào: với n = 16 thì không có bảng nào đúng cả. Vì sao nhỉ?');
    assert.equal(await count(v, '.board .pen'), 0);
  }],

  ['32 quân cờ: kẹt sớm nhất hoặc kín ô trắng thì được điểm 10, đặt sai thì máy khoanh và cho đi lại', async (open) => {
    const v = await open({ path: '#/bai/thpt-nghe-an-2026-b7' });
    const say = () => text(v, '.status strong');
    /** @param {number[]} cells */
    const put = async (cells) => {
      for (const i of cells) await v.page.click(`.board [data-k="s${i}"]`);
    };
    await put([...byDiagonals(5, [0, 1], [0, 1]), ...byDiagonals(5, [2, 3, 4], [2, 3, 4])]);
    assert.equal(await say(), 'Kẹt sớm nhất có thể! Số quân: 13.');
    assert.equal(await count(v, '.top-mark'), 1);
    assert.equal(await count(v, '.board .pawn'), 13);

    await v.press('Làm lại');
    assert.equal(await count(v, '.board .free'), 25);
    await put([0, 1]);
    assert.equal(await text(v, '.note'), 'Ô này không hợp lệ: số quân cùng hàng là 1, cùng cột là 0, cộng lại là số lẻ.');
    assert.equal(await say(), 'Số quân đã đặt: 1.');
    await v.press('Đếm quân từng hàng, từng cột');
    assert.equal(await count(v, '.tally.odd'), 2);
    assert.match(await text(v, '.play'), /Số hàng có lẻ quân: 1\. Số cột có lẻ quân: 1\./);

    // Năm quân trên đường chéo vẫn đi tiếp được; rồi thêm quân nối hai khối là hỏng.
    await v.press('Làm lại');
    await put([0, 6, 12, 18, 24, 1, 7]);
    await v.press('Nhờ máy chấm');
    assert.equal(await text(v, '.note'), 'Tới đây bạn chưa đặt sai quân nào.');
    await put([13, 19]);
    await v.press('Nhờ máy chấm');
    assert.match(await text(v, '.note'), /^Quân sai đầu tiên là quân thứ \d+,/);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    const k = Number((await text(v, '.note')).match(/thứ (\d+)/)?.[1]);
    await v.press('Đi lại từ quân thứ {k}', { k });
    assert.equal(await say(), `Số quân đã đặt: ${k - 1}.`);
    assert.equal((await focused(v)).key[0], 's', 'tiêu điểm về lại bàn');
    await v.press('Máy chỉ một ô');
    assert.equal(await count(v, '.sq.good'), 1);

    await v.page.run(() => /** @type {HTMLElement} */ ([...document.querySelectorAll('.controls .seg button')].at(-1)).click());
    assert.equal(await count(v, '.board .free'), 32);
    await put([1]);
    assert.equal(await text(v, '.note'), 'Ở bàn này chỉ đặt quân vào ô trắng.');
    await put([[0, 2, 4, 6], [1, 3, 5, 7]].flatMap((x) => byDiagonals(8, x, x)));
    assert.equal(await say(), 'Kín 32 ô trắng!');
    assert.equal(await count(v, '.top-mark'), 1);
  }],

  ['ô đen cần ba ô trắng: tô nhiều nhất thì được điểm 10, hết chỗ thì máy khoanh ô sai đầu tiên và cho xoá từ đó', async (open) => {
    const v = await open({ path: '#/bai/ts10-ha-noi-2024-c4' });
    const say = () => text(v, '.status strong');
    /** @param {number[]} cells */
    const tapAll = async (cells) => {
      for (const i of cells) await v.page.click(`.board [data-k="b${i}"]`);
    };
    await tapAll([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]);
    assert.equal(await say(), 'Không thể nhiều hơn! Số ô đen: 12.');
    assert.equal(await count(v, '.top-mark'), 1);

    await v.press('Làm lại');
    await tapAll([0]);
    assert.match(await text(v, '.note'), /^Ô ở góc/);
    assert.equal(await say(), 'Số ô đen: 0.');
    await tapAll([1, 2]);
    assert.equal(await text(v, '.note'), 'Ô này chỉ kề 2 ô trắng, nên không tô đen được.');
    await tapAll([6]);
    assert.equal(await text(v, '.note'), 'Tô ô này thì ô đen viền đứt chỉ còn kề 2 ô trắng.');
    assert.equal(await count(v, '.bcell.clash'), 1);
    await tapAll([1]);
    assert.equal(await say(), 'Số ô đen: 0.', 'bấm lại thì xoá');

    await tapAll([1, 12]);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 0, 'chưa nhờ thì máy chưa chấm');
    await v.press('Nhờ máy chấm');
    assert.match(await text(v, '.note'), /^Ô sai đầu tiên là ô ở hàng 3, cột 3/);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    await v.press('Xoá từ ô bị khoanh');
    assert.equal(await say(), 'Số ô đen: 1.');
    assert.equal((await focused(v)).key[0], 'b', 'tiêu điểm về lại bàn');
    await v.press('Máy chỉ một ô');
    assert.equal(await count(v, '.bcell.good'), 1);

    await v.press('Làm lại');
    await tapAll([8, 6, 16, 18, 12, 2, 10, 14, 22]);
    assert.equal(await say(), 'Hết chỗ tô. Số ô đen: 9.');
    assert.equal(await text(v, '.status span'), 'Có cách tô được 12 ô.');
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1, 'hết chỗ thì máy tự chấm');
    await v.press('Chia khối 2×2');
    assert.equal(await count(v, '.board .block-lines'), 1);
  }],

  ['tám hộp bi: xong trong 4 lần thì được điểm 10, nhờ chấm thì máy khoanh lần sai đầu tiên và cho đi lại', async (open) => {
    const v = await open({ path: '#/bai/ts10-ha-noi-2022-c2-2' });
    const ADD = '.marble-turn > .btn';
    const say = () => text(v, '.status strong');
    const locked = () => v.page.run((sel) => /** @type {HTMLButtonElement} */ (document.querySelector(sel)).disabled, ADD);
    /** Số bi ghi dưới từng hộp. */
    const boxes = () => v.page.run(() => [...document.querySelectorAll('.board .mbox text:not(.plus)')].map((e) => Number(e.textContent)));
    /** @param {import('../web/js/puzzles/marbles.js').Turn} turn */
    const step = async (turn) => {
      for (const i of turn) await v.page.click(`.board [data-k="box-${i}"]`);
      await v.page.click(ADD);
    };
    /** Làm theo máy tính tới khi xong, trả về số lần. @param {number} n */
    const finish = async (n) => {
      const game = marblePuzzle(n);
      let x = game.start;
      let t = 0;
      for (; !inRow(x); t++) {
        const turn = game.next(x, t);
        assert.ok(turn);
        await step(turn);
        x = add(x, turn);
        assert.deepEqual(await boxes(), x);
        assert.equal(await count(v, '.board .marble'), x.reduce((a, b) => a + b));
      }
      return t;
    };

    assert.equal(await finish(8), 4);
    assert.equal(await say(), 'Xong! Số lần thêm bi: 4.');
    assert.equal(await count(v, '.top-mark'), 1);

    await v.press('Làm lại');
    await v.page.click('.board [data-k="box-0"]');
    await v.page.click('.board [data-k="box-1"]');
    await v.page.click('.board [data-k="box-0"]');
    assert.equal(await text(v, '.status span'), 'Bấm hộp sẽ nhận 1 viên.', 'bỏ chọn hộp đầu thì phần 1 viên trống lại');
    assert.equal(await locked(), true, 'chưa đủ bốn hộp');
    await v.page.click('.board [data-k="box-1"]');

    const same = [0, 1, 2, 3];
    const wrong = marblePuzzle(8).firstWrong([same, same, same]);
    await step(same);
    assert.equal((await focused(v)).key.slice(0, 3), 'box', 'thêm xong thì tiêu điểm về lại bàn');
    await v.press('Nhờ máy chấm');
    assert.match(await text(v, '.note'), /^Tới đây bạn chưa sai lần nào/);
    await step(same);
    await step(same);
    assert.equal(await count(v, '.marble-review .pen'), 0, 'chưa nhờ thì máy chưa chấm');
    await v.press('Nhờ máy chấm');
    assert.ok((await text(v, '.marble-review')).startsWith(`Lần sai đầu tiên là lần ${wrong + 1}.`));
    assert.equal(await count(v, '.marble-review .pen'), 4);
    await v.press('Đi lại từ lần {k}', { k: wrong + 1 });
    assert.equal(await say(), `Số lần thêm bi: ${wrong}.`);
    await v.press('Máy chỉ lần này');
    assert.equal(await count(v, '.mbox.good'), 4);

    await v.press('Đếm tổng số bi');
    assert.ok((await text(v, '.play')).includes(`tổng cộng ${9 * wrong} viên. Tổng của 8 số tự nhiên liên tiếp chỉ có thể là: 28, 36, 44, 52, 60, 68, …`));
    await v.press('Làm lại');
    // Bấm thẳng trong trang cho nhanh: 12 lần, mỗi lần bốn hộp rồi nút Thêm bi.
    await v.page.run((add) => {
      const click = (/** @type {string} */ sel) => document.querySelector(sel)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      for (let k = 0; k < 12; k++) for (const sel of [0, 1, 2, 3].map((i) => `.board [data-k="box-${i}"]`).concat(add)) click(sel);
    }, ADD);
    assert.equal(await say(), 'Các hộp đầy rồi, không thêm được nữa.');
    assert.equal(await count(v, '.marble-review .pen'), 4, 'hết chỗ thì máy tự chấm');

    // Chậm hơn mức ít nhất: 4 hộp, bốn lần đầu cho mỗi hộp 9 viên, rồi hai lần theo cách đúng.
    await v.page.run(() => /** @type {HTMLElement} */ (document.querySelector('.controls .seg button')).click());
    assert.deepEqual(await boxes(), [0, 0, 0, 0]);
    for (const k of [0, 2, 1, 3]) await step(same.map((i) => (i + k) % 4));
    assert.deepEqual(await boxes(), [9, 9, 9, 9]);
    await step([0, 1, 2, 3]);
    await step([1, 2, 0, 3]);
    assert.equal(await say(), 'Xong! Số lần thêm bi: 6.');
    assert.equal(await text(v, '.status span'), 'Cách nhanh nhất chỉ cần 2 lần.');
    assert.equal(await count(v, '.top-mark'), 0);
    assert.equal(await count(v, '.marble-review .pen'), 4);
  }],

  ['thay hai số bằng hiệu: gặp đủ mọi số cuối cùng thì được điểm 10', async (open) => {
    const v = await open({ path: '#/bai/hsg9-lang-son-2026-c5' });
    // Mỗi dãy là chỗ của hai ô được bấm ở từng bước; ô mới luôn đứng cuối.
    const games = {
      1: [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1]],
      3: [[0, 1], [0, 1], [0, 2], [1, 2], [0, 1]],
      5: [[0, 1], [0, 2], [0, 2], [1, 2], [0, 1]],
    };
    /** @type {string[]} */
    const seen = [];
    for (const steps of Object.values(games)) {
      if (seen.length) await v.press('Chơi lại');
      for (const pair of steps) for (const k of pair) await v.page.click(`.board [data-k="tile-${k}"]`);
      seen.push(await text(v, '.status strong'));
      if (seen.length < 3) assert.equal(await count(v, '.top-mark'), 0);
    }
    assert.deepEqual(seen, Object.keys(games).map((x) => `Số cuối cùng là ${x}.`));
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Lùi một bước');
    assert.equal(await count(v, '.top-mark'), 0, 'lùi lại thì đang chơi tiếp');
  }],

  ['tô màu các số: máy khoanh số sai đường đầu tiên, tự tô tới 28 thì được điểm 10', async (open) => {
    const v = await open({ path: '#/bai/thpt-lam-dong-2026-c5' });
    /** Tô bằng bàn phím, bắt đầu từ số 1. @param {string} colours */
    const type = async (colours) => {
      await v.page.run(() => /** @type {SVGElement} */ (document.querySelector('.board [data-k="n1"]')).focus());
      for (const [i, x] of [...colours].entries()) {
        if (i) for (const key of i % 6 ? ['ArrowRight'] : ['ArrowDown', ...Array(5).fill('ArrowLeft')]) await v.page.key(key);
        await v.page.key(String(Number(x) + 1));
      }
    };
    await type('01012');
    assert.equal(await text(v, '.status strong'), 'Đã tô liền từ 1 đến 5.');
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Số tô sai đường đầu tiên là 3\. Trước đó còn tô được tới 28;/);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    await v.press('Máy tô tiếp');
    assert.match(await text(v, '.status strong'), /xa nhất có thể/);
    assert.equal(await count(v, '.top-mark'), 0, 'máy tô thì người chơi chưa được điểm');
    await v.press('Làm lại');
    await type('0120101201202012120121201201');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Làm lại');
    await v.press('2');
    for (const n of [1, 5]) await v.page.click(`.board [data-k="n${n}"]`);
    assert.equal((await text(v, '.status strong')).replaceAll('\u00a0', ' '), '1 và 5 cùng màu mà hơn kém nhau 4 = 2².');
    assert.equal(await count(v, '.ncell.clash'), 2);
    await v.press('Máy xem giúp');
    assert.equal(await text(v, '.note'), 'Các số từ 1 đến 1 chưa sai đường: từ đó vẫn tô được tới 4.');
  }],

  ['đếm hàng đen trắng: máy bắt hàng phạm luật, không nhận khi chưa đủ, tự tìm đủ 7 hàng thì được điểm 10', async (open) => {
    const v = await open({ path: '#/bai/thpt-can-tho-2025-c5' });
    /** Tô bàn thành hàng cho trước: 1 đen, 0 trắng. @param {string} word */
    const paint = async (word) => {
      for (const [i, x] of [...word].entries())
        for (let t = 0; t < 2 && !(await count(v, `.board [data-k="b${i}"].${x === '1' ? 'black' : 'white'}`)); t++) await v.page.click(`.board [data-k="b${i}"]`);
    };
    await v.press('Ghi hàng này');
    assert.match(await text(v, '.note'), /^Còn ô chưa tô/);
    await paint('11000');
    assert.equal(await text(v, '.status strong'), 'Có 2 ô đen liền nhau.');
    assert.equal(await count(v, '.bcell.clash'), 2);
    await v.press('Ghi hàng này');
    assert.equal(await count(v, '.strip-list li'), 0);
    const words = ['10101', '10100', '10010', '01010', '01001', '00101', '00100'];
    for (const [i, word] of words.entries()) {
      await paint(word);
      await v.press('Đã đủ mọi hàng');
      assert.match(await text(v, '.note'), /^Chưa đủ/, `mới có ${i} hàng`);
      await v.press('Ghi hàng này');
      assert.equal(await count(v, '.strip-list li'), i + 1);
    }
    await v.press('Ghi hàng này');
    assert.equal(await count(v, '.strip-list li'), 7, 'ghi trùng thì không thêm');
    await v.press('Đã đủ mọi hàng');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Máy đếm tới 21 ô');
    assert.equal(await text(v, '.count-table .final .sum'), '616');
    await v.press('Làm lại');
    for (let k = 0; k < 7; k++) {
      await v.press('Chỉ một hàng còn thiếu');
      await v.press('Ghi hàng này');
    }
    await v.press('Đã đủ mọi hàng');
    assert.match(await text(v, '.status strong'), /^Đủ rồi/);
    assert.equal(await count(v, '.top-mark'), 0, 'có máy giúp thì chưa được điểm');
  }],

  ['bốc kẹo: số vừa bốc bị khoá, đi đúng hết thì được điểm 10, đổi luật thì bảng thắng/thua đổi theo', async (open) => {
    const v = await open({ path: '#/bai/ts10-ha-noi-2021-c5' });
    const solver = new Solver(makeCandyGame(5));
    /** Thế đang chơi, đọc từ hình và nút bị khoá. */
    const now = () => v.page.run(() => ({ n: document.querySelectorAll('.board .candy:not(.leaving)').length, last: Number(document.querySelector('.board .take-btn.banned')?.getAttribute('data-k')?.slice(5) ?? 0) }));
    assert.deepEqual(await now(), { n: 22, last: 0 });
    let locked = 0;
    while (!(await count(v, '.verdict'))) {
      const s = await now();
      // Kẹo còn ít hơn số vừa bốc thì không cần khoá: đằng nào cũng không bốc được.
      if (s.last) {
        locked++;
        assert.equal(await v.page.run((k) => /** @type {HTMLButtonElement} */ (document.querySelector(`.board [data-k="take-${k}"]`)).disabled, s.last), true);
        await v.page.run((i) => void [...document.querySelectorAll('.board .candy:not(.leaving)')].at(-i)?.dispatchEvent(new MouseEvent('click', { bubbles: true })), s.last);
        assert.deepEqual(await now(), s, 'bấm thẳng vào kẹo cũng không bốc được số bị cấm');
      }
      await v.page.click(`.board [data-k="take-${solver.winningMoves(s)[0]}"]`);
      await appears(v, '.verdict, .board .take-btn:not(:disabled)');
    }
    assert.ok(locked, 'có lúc nút của số máy vừa bốc bị khoá');
    assert.equal(await text(v, '.outcome'), 'Bạn thắng. Chúc mừng!');
    assert.equal(await count(v, '.top-mark'), 1);

    const lost = () => v.page.run(() => [...document.querySelectorAll('.wl-cell.lose b')].slice(0, 4).map((e) => Number(e.textContent)));
    assert.deepEqual(await lost(), [0, 7, 13, 20]);
    await choose(v, '.explore select', '3');
    assert.deepEqual(await lost(), [0, 3, 6, 7]);
    await v.press('Đổi cài đặt');
    await choose(v, '.setup select', '6');
    assert.equal(await count(v, '.board .take-btn'), 6);
    assert.deepEqual(await lost(), [0, 7, 14, 21], 'đổi luật thì bảng về lại lúc chưa có số bị cấm');
    await v.press('Hiện quy luật');
    assert.ok((await text(v, '.rule')).startsWith('Bảng lặp lại với chu kì 7.'));
  }],

  ['các chồng vở: bỏ và tách phải bằng nhau mới đi được, đi đúng hết thì được điểm 10, chơi được ý a của đề', async (open) => {
    const v = await open({ path: '#/bai/ts10-hue-2026-c5' });
    const solver = new Solver(notebooks);
    const now = () => v.page.run(() => [...document.querySelectorAll('.board .stack > b')].map((e) => Number(e.textContent)));
    const locked = () => v.page.run(() => /** @type {HTMLButtonElement} */ (document.querySelector('[data-k="go"]')).disabled);
    const pressed = () => v.page.run(() => [...document.querySelectorAll('.board [aria-pressed="true"]')].map((e) => e.getAttribute('data-k')));
    assert.deepEqual(await now(), [6, 5, 4, 3]);
    assert.equal(await locked(), true);

    await v.page.click('.board [data-k="cut-0"]');
    await v.page.click('.board [data-k="drop-1"]');
    assert.equal(await text(v, '.deck-say'), 'Chọn cách tách chồng 6 quyển.');
    assert.equal(await locked(), true, 'chưa chọn cách tách');
    await v.page.click('.board [data-k="way-0-2"]');
    assert.equal(await text(v, '.deck-say'), 'Sẵn sàng: bỏ chồng 5; tách 6\u00a0=\u00a02\u00a0+\u00a04.');
    assert.equal(await locked(), false);
    await v.page.click('.board [data-k="drop-2"]');
    assert.equal(await text(v, '.deck-say'), 'Số chồng bỏ: 2. Số chồng tách: 1. Hai số này phải bằng nhau.');
    assert.equal(await locked(), true, 'bỏ nhiều hơn tách');
    await v.page.click('.board [data-k="drop-0"]');
    assert.deepEqual(await pressed(), ['drop-0', 'drop-1', 'drop-2'], 'một chồng chỉ nhận một việc');
    for (const i of [0, 1, 2]) await v.page.click(`.board [data-k="drop-${i}"]`);
    assert.deepEqual(await pressed(), [], 'bấm lại thì thôi chọn');

    while (!(await count(v, '.verdict'))) {
      const s = await now();
      const m = solver.winningMoves(s)[0];
      /** @type {Set<number>} */
      const used = new Set();
      const at = (/** @type {number} */ x) => {
        const i = s.findIndex((y, j) => y === x && !used.has(j));
        used.add(i);
        return i;
      };
      for (const [x, a] of m.split) {
        const i = at(x);
        await v.page.click(`.board [data-k="cut-${i}"]`);
        if (x > 3) await v.page.click(`.board [data-k="way-${i}-${a}"]`);
      }
      for (const x of m.remove) await v.page.click(`.board [data-k="drop-${at(x)}"]`);
      await v.page.click('.board [data-k="go"]');
      await appears(v, '.verdict, .board .role:not(:disabled)');
    }
    assert.equal(await text(v, '.outcome'), 'Bạn thắng. Chúc mừng!');
    assert.equal(await count(v, '.top-mark'), 1);

    await v.press('Đổi cài đặt');
    await v.press('Đề thi: {a} và {b}', { a: 5, b: 5 });
    assert.deepEqual(await now(), [5, 5]);
    await v.page.click('.board [data-k="cut-0"]');
    assert.deepEqual(await pressed(), ['cut-0', 'drop-1'], 'chỉ có hai chồng thì chồng kia tự nhận việc còn lại');
    await v.press('Gợi ý');
    assert.match((await text(v, '.play .note')) ?? '', /^Thế này thua cho người đến lượt/);

    await v.press('Hiện quy luật');
    assert.equal(await count(v, '.pair.lose'), 25);
    const order = await v.page.run(() => [...document.querySelectorAll('.pairs .pair-no')].slice(1, 10).map((e) => Number(e.textContent)));
    assert.deepEqual(order, [1, 3, 5, 7, 9, 2, 4, 6, 8]);
  }],

  ['tìm tàu ngầm: hỏi đúng hết thì được điểm 10, hỏi phí thì máy khoanh lượt đầu tiên chưa tốt và cho đi lại', async (open) => {
    const v = await open({ path: '#/bai/ts10-tp-ho-chi-minh-2025-c5' });
    const ASK = '.hunt-ask > .btn';
    /** Hỏi các ô này rồi đợi lượt sau. @param {import('../web/js/puzzles/submarine.js').Cell[]} cells */
    const ask = async (cells) => {
      for (const x of cells) await v.page.click(`.board [data-k="sea-${x.r}-${x.c}"]`);
      await v.page.click(ASK);
    };
    /** Số bóng tàu trên bảng. */
    const ghosts = () => count(v, '.board .sub');
    /** Chơi theo máy tính từ thế sau các lượt đã hỏi, trả về số lượt đã hỏi thêm. @param {number} m @param {number} k @param {import('../web/js/puzzles/submarine.js').Sea[]} [asks] */
    const finish = async (m, k, asks = []) => {
      const game = hunt(m, k);
      let sea = asks.reduce((x, a) => miss(m, x, a), game.start);
      let turns = 0;
      while (!(await count(v, '.status .ok'))) {
        assert.equal(await ghosts(), allCells(m).filter((x) => has(sea, x)).length);
        const best = game.best(sea);
        assert.ok(best);
        await ask(allCells(m).filter((x) => has(best, x)));
        sea = miss(m, sea, best);
        turns++;
      }
      return turns;
    };

    assert.equal(await ghosts(), 10);
    assert.equal(await finish(5, 3), 4);
    assert.equal(await text(v, '.status strong'), 'Bắt được tàu! Số lượt: 4.');
    assert.equal(await count(v, '.top-mark'), 1);

    await v.press('Làm lại');
    const bad = [{ r: 0, c: 0 }, { r: 0, c: 2 }, { r: 0, c: 4 }];
    await v.page.click('.board [data-k="sea-0-0"]');
    assert.equal(await v.page.run((sel) => /** @type {HTMLButtonElement} */ (document.querySelector(sel)).disabled, ASK), true, 'chưa đủ 3 ô');
    await v.page.click('.board [data-k="sea-0-0"]');
    await ask(bad);
    assert.equal(hunt(5, 3).firstWrong([seaOf(bad)]), 0);
    await finish(5, 3, [seaOf(bad)]);
    assert.equal(await count(v, '.top-mark'), 0);
    assert.match((await text(v, '.hunt-review')) ?? '', /^Lượt hỏi đầu tiên chưa tốt là lượt 1\./);
    assert.equal(await count(v, '.hunt-review .pen'), 3);
    await v.press('Đi lại từ lượt {i}', { i: 1 });
    assert.equal(await ghosts(), 10);
    assert.equal(await text(v, '.status strong'), 'Lượt 1.');

    await v.press('Đề thi, câu {name}: k = {k}', { name: 'a', k: 4 });
    assert.equal(await ghosts(), 18);
    assert.equal(await finish(9, 4), 6);
    assert.equal(await count(v, '.top-mark'), 1);

    await v.press('Hiện số lượt ít nhất');
    assert.deepEqual(await v.page.run(() => [...document.querySelectorAll('.turn-table td.exam')].map((e) => Number(e.textContent))), [16, 6]);
  }],

  ['bớt đi một ước: đi đúng hết thì được điểm 10, chơi được cặp số của đề, bảng xếp lại theo quy luật', async (open) => {
    const v = await open({ path: '#/bai/ts10-ha-noi-2022-c5' });
    const solver = new Solver(divisorGame);
    /** Hai số đang có trên bảng. */
    const now = () => v.page.run(() => [...document.querySelectorAll('.board .num-tile')].map((e) => Number(e.textContent)));
    /** Đi đúng cho tới hết ván. */
    const playRight = async () => {
      while (!(await count(v, '.verdict'))) {
        const m = solver.winningMoves(await now())[0];
        await v.page.click(`.board [data-k="tile-${m.i}"]`);
        await v.page.click(`.board [data-k="way-${m.d}"]`);
        await appears(v, '.verdict, .board .take-btn:not(:disabled)');
      }
      assert.equal(await text(v, '.outcome'), 'Bạn thắng. Chúc mừng!');
      assert.equal(await count(v, '.top-mark'), 1);
    };
    assert.deepEqual(await now(), [12, 7]);
    await v.page.click('.board [data-k="tile-1"]');
    assert.equal(await count(v, '.board .take-btn'), 2, '7 chỉ có hai ước');
    await playRight();

    await v.press('Đổi cài đặt');
    await v.press('Đề thi: {a} và {b}', { a: 2022, b: 1981 });
    assert.deepEqual(await now(), [2022, 1981]);
    assert.equal(await v.page.run(() => [...document.querySelectorAll('.setup input')].map((e) => /** @type {HTMLInputElement} */ (e).value).join()), '2022,1981');
    await playRight();

    const row = () => v.page.run(() => [...document.querySelectorAll('.pairs .pair')].slice(0, 16).map((e) => (e.classList.contains('lose') ? 1 : 0)).join(''));
    assert.equal(await row(), '1010101010101010');
    await v.press('Hiện quy luật');
    assert.equal(await row(), '1111111100000000', 'tám số lẻ dồn về một phía');
    await v.press('Hiện quy luật');
    assert.equal(await row(), '1010101010101010');
  }],

  ['trò chơi thẻ: mở đầu đúng rồi chép nước thì được điểm 10, sang bộ 99 thẻ chơi tiếp được', async (open) => {
    const v = await open({ path: CARDS });
    const say = () => text(v, '.board .deck-say');
    await v.page.click('.board [data-k="c15"]');
    assert.equal(await say(), 'Giữ 15. Giờ bấm thẻ liền kề muốn bỏ.');
    assert.equal(await count(v, '.board .tcard.on'), 3, 'thẻ sắp giữ và hai thẻ bỏ được');
    await v.page.click('.board [data-k="c15"]');
    assert.equal(await count(v, '.board .tcard.on'), 0, 'bấm lại thì thôi chọn');
    await pickUp(v, 15, 16);
    await v.page.click('.board [data-k="c6"]');
    assert.equal(await say(), 'Thẻ 6 bị cấm: 6 + 15 = 21, mà thẻ 15 đang có người giữ.');
    assert.equal((await cardLog(v)).length, 2, 'bấm thẻ bị cấm thì không mất lượt');
    await v.press('Hiện thẻ ghép đôi');
    assert.equal(await text(v, '.board [data-k="c11"] small'), '→17');
    while (!(await count(v, '.verdict'))) {
      const last = (await cardLog(v)).at(-1);
      assert.ok(last);
      await pickUp(v, partner(20, last.keep), partner(20, last.drop));
    }
    assert.equal(await text(v, '.outcome'), 'Bạn thắng. Chúc mừng!');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Chơi với đủ 99 thẻ như trong đề');
    assert.equal(await count(v, '.verdict'), 0);
    assert.equal(await count(v, '.board button.tcard'), 100);
    assert.equal((await focused(v)).key, 'c1', 'tiêu điểm về bàn');
    assert.ok((await text(v, '.explore .note')).startsWith('Nước mở đầu: giữ 95, bỏ 96'));
    await pickUp(v, 95, 96);
    assert.equal((await cardLog(v)).length, 2, 'máy đáp ở bộ 99 thẻ');
  }],

  ['trò chơi thẻ: xem lại ván đánh dấu nước đã đi và nước nên đi, danh sách kéo tới nước sai', async (open) => {
    const v = await open({ path: CARDS });
    await v.press('Đổi cài đặt');
    await v.press('Hai người');
    // Hai người cùng đi bừa tới hết ván: lần nào cũng nhặt cặp cuối danh sách.
    let s = cardsStart(20);
    for (let m = cards.moves(s).at(-1); m; m = cards.moves(s).at(-1)) {
      await pickUp(v, m.keep, m.drop);
      s = cards.play(s, m);
    }
    assert.ok((await text(v, '.verdict')).includes('Nước sai đầu tiên của Người 1: nước 1, chọn giữ 20 (bỏ 19); nên giữ 15 (bỏ 16)'), await text(v, '.verdict'));
    assert.deepEqual([await count(v, '.viewer .tcard.chosen'), await count(v, '.viewer .tcard.good')], [2, 2]);
    assert.equal(await text(v, '.board .deck-say'), 'Không còn cặp nào nhặt được.');
    await v.page.run(() => /** @type {HTMLElement} */ ([...document.querySelectorAll('.advantage .touch')].at(-1)).dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await until(
      () =>
        v.page.run(() => {
          const [list, item] = ['.plies', '.plies .sel'].map((sel) => /** @type {Element} */ (document.querySelector(sel)).getBoundingClientRect());
          return item.top >= list.top && item.bottom <= list.bottom + 1;
        }),
      'danh sách kéo tới nước đang xem',
    );
  }],

  ['trò chơi thẻ trên điện thoại: thẻ đủ to, phím mũi tên theo đúng hình, bàn rộng giữ nguyên chỗ đang xem', async (open) => {
    const v = await open({ path: CARDS, phone: true });
    const tile = await v.page.run(() => {
      const b = /** @type {Element} */ (document.querySelector('.board .tcard')).getBoundingClientRect();
      return Math.min(b.width, b.height);
    });
    assert.ok(tile >= 40, `thẻ ${tile}px`);
    await v.page.run(() => /** @type {HTMLElement} */ (document.querySelector('.board [data-k="c1"]')).focus());
    for (const [key, card] of [['ArrowRight', 'c20'], ['ArrowDown', 'c19'], ['ArrowLeft', 'c2'], ['ArrowUp', 'c1']]) {
      await v.page.key(key);
      assert.equal((await focused(v)).key, card, key);
    }
    await v.press('Đổi cài đặt');
    await v.page.click('.setup .seg button', '1–100');
    const frame = () =>
      v.page.run(() => {
        const box = /** @type {Element} */ (document.querySelector('.board .scroll'));
        const [b, last] = [box.getBoundingClientRect(), document.querySelector('.board .tcard.last.keep')?.getBoundingClientRect()];
        return { left: box.scrollLeft, room: box.scrollWidth - box.clientWidth, seen: Boolean(last && last.left >= b.left && last.right <= b.right) };
      });
    const { room } = await frame();
    assert.ok(room > 50, 'bàn 99 thẻ rộng hơn màn hình');
    await v.page.run((x) => void (/** @type {Element} */ (document.querySelector('.board .scroll')).scrollLeft = x), room);
    for (const x of [45, 44]) await v.page.click(`.board [data-k="c${x}"]`);
    assert.ok(Math.abs((await frame()).left - room) < 2, 'đi xong thì bàn không nhảy về đầu');
    await appears(v, '.log li:nth-child(2)');
    await until(async () => (await frame()).seen, 'bàn kéo tới nước máy vừa đi');
  }],

  ['lan màu trên bảng số: kẹt thì giải thích, bớt dần ô tô trước tới khi còn một ô thì được điểm 10', async (open) => {
    const v = await open({ path: '#/bai/hsg9-gia-lai-2026-c5' });
    const key = provenStart(GIA_LAI);
    const other = GIA_LAI.indexOf(16);
    const cell = (/** @type {number} */ i) => `.board [data-k="${i}"]`;
    const says = (/** @type {string} */ what) => until(async () => (await text(v, '.status strong')).startsWith(what), what);
    await v.page.click(cell(other));
    await v.press('Chạy');
    await says('Màu dừng lại.');
    assert.equal(await count(v, '.top-mark'), 0);
    // Thêm ô đúng: đỏ hết nhưng thừa ô; bỏ ô thừa thì còn k = 1.
    await v.page.click(cell(key));
    await v.press('Chạy');
    await says('Cả bảng đỏ! Số ô tô trước: k = 2.');
    assert.equal(await count(v, '.top-mark'), 0);
    await v.page.click(cell(other));
    assert.ok((await text(v, '.status')).includes('Ít nhất bạn đã làm được: k = 2.'));
    await v.press('Chạy');
    await says('Cả bảng đỏ! Số ô tô trước: k = 1.');
    assert.deepEqual([await count(v, '.top-mark'), await count(v, '.scell:not(.red):not(.seed)')], [1, 0]);
    await v.press('Hiện số lớn nhất mỗi cột');
    await v.press('Máy vét cạn');
    assert.deepEqual([await count(v, '.scell.top'), await count(v, '.scell.good')], [4, 1]);
    // Bảng khác: xoá sạch lượt cũ, vẫn chỉ có một ô đúng; bảng ngẫu nhiên thì ít nhất một.
    await v.press('Bảng khác');
    assert.deepEqual([await count(v, '.scell.seed'), await count(v, '.scell.top'), await count(v, '.scell.good')], [0, 0, 0]);
    await v.press('Máy vét cạn');
    assert.equal(await count(v, '.scell.good'), 1);
    await v.press('Ngẫu nhiên');
    await v.press('Máy vét cạn');
    assert.ok((await count(v, '.scell.good')) >= 1);
  }],

  ['các câu đố còn lại: đi một bước, lùi, làm lại', async (open) => {
    const v = await open({ path: '#/bai/hsg9-lai-chau-2025-c5b' });
    for (const k of [0, 1, 2, 3]) await v.page.click(`[data-k="${k}"]`);
    await v.press('Lật ({k}/{m})', { k: 4, m: 4 });
    assert.equal(await count(v, '.coin.tails'), 4);
    await v.press('Làm lại');
    assert.equal(await count(v, '.coin.tails'), 0);

    await v.walk('#/bai/hsg9-tuyen-quang-2026-c5');
    await v.page.click('.sum-btn:not(:disabled)');
    assert.equal(await text(v, '.status strong'), 'Số bước: 1.');
    await v.press('Làm lại');
    assert.equal(await text(v, '.status strong'), 'Số bước: 0.');

    await v.walk('#/bai/hsg9-thai-nguyen-2026-b6');
    const tiles = await count(v, '.num-tile');
    for (const k of [0, 1]) await v.page.click(`[data-k="tile-${k}"]`);
    assert.equal(await count(v, '.num-tile'), tiles - 1);
    await v.press('Lùi một bước');
    assert.equal(await count(v, '.num-tile'), tiles);

    await v.walk('#/bai/hsg9-ninh-binh-2025-b5');
    await v.page.click('.board .take-btn');
    await appears(v, '.log li:nth-child(2)');
    assert.equal(await count(v, '.board .num-tile'), 3, 'hai lần tách thì bảng có ba số');
  }],

  ['điền số: máy chỉ cặp phạm luật và số sai đường đầu tiên, tự điền ít lặp nhất thì được điểm 10', async (open) => {
    const v = await open({ path: TERRAIN });
    assert.equal(await gridNow(v), '1..3........3..5');
    await typeGrid(v, '435.');
    assert.equal(await gridNow(v), '1353........3..5', 'số cho sẵn ở góc không đổi được');
    assert.equal(await text(v, '.status strong'), '1 và 3 ở hai ô chung cạnh mà hơn kém nhau 2.');
    assert.equal(await count(v, '.board .wall:not(.halo)'), 1);
    await v.page.key('Backspace');
    assert.equal(await gridNow(v), '1353........3..5', 'phím xoá ở góc cũng không');

    await v.press('Làm lại');
    await typeGrid(v, '.2.. .3..');
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Số sai đường đầu tiên là số 3 ở hàng 2, cột 2\./);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    await v.press('Máy điền tiếp');
    assert.equal((await gridNow(v)).slice(0, 2), '12', 'giữ số còn đúng đường');
    assert.equal(await text(v, '.status strong'), 'Kín bảng mà không số nào lặp quá 4 lần!');
    assert.equal(await count(v, '.top-mark'), 0, 'máy điền thì người chơi chưa được điểm');

    await v.press('Làm lại');
    await v.press('Số nào phải lặp?');
    assert.match(await text(v, '.note'), /^Hãy điền kín bảng/);
    await typeGrid(v, '.22. 2334 2334 .44.');
    assert.match(await text(v, '.status strong'), /^Đúng luật\. Lặp nhiều nhất: 6 lần/);
    assert.equal(await count(v, '.top-mark'), 0);
    await v.press('Số nào phải lặp?');
    assert.ok((await count(v, '.board .tcell.must')) >= 4);

    await v.press('Làm lại');
    await typeGrid(v, '.22. 1234 2345 .45.');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Đã tốt nhất rồi/);

    await v.press('Xem bảng 20×20');
    assert.equal(await count(v, '.map-box .tcell'), 400);
    assert.ok((await count(v, '.map-box .tcell.must')) >= 20);
    await v.press('Xem bảng 20×20');
    assert.equal(await count(v, '.map-box .tcell'), 0);
  }],

  ['mười chữ số: đếm số khác nhau ở hàng và cột, chỉ số sai đường đầu tiên, tự điền xong thì được điểm 10', async (open) => {
    const v = await open({ path: DIGITS });
    const lines = () => v.page.run(() => [...document.querySelectorAll('.board .line-count')].map((e) => e.textContent || '.').join(''));
    await typeGrid(v, '1234');
    assert.equal(await text(v, '.status strong'), 'Hàng 1 có 4 số khác nhau.');
    assert.equal(await lines(), '4....1111.');
    assert.equal(await count(v, '.board .line-count.over'), 1);
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Số sai đường đầu tiên là số 4 ở hàng 1, cột 4\./);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    await v.press('Máy điền tiếp');
    assert.equal((await gridNow(v)).slice(0, 3), '123', 'giữ các số còn đúng đường');
    assert.match(await text(v, '.status strong'), /^Kín bảng/);
    assert.equal(await count(v, '.top-mark'), 0, 'máy điền thì người chơi chưa được điểm');

    await v.press('Làm lại');
    await typeGrid(v, '11111 1');
    assert.equal(await gridNow(v), `11111${'.'.repeat(20)}`, 'mỗi số chỉ được viết 5 lần');
    assert.match(await text(v, '.note'), /^Số 1 đã đủ 5 ô\./);

    await v.press('Làm lại');
    await typeGrid(v, '55532 44121 44113 55333 42122');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Đếm hàng và cột của từng số');
    const sum = [...(await lines())].reduce((a, x) => a + Number(x), 0);
    assert.equal(await text(v, '.count-table .final td'), String(sum), 'hai cách đếm ra cùng một tổng');
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Đã tốt nhất rồi/);

    await v.press('Xem bảng 10×10');
    await v.page.click('.digit-pick button', '0');
    assert.equal(await count(v, '.map .tcell'), 100);
    assert.equal(await count(v, '.map .tcell.must'), 10);
    await v.press('Xem bảng 10×10');
    assert.equal(await count(v, '.map .tcell'), 0);
  }],

  ['nguyên tố cùng nhau: chạm góc cũng là chạm, chỉ số sai đường đầu tiên, lặp ít nhất thì được điểm 10', async (open) => {
    const v = await open({ path: COPRIME });
    await typeGrid(v, '6... .3..');
    assert.equal(await text(v, '.status strong'), '6 và 3 chạm nhau mà cùng chia hết cho 3.');
    assert.equal(await count(v, '.board .wall:not(.halo)'), 1);

    await v.press('Làm lại');
    await typeGrid(v, '13.. 57..');
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Số sai đường đầu tiên là số 7 ở hàng 2, cột 2\./);
    assert.equal(await count(v, '.board .pen:not(.halo)'), 1);
    await v.press('Máy điền tiếp');
    assert.equal((await gridNow(v)).replace(/^(..)..(.).*$/, '$1$2'), '135', 'giữ các số còn đúng đường');
    assert.equal(await text(v, '.status strong'), 'Kín bảng mà không số nào lặp quá 3 lần!');
    assert.equal(await count(v, '.top-mark'), 0, 'máy điền thì người chơi chưa được điểm');

    await v.press('Làm lại');
    await typeGrid(v, '1413 5371 1812 7351');
    assert.match(await text(v, '.status strong'), /^Đúng luật\. Lặp nhiều nhất: 6 lần/);
    assert.equal(await count(v, '.top-mark'), 0);

    await v.press('Làm lại');
    await typeGrid(v, '5175 8343 5717 4321');
    assert.equal(await count(v, '.top-mark'), 1);
    await v.press('Chia khối 2×2');
    assert.equal(await count(v, '.board .tcell.must'), 4, 'mỗi khối một số chẵn');
    await v.press('Máy xem giúp');
    assert.match(await text(v, '.note'), /^Đã tốt nhất rồi/);

    await v.press('Xem bảng 8×8');
    assert.equal(await count(v, '.map-box .tcell'), 64);
    assert.equal(await count(v, '.map-box .tcell.must'), 16);
    await v.press('Xem bảng 8×8');
    assert.equal(await count(v, '.map-box .tcell'), 0);
  }],

  ['điền số: quét chuột hay ngón tay để điền cả vệt, bảng đứng yên khi dòng trạng thái đổi', async (open) => {
    await Promise.all(
      [false, true].map(async (phone) => {
        const v = await open({ path: TERRAIN, phone });
        await v.page.click('.scale button', '2');
        const [from, to] = [await v.page.center('.board .tcell[data-k="5"]'), await v.page.center('.board .tcell[data-k="6"]')];
        const across = [0, 0.5, 1].map((k) => ({ x: from.x + k * (to.x - from.x), y: from.y }));
        await v.page.drag(across, phone);
        assert.equal(await gridNow(v), '1..3.22.....3..5');
        assert.deepEqual(await v.page.center('.board .tcell[data-k="5"]'), from, 'bảng không nhảy');
        await v.page.drag(across, phone);
        assert.equal(await gridNow(v), '1..3........3..5', 'quét lại thì xoá');
      }),
    );
  }],
];

/* ── Chạy ─────────────────────────────────────────────────── */

const started = Date.now();
const cases = CASES.filter(([name]) => name.includes(ONLY));
let failed = 0;
await withSite(async (open) => {
  await inParallel(cases, 3, async ([name, run]) => {
    /** @type {Visitor[]} */
    const visitors = [];
    const at = Date.now();
    let bad = '';
    try {
      await run(async (v = {}) => {
        const visitor = await open(v);
        visitors.push(visitor);
        return visitor;
      });
      for (const v of visitors) assert.deepEqual(v.page.errors, [], 'trang có lỗi console');
    } catch (e) {
      bad = `\n    ${(e instanceof Error ? e.message : String(e)).trim().replaceAll('\n', '\n    ')}`;
      failed++;
    }
    await Promise.all(visitors.map((v) => v.page.close()));
    console.log(`${bad ? '✗' : '✓'} ${name} (${((Date.now() - at) / 1000).toFixed(1)} giây)${bad}`);
  });
});
console.log(`\n${cases.length} ca, ${failed} ca hỏng, ${((Date.now() - started) / 1000).toFixed(0)} giây.`);
process.exit(failed ? 1 : 0);
