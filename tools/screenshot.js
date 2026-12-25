// Chụp mọi trang và mọi trạng thái đáng xem vào var/shots/ (bị gitignore), rồi báo lỗi:
// lỗi console, trang hay khung bị tràn ngang, nút nhỏ hơn 40px, chữ bị cắt. Có lỗi thì thoát với mã 1.
//
// Dùng: npm run shot [-- lọc-tên-cảnh] [-- http://địa-chỉ-khác/]
// Bài mới trong web/js/problems/ tự có cảnh; chỉ thêm vào STATES khi muốn chụp một trạng thái phải bấm mới thấy.
import { mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROBLEMS } from '../web/js/problems/index.js';
import { ballPuzzle, push } from '../web/js/puzzles/balls.js';
import { byDiagonals } from '../web/js/puzzles/pieces.js';
import { allCells, has, hunt, miss, seaOf, size } from '../web/js/puzzles/submarine.js';
import { until } from './browser.js';
import { PHONE, withSite } from './site.js';

/** @typedef {import('./site.js').Visitor} Visitor */

const OUT = resolve(fileURLToPath(new URL('..', import.meta.url)), 'var', 'shots');
const args = process.argv.slice(2);
const BASE = args.find((a) => /^https?:/.test(a));
const ONLY = args.find((a) => !/^https?:/.test(a));

/* ── Các bước hay dùng ────────────────────────────────────── */

/** Bấm vào phần tử thứ i trong bàn chơi (âm là đếm từ cuối). @param {Visitor} v @param {string} selector @param {number} [i] */
const tap = (v, selector, i = 0) => v.page.run((sel, n) => void [...document.querySelectorAll(sel)].at(n)?.dispatchEvent(new MouseEvent('click', { bubbles: true })), selector, i);

/** Đi hết ván: lượt nào cũng chọn nút thứ i khớp selector. @param {Visitor} v @param {string} selector @param {number} [i] */
async function playOut(v, selector, i) {
  await until(async () => {
    if (await v.page.run(() => Boolean(document.querySelector('.verdict')))) return true;
    await tap(v, selector, i);
    return false;
  }, 'ván kết thúc', 30_000);
}

/** Tám hộp bi: chọn bốn hộp rồi thêm bi. @param {Visitor} v @param {number[]} turn */
async function addMarbles(v, turn) {
  for (const i of turn) await tap(v, '.board .mbox', i);
  await tap(v, '.marble-turn > .btn');
}

/** Trò chơi thẻ: giữ thẻ nhặt được đầu tiên, bỏ một thẻ liền kề. @param {Visitor} v */
async function pickUp(v) {
  await tap(v, '.board .tcard.free');
  await tap(v, '.board .tcard.on.drop');
}

/** Các chồng vở: tách chồng đầu tiên tách được theo cách đầu tiên, bỏ một chồng khác, chưa bấm đi. @param {Visitor} v */
async function stackMove(v) {
  await tap(v, '.board [data-k^="cut-"]:not(:disabled)');
  await tap(v, '.board .stack-ways .take-btn');
  await tap(v, '.board .stack:not(.on) [data-k^="drop-"][aria-pressed="false"]:not(:disabled)');
}

/** Điền số theo bậc: rows là các hàng của bảng, dấu chấm là để trống, ô cho sẵn thì bỏ qua. @param {Visitor} v @param {string} rows */
async function fillIn(v, rows) {
  for (const [i, x] of [...rows.replaceAll(' ', '')].entries()) {
    if (x === '.') continue;
    await tap(v, '.scale button', Number(x) - 1);
    await tap(v, '.board .tcell', i);
  }
}

/** Đổi chỗ bi: luôn đẩy hai viên ở ngoài cùng bên phải, tới khi kẹt. @param {Visitor} v */
async function pushRight(v) {
  const game = ballPuzzle(2, 4);
  for (let s = game.start, moves = game.moves(s); moves.length; moves = game.moves(s)) {
    const p = moves[moves.length - 1];
    await tap(v, `[data-k="black-${p.i}"]`);
    await tap(v, `[data-k="white-${p.j}"]`);
    s = push(s, p);
  }
}

