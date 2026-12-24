import { candyPeriod, candyTable, makeCandyGame } from '../games/candy.js';
import { range } from '../games/pile.js';
import { clear, field, h, numberInput, selectBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { CANDY, takeBoard } from './boards.js';
import { winTableView } from './pileTable.js';
import { mountPlay } from './play.js';

/** @typedef {import('../games/candy.js').CandyState} CandyState */

/** Số bị cấm ở một thế; 0 là không có số nào, hoặc kẹo còn ít hơn số đó nên cấm hay không cũng vậy. @param {CandyState} s */
const bannedAt = ({ n, last }) => (last <= n ? last : 0);

/**
 * Trò bốc kẹo không lặp số vừa bốc: chơi với máy, rồi bảng thắng/thua cho từng số vừa bốc.
 * @param {HTMLElement} root @param {{ k: number, n: number, kChoices: number[], nMax: number }} opt
 */
export function mountCandy(root, opt) {
  let { k, n } = opt;
  const settings = [
    field(tr('Mỗi lượt bốc từ 1 đến'), selectBox(opt.kChoices, k, (v) => ((k = v), build(true)), tr('Bốc nhiều nhất mấy viên kẹo'))),
    field(tr('Số kẹo lúc đầu'), numberInput(n, 1, opt.nMax, (v) => ((n = v), play?.restart()), tr('Số kẹo lúc đầu'))),
  ];
  const playBox = h('div', {});
  const tableBox = h('div', { class: 'explore-body' });
  clear(root, playBox, h('section', { class: 'explore' }, h('h2', {}, tr('Bảng thắng/thua')), tableBox));

  /** @type {{ restart: () => void } | undefined} */
  let play;
  /** @param {boolean} [open] giữ phần cài đặt mở và tiêu điểm ở nguyên chỗ, khi vừa đổi luật ở trong đó */
  function build(open = false) {
    const at = /** @type {HTMLElement | null} */ (document.activeElement);
    play = mountPlay(playBox, {
      game: makeCandyGame(k),
      board: takeBoard(range(1, k), { full: () => n, piece: CANDY, read: (/** @type {CandyState} */ s) => ({ n: s.n, banned: bannedAt(s) }) }),
      start: () => ({ n, last: 0 }),
      status: (s) => (bannedAt(s) ? tr('Còn {n} viên kẹo, không được bốc {k}', { n: s.n, k: s.last }) : tr('Còn {n} viên kẹo', { n: s.n })),
      settings,
      summary: () => tr('{n} viên kẹo, mỗi lượt bốc 1 đến {k}, khác số vừa bốc', { n, k }),
    });
    const setup = playBox.querySelector('details');
    if (setup) setup.open = open;
    drawTable();
    if (open) at?.focus({ preventScroll: true });
  }

  function drawTable() {
    const view = h('div', {});
    /** @param {number} last */
    const show = (last) => {
      const per = candyPeriod(k, last);
      clear(
        view,
        winTableView({
          table: (N) => candyTable(k, N).map((row) => row[last]),
          per,
          intro: (N) =>
            last
              ? tr('Thế của người đến lượt khi đối thủ vừa bốc {k}, với mọi số kẹo từ 0 đến {N}. Bạn thấy quy luật gì không?', { k: last, N })
              : tr('Thế của người đi trước, lúc chưa có số nào bị cấm, với mọi số kẹo từ 0 đến {N}. Bạn thấy quy luật gì không?', { N }),
          verdict: (win) => (win ? tr('thế thắng cho người đến lượt.') : tr('thế thua cho người đến lượt.')),
          why: per
            ? tr(
                'Vì sao chắc chắn lặp mãi: mỗi thế gồm số kẹo còn lại và số vừa bốc, và chỉ phụ thuộc vào các thế có ít hơn 1 đến {w} viên. Máy xét mọi số vừa bốc cùng lúc: các thế có từ {a} đến {b} viên giống hệt các thế có thêm {q} viên. Từ đó trở đi, hai bên được tính từ những thế giống hệt nhau nên cũng giống nhau, và cứ thế mãi.',
                { w: k, a: per.from, b: per.from + per.window - 1, q: per.full },
              )
            : '',
          unit: tr('Số viên kẹo'),
        }),
      );
    };
    clear(tableBox, field(tr('Số vừa bốc'), selectBox(range(0, k), 0, show, tr('Số vừa bốc'), (x) => (x ? String(x) : tr('chưa có')))), view);
    show(0);
  }

  build();
}