/** @param {Visitor} v @param {string} selector @param {string} value */
const choose = (v, selector, value) =>
  v.page.run(
    (sel, x) => {
      const el = /** @type {HTMLSelectElement} */ (document.querySelector(sel));
      el.value = x;
      el.dispatchEvent(new Event('change'));
    },
    selector,
    value,
  );

/** Trạng thái phải bấm mới thấy: [tên, id bài hoặc '' cho trang chủ, các bước]. @type {[string, string, (v: Visitor) => Promise<void>][]} */
const STATES = [
  ['het-van', '', (v) => playOut(v, '.take-btn:not(:disabled)')],
  ['loc', '', async (v) => {
    await tap(v, '.filters button', 1);
    await tap(v, '.filters button', 7);
  }],
  ['loc-trong', '', async (v) => {
    await tap(v, '.filters button', 2);
    await tap(v, '.filters button', 6);
  }],
  ['thua-co-sai', 'mot-dong', (v) => playOut(v, '.take-btn:not(:disabled)')],
  ['het-van', 'nim', (v) => playOut(v, '.nim .hit')],
  ['het-van', 'hsg9-ninh-binh-2025-b5', (v) => playOut(v, '.board .take-btn:not(:disabled)')],
  ['goi-y', 'mot-dong', async (v) => {
    await v.press('Gợi ý');
    await v.press('Đổi cài đặt');
  }],
  ['quy-luat', 'mot-dong', (v) => v.press('Hiện quy luật')],
  ['quy-luat', 'ts10-hai-phong-2017', (v) => v.press('Hiện quy luật')],
  ['dang-choi', 'ts10-ha-noi-2021-c5', async (v) => {
    await v.press('Bốc {n}', { n: 2 });
    await until(async () => v.page.run(() => document.querySelectorAll('.log li').length === 2), 'máy đáp');
    await v.press('Gợi ý');
  }],
  ['het-van', 'ts10-ha-noi-2021-c5', (v) => playOut(v, '.board .take-btn:not(:disabled)')],
  ['quy-luat', 'ts10-ha-noi-2021-c5', async (v) => {
    await choose(v, '.explore select', '3');
    await v.press('Hiện quy luật');
  }],
  ['het-van', 'ts10-ha-noi-2022-c5', (v) => playOut(v, '.board .take-btn:not(:disabled)')],
  ['de-thi', 'ts10-ha-noi-2022-c5', async (v) => {
    await v.press('Đổi cài đặt');
    await v.press('Đề thi: {a} và {b}', { a: 2022, b: 2023 });
    await v.press('Gợi ý');
    await v.press('Hiện quy luật');
  }],
  ['dang-choi', 'ts10-hue-2026-c5', async (v) => {
    await v.press('Gợi ý');
    await stackMove(v);
  }],
  ['het-van', 'ts10-hue-2026-c5', async (v) => {
    await until(async () => {
      if (await v.page.run(() => Boolean(document.querySelector('.verdict')))) return true;
      if (await v.page.run(() => Boolean(document.querySelector('.board .role:not(:disabled)')))) {
        await stackMove(v);
        await tap(v, '.board [data-k="go"]:not(:disabled)');
      }
      return false;
    }, 'ván kết thúc', 30_000);
  }],
  ['sau-chong', 'ts10-hue-2026-c5', async (v) => {
    await v.press('Đổi cài đặt');
    await tap(v, '.setup .seg button', 2);
    await v.press('Hiện quy luật');
  }],
  ['dang-choi', 'ts10-tp-ho-chi-minh-2025-c5', async (v) => {
    await v.press('Đề thi, câu {name}: k = {k}', { name: 'a', k: 4 });
    for (const i of [0, 1, 2, 3]) await tap(v, '.board .sea', i);
    await tap(v, '.hunt-ask > .btn');
    await v.press('Tô bàn cờ');
    await v.press('Máy chỉ lượt này');
    await tap(v, '.board .sea.good');
    await v.press('Hiện số lượt ít nhất');
  }],
  ['cham', 'ts10-tp-ho-chi-minh-2025-c5', async (v) => {
    const game = hunt(5, 3);
    // Lượt đầu hỏi ba ô cách nhau, chưa giúp được gì; từ lượt hai thì hỏi đúng.
    let ask = seaOf([{ r: 0, c: 0 }, { r: 0, c: 2 }, { r: 0, c: 4 }]);
    for (let sea = game.start; size(sea); ask = game.best(sea) ?? ask) {
      for (const [i, x] of allCells(5).entries()) if (has(ask, x)) await tap(v, '.board .sea', i);
      await tap(v, '.hunt-ask > .btn');
      sea = miss(5, sea, ask);
    }
  }],
  ['bam-thua', 'ts10-ha-noi-2023-b4', async (v) => {
    for (const i of [1, 0, 0, 3, 5, 6]) await tap(v, `.board [data-k="h${i}"]`);
  }],
  ['hinh-2', 'ts10-ha-noi-2023-b4', async (v) => {
    await tap(v, '.controls .seg button', 2);
    for (const i of [1, 5]) await tap(v, `.board [data-k="h${i}"]`);
    await v.press('Ba cặp đối diện');
    await v.press('Nhờ máy chấm');
  }],
  ['tu-to', 'ts10-ha-noi-2023-b4', async (v) => {
    await tap(v, '.controls .seg button', 3);
    for (const i of [0, 3, 6]) await tap(v, `.hex-goal [data-k="t${i}"]`);
    await v.press('Máy chỉ bước tiếp');
  }],
  ['xong', 'ts10-ha-noi-2023-b4', async (v) => {
    for (const i of [1, 3, 5, 6]) await tap(v, `.board [data-k="h${i}"]`);
  }],
  ['cham', 'ts10-tp-ho-chi-minh-2026-c5', async (v) => {
    for (const [i, x] of [[4, 5], [0, 2], [8, 8], [2, 6], [1, 7], [3, 1]]) {
      await tap(v, '.tray button', x - 1);
      await tap(v, '.board .tcell', i);
    }
    await v.press('Nhờ máy chấm');
    await v.press('Bốn đường qua ô giữa');
  }],
  ['xong', 'ts10-tp-ho-chi-minh-2026-c5', async (v) => {
    for (const [i, x] of [2, 7, 6, 9, 5, 1, 4, 3, 8].entries()) {
      await tap(v, '.tray button', x - 1);
      await tap(v, '.board .tcell', i);
    }
  }],
  ['tong-27', 'ts10-tp-ho-chi-minh-2026-c5', async (v) => {
    for (const [i, x] of [2, 7, 6, 9, 5, 1, 4, 3, 8].entries()) {
      await tap(v, '.tray button', x - 1);
      await tap(v, '.board .tcell', i);
    }
    for (let k = 0; k < 4; k++) await v.press('Cộng 1 vào mọi ô');
  }],
  ['dang-choi', 'thpt-nghe-an-2026-b7', async (v) => {
    for (const i of [0, 6, 12, 18, 24, 1, 7, 2]) await tap(v, '.board .sq', i);
    await v.press('Đếm quân từng hàng, từng cột');
    await v.press('Máy chỉ một ô');
  }],
  ['het-cho', 'thpt-nghe-an-2026-b7', async (v) => {
    await until(async () => {
      await tap(v, '.board .sq.hit:not([aria-disabled])');
      return v.page.run(() => Boolean(document.querySelector('.status .bad')));
    }, 'hết ô hợp lệ', 30_000);
  }],
  ['xong-7x7', 'thpt-nghe-an-2026-b7', async (v) => {
    await tap(v, '.controls .seg button', 2);
    for (const i of [[0, 1, 2], [3, 4, 5, 6]].flatMap((x) => byDiagonals(7, x, x))) await tap(v, '.board .sq', i);
    await v.press('Đếm quân từng hàng, từng cột');
  }],
  ['ban-8x8', 'thpt-nghe-an-2026-b7', async (v) => {
    await tap(v, '.controls .seg button', 3);
    for (const i of [0, 9, 18, 27, 4]) await tap(v, '.board .sq', i);
  }],
  ['het-cho', 'ts10-ha-noi-2024-c4', async (v) => {
    for (const i of [8, 6, 16, 18, 12, 2, 10, 14, 22]) await tap(v, '.board .bcell', i);
    await v.press('Chia khối 2×2');
  }],
  ['pham-luat', 'ts10-ha-noi-2024-c4', async (v) => {
    for (const i of [1, 6]) await tap(v, '.board .bcell', i);
  }],
  ['xong', 'ts10-ha-noi-2024-c4', async (v) => {
    for (let i = 1; i < 25; i += 2) await tap(v, '.board .bcell', i);
  }],
  ['bang-7x7', 'ts10-ha-noi-2024-c4', async (v) => {
    await tap(v, '.controls .seg button', -1);
    await v.press('Máy chỉ một ô');
    await tap(v, '.board .bcell.good');
    await v.press('Máy chỉ một ô');
  }],
  ['dang-choi', 'ts10-ha-noi-2022-c2-2', async (v) => {
    await addMarbles(v, [0, 1, 2, 3]);
    await addMarbles(v, [4, 5, 0, 1]);
    await v.press('Đếm tổng số bi');
    for (const i of [6, 7]) await tap(v, '.board .mbox', i);
  }],
  ['may-chi', 'ts10-ha-noi-2022-c2-2', async (v) => {
    await addMarbles(v, [0, 1, 2, 3]);
    await v.press('Máy chỉ lần này');
  }],
  ['xong', 'ts10-ha-noi-2022-c2-2', async (v) => {
    for (const turn of [[6, 7, 4, 5], [3, 4, 6, 7], [0, 2, 5, 6], [2, 1, 3, 7]]) await addMarbles(v, turn);
  }],
  ['cham', 'ts10-ha-noi-2022-c2-2', async (v) => {
    for (let k = 0; k < 4; k++) await addMarbles(v, [0, 1, 2, 3]);
    await v.press('Nhờ máy chấm');
  }],
  ['hai-nguoi', 'chomp', async (v) => {
    await v.press('Đổi cài đặt');
    await v.press('Hai người');
    await playOut(v, '.chomp .hit', -1);
  }],
  ['to-ngau-nhien', 'hsg9-thanh-hoa-2025-c10', async (v) => {
    await choose(v, '.play select', '12');
    await v.press('Tô ngẫu nhiên');
    await v.press('Đếm cặp cùng màu');
  }],
  ['to-tranh', 'hsg9-thanh-hoa-2025-c10', async (v) => {
    await choose(v, '.play select', '10');
    await v.press('Máy tô tránh');
  }],
  ['vet-can', 'hsg9-can-tho-2026-c7', async (v) => {
    await tap(v, '.scell', 0);
    await tap(v, '.scell', 8);
    await v.press('Chạy');
    await v.press('Máy vét cạn');
    await until(() => v.page.run(() => document.querySelectorAll('.scell.red').length === 7), 'màu lan hết');
  }],
  ['may-giai', 'hsg9-hue-2026-c6', (v) => v.press('Máy giải')],
  ['khong-duoc', 'hsg9-hue-2026-c6', async (v) => {
    await v.press('Chỉ đèn góc');
    await v.press('Máy giải');
  }],
  ['xong', 'hsg9-hue-2026-c6', async (v) => {
    for (const i of [0, 4, 8, 12]) await tap(v, '.lamp', i);
  }],
  ['dang-choi', 'thpt-ha-tinh-2022-b4', async (v) => {
    for (const k of ['black-2', 'white-4', 'black-1', 'white-3', 'black-3']) await tap(v, `[data-k="${k}"]`);
    await v.press('Đếm bi ở hộp số lẻ');
  }],
  ['ket', 'thpt-ha-tinh-2022-b4', (v) => pushRight(v)],
  ['cap-xau', 'thpt-ha-tinh-2022-b4', async (v) => {
    for (const i of [1, 2]) await tap(v, '.play .step', i);
    await v.press('Máy chỉ bước tiếp');
  }],
  ['tam-hop', 'thpt-ha-tinh-2022-b4', async (v) => {
    for (const i of [1, 1]) await tap(v, '.play .step', i);
    await v.press('Máy chỉ bước tiếp');
  }],
  ['may-giai', 'hsg12-gia-lai-2021-c5', async (v) => {
    await tap(v, '.room', 4);
    await v.press('Máy giải');
  }],
  ['xong', 'hsg12-gia-lai-2021-c5', async (v) => {
    for (const i of [0, 1, 2, 5]) await tap(v, '.room', i);
  }],
  ['noi-phong', 'hsg12-gia-lai-2021-c5', async (v) => {
    await v.press('Nối phòng');
    await choose(v, '.play select', '8');
    for (const i of [6, 0, 3, 4, 7]) await tap(v, '.room', i);
  }],
  ['mot-chieu', 'hsg12-gia-lai-2021-c5', async (v) => {
    await v.press('Thử dây một chiều');
    await tap(v, '.room', 0);
    await v.press('Máy giải');
  }],
  ['khong-duoc', 'hsg9-lai-chau-2025-c5b', async (v) => {
    await v.press('Thử kiểu đề thi: {n} đồng, lật {m}', { n: 9, m: 4 });
    for (const i of [0, 1, 2, 3]) await tap(v, '.coin', i);
    await v.press('Lật ({k}/{m})', { k: 4, m: 4 });
    await v.press('Máy giải');
  }],
  ['xet-het', 'hsg9-tuyen-quang-2026-c5', async (v) => {
    await v.press('Hiện tổng cả bảng');
    await v.press('Máy xét hết');
  }],
  ['xong', 'hsg9-tuyen-quang-2026-c5', async (v) => {
    await v.press('Hiện tổng cả bảng');
    for (let i = 0; i < 25; i++) await tap(v, '.sum-btn:not(:disabled)');
  }],
  ['bang-8x8', 'hsg9-tuyen-quang-2026-c5', (v) => choose(v, '.play select', '8')],
  ['mot-buoc', 'hsg9-thai-nguyen-2026-b6', async (v) => {
    await tap(v, '.play .num-tile', 2);
    await tap(v, '.play .num-tile', 3);
    await v.press('Hiện 1 + 1/x');
    await v.press('Máy xét hết');
  }],
  ['mot-buoc', 'hsg9-lang-son-2026-c5', async (v) => {
    await tap(v, '.play .num-tile', 0);
    await tap(v, '.play .num-tile', 2);
    await v.press('Đánh dấu số lẻ');
    await v.press('Máy xét hết');
  }],
  ['sai-duong', 'thpt-lam-dong-2026-c5', async (v) => {
    for (const [i, times] of [1, 2, 1, 2, 3].entries()) for (let t = 0; t < times; t++) await tap(v, '.board .ncell', i);
    await v.press('Hiện màu còn dùng được');
    await v.press('Máy xem giúp');
  }],
  ['cung-mau', 'thpt-lam-dong-2026-c5', async (v) => {
    for (const i of [1, 5]) await tap(v, '.board .ncell', i);
  }],
  ['may-to', 'thpt-lam-dong-2026-c5', (v) => v.press('Máy tô tiếp')],
  ['pham-luat', 'thpt-can-tho-2025-c5', async (v) => {
    for (const i of [1, 2]) await tap(v, '.board .bcell', i);
  }],
  ['du-hang', 'thpt-can-tho-2025-c5', async (v) => {
    for (let k = 0; k < 7; k++) {
      await v.press('Chỉ một hàng còn thiếu');
      await v.press('Ghi hàng này');
    }
    await v.press('Đã đủ mọi hàng');
    await v.press('Xếp theo ô cuối');
    await v.press('Máy đếm tới 21 ô');
  }],
  ['thua-co-sai', 'thpt-binh-phuoc-2023-c4', (v) =>
    until(async () => {
      await pickUp(v);
      return v.page.run(() => Boolean(document.querySelector('.verdict')));
    }, 'ván kết thúc').then(() => undefined)],
  ['the-ghep-doi', 'thpt-binh-phuoc-2023-c4', async (v) => {
    for (const x of [15, 16]) await tap(v, `[data-k="c${x}"]`);
    await v.press('Hiện thẻ ghép đôi');
    await until(() => v.page.run(() => Boolean(document.querySelector('.log li:nth-child(2)'))), 'máy đáp');
    await tap(v, '.board .tcard.free', 3);
  }],
  ['99-the', 'thpt-binh-phuoc-2023-c4', async (v) => {
    await v.press('Đổi cài đặt');
    await v.page.click('.setup .seg button', '1–100');
    await v.press('Gợi ý');
  }],
  ['ket', 'hsg9-gia-lai-2026-c5', async (v) => {
    await tap(v, '.scell', 6);
    await v.press('Chạy');
    await until(() => v.page.run(() => Boolean(document.querySelector('.scell.red')) && !document.querySelector('.actions .btn:disabled')), 'màu dừng lại');
    await v.press('Hiện số lớn nhất mỗi cột');
  }],
  ['xong', 'hsg9-gia-lai-2026-c5', async (v) => {
    await tap(v, '.scell', 8);
    await v.press('Chạy');
    await until(() => v.page.run(() => Boolean(document.querySelector('.top-mark'))), 'cả bảng đỏ');
    await v.press('Máy vét cạn');
  }],
  ['bang-6x6', 'hsg9-gia-lai-2026-c5', async (v) => {
    await choose(v, '.play select', '6');
    await v.press('Ngẫu nhiên');
    await tap(v, '.scell', 7);
    await v.press('Chạy');
    await until(() => v.page.run(() => !document.querySelector('.actions .btn:disabled')), 'màu lan xong');
    await v.press('Máy vét cạn');
  }],
  ['pham-luat', 'hsg9-bac-ninh-2026-c5-2', (v) => fillIn(v, '.24. .1.. ..3. ....')],
  ['sai-duong', 'hsg9-bac-ninh-2026-c5-2', async (v) => {
    await fillIn(v, '.22. 233. .33. ....');
    await v.press('Máy xem giúp');
  }],
  ['chua-tot', 'hsg9-bac-ninh-2026-c5-2', async (v) => {
    await fillIn(v, '.22. 2334 2334 .44.');
    await v.press('Số nào phải lặp?');
  }],
  ['xong', 'hsg9-bac-ninh-2026-c5-2', async (v) => {
    await fillIn(v, '.22. 1234 2345 .45.');
    await v.press('Số nào phải lặp?');
  }],
  ['bang-5x5', 'hsg9-bac-ninh-2026-c5-2', async (v) => {
    await choose(v, '.play select', '5');
    await v.press('Khó');
    await v.press('Máy điền tiếp');
  }],
  ['bang-20x20', 'hsg9-bac-ninh-2026-c5-2', (v) => v.press('Xem bảng 20×20')],
  ['vuot-muc', 'thpt-tien-giang-2024-b4', async (v) => {
    await fillIn(v, '1234. 5....');
    await v.press('Máy xem giúp');
  }],
  ['xong', 'thpt-tien-giang-2024-b4', async (v) => {
    await fillIn(v, '55532 44121 44113 55333 42122');
    await v.press('Đếm hàng và cột của từng số');
  }],
  ['bang-7x7', 'thpt-tien-giang-2024-b4', async (v) => {
    await choose(v, '.play select', '7');
    await v.press('Máy điền tiếp');
  }],
  ['bang-10x10', 'thpt-tien-giang-2024-b4', (v) => v.press('Xem bảng 10×10')],
  ['pham-luat', 'hsg9-lang-son-2025-c5', (v) => fillIn(v, '63.. .4.. ..7. ....')],
  ['sai-duong', 'hsg9-lang-son-2025-c5', async (v) => {
    await fillIn(v, '13.. 57.. ...8 ....');
    await v.press('Máy xem giúp');
  }],
  ['xong', 'hsg9-lang-son-2025-c5', async (v) => {
    await fillIn(v, '5175 8343 5717 4321');
    await v.press('Chia khối 2×2');
  }],
  ['bang-6x6', 'hsg9-lang-son-2025-c5', async (v) => {
    await choose(v, '.play select', '6');
    await v.press('Máy điền tiếp');
  }],
  ['bang-8x8', 'hsg9-lang-son-2025-c5', (v) => v.press('Xem bảng 8×8')],
  ['loi-giai', 'hsg9-ninh-binh-2025-b5', (v) => v.press('Lời giải')],
];

/* ── Danh sách cảnh ───────────────────────────────────────── */

/** @typedef {{ name: string, path: string, steps?: (v: Visitor) => Promise<void> }} Scene */

/** @type {Scene[]} */
const PAGES = [
  { name: 'trang-chu', path: '#/' },
  { name: 'may-nghi-the-nao', path: '#/may-nghi-the-nao' },
  { name: 'khong-tim-thay', path: '#/bai/khong-co-bai-nay' },
  ...PROBLEMS.map((p) => ({ name: p.id, path: `#/bai/${p.id}` })),
];
/** @type {Scene[]} */
const MOMENTS = STATES.map(([state, id, steps]) => ({ name: `${id || 'trang-chu'}.${state}`, path: id ? `#/bai/${id}` : '#/', steps }));

/** Bốn kiểu xem: hai ngôn ngữ, màn hình rộng và điện thoại, bản sáng và bản tối. @type {[string, import('./site.js').Visit][]} */
const LOOKS = [
  ['vi', { lang: 'vi' }],
  ['en', { lang: 'en' }],
  ['vi-dien-thoai', { lang: 'vi', phone: true }],
  ['en-dien-thoai-toi', { lang: 'en', phone: true, dark: true }],
];

/* ── Kiểm bố cục ──────────────────────────────────────────── */

/** Những lỗi mắt hay bỏ sót. @param {Visitor} v @param {number} width */
const layoutProblems = (v, width) =>
  v.page.run((w) => {
    /** @type {string[]} */
    const out = [];
    const say = (/** @type {string} */ what, /** @type {Element} */ e) => out.push(`${what}: ${e.tagName.toLowerCase()}.${e.getAttribute('class') ?? ''} "${(e.textContent ?? '').trim().slice(0, 40)}"`);
    const shown = (/** @type {string} */ sel) => [...document.querySelectorAll(sel)].map((e) => ({ e, b: e.getBoundingClientRect() })).filter(({ b }) => b.width && b.height);
    for (const { e, b } of shown('body *')) if (b.right > w + 1 && !e.closest('.scroll, .sign-board, .shine')) say('tràn ngang', e);
    for (const box of document.querySelectorAll('.sheet, .card')) {
      const edge = box.getBoundingClientRect().right - parseFloat(getComputedStyle(box).paddingRight) + 1;
      for (const e of box.querySelectorAll('*')) if (e.getBoundingClientRect().right > edge && !e.closest('.scroll, .sign-board, svg')) say('tràn khung', e);
    }
    for (const { e } of shown('.thumb')) if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) say('hình tràn thẻ', e.nextElementSibling ?? e);
    for (const { e, b } of shown('button, .btn, select, summary, input, .nav a, .brand')) if (b.height < 40) say(`cao ${Math.round(b.height)}px`, e);
    // Sỏi thì bỏ qua: mỗi nước đã có một nút to bên dưới, bấm thẳng vào sỏi chỉ là thêm.
    for (const { e, b } of shown('.play .hit:not(.stone), .play .gcell')) if (Math.min(b.width, b.height) < 23) say(`ô bấm ${Math.round(Math.min(b.width, b.height))}px`, e);
    for (const { e } of shown('button, .btn, .tag, .kicker, .field-name, h1, h2, h3')) if (e.scrollWidth > e.clientWidth + 1) say('chữ bị cắt', e);
    return out.slice(0, 4);
  }, width);

/* ── Chạy ─────────────────────────────────────────────────── */

if (!ONLY) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const started = Date.now();
let count = 0;
let failed = 0;
await withSite(async (open) => {
  // Mỗi kiểu xem một thẻ, đi qua lần lượt các trang như người dùng thật.
  await Promise.all(
    LOOKS.map(async ([look, o]) => {
      const scenes = [...PAGES, ...MOMENTS].map((s) => ({ ...s, name: `${s.name}.${look}` })).filter((s) => !ONLY || s.name.includes(ONLY));
      if (!scenes.length) return;
      const v = await open({ still: true, ...o });
      // Máy đáp ngay, khỏi chờ khoảng nghỉ giữa hai nước (e2e.js kiểm nhịp thật).
      await v.page.run(() => {
        const wait = window.setTimeout;
        window.setTimeout = /** @type {typeof window.setTimeout} */ ((/** @type {any} */ fn) => wait(fn, 0));
      });
      for (const { name, path, steps } of scenes) {
        /** @type {string[]} */
        let bad;
        try {
          await v.walk(path);
          await steps?.(v);
          bad = [...v.page.errors, ...(await layoutProblems(v, o.phone ? PHONE.width : 1280))];
          await v.page.shot(join(OUT, `${name}.png`));
        } catch (e) {
          bad = [String(e)];
        }
        count++;
        if (bad.length) failed++;
        console.log(`${bad.length ? '✗' : '✓'} ${name}${bad.map((x) => `\n    ${x}`).join('')}`);
      }
    }),
  );
}, BASE);
console.log(`\n${count} cảnh, ${failed} cảnh có lỗi, ${((Date.now() - started) / 1000).toFixed(0)} giây. Ảnh ở var/shots/`);
process.exit(failed ? 1 : 0);
