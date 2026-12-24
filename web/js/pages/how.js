import { Match } from '../core/match.js';
import { Solver } from '../core/solver.js';
import { makePileGame, pileTable } from '../games/pile.js';
import { btn, clear, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { advantageView } from '../ui/advantage.js';
import { cls } from '../ui/boards.js';
import { scroller } from '../ui/keys.js';
import { pileTableView, wlCell } from '../ui/pileTable.js';

/** Địa chỉ mã nguồn, dùng ở trang này và ở cuối mọi trang. */
export const SOURCE_URL = 'https://github.com/thanhtq2701-alt/combina';

const S = [1, 2, 3];
const LAST = 12;

/** Một ván mẫu từ 15 viên, bạn đi trước: nước sai đầu tiên là nước 5 (tests/problems.test.js kiểm). */
export const SAMPLE = { start: 15, moves: [3, 1, 3, 2, 1, 1, 2, 2], slip: 4 };

/** Tính từng ô từ 0 viên trở lên: mỗi lần bấm là một bước suy luận của máy. */
function backwards() {
  const t = pileTable({ S, misere: false }, LAST);
  let cur = 0;
  const row = h('div', { class: 'wl' });
  const say = h('p', { class: 'say', 'aria-live': 'polite' });
  const next = btn('', () => {
    cur = cur === LAST ? 0 : cur + 1;
    draw();
  });

  function reason() {
    if (cur === 0) return tr('Còn 0 viên: đối thủ vừa bốc viên cuối cùng, nên người đến lượt thua.');
    const good = S.find((s) => s <= cur && !t[cur - s]);
    if (good !== undefined) return tr('Còn {n} viên: bốc {s} thì đối thủ gặp {m} viên, một thế thua. Vậy {n} là thế thắng.', { n: cur, s: good, m: cur - good });
    return tr('Còn {n} viên: bốc kiểu gì đối thủ cũng gặp một thế thắng. Vậy {n} là thế thua.', { n: cur });
  }

  function draw() {
    clear(row, ...t.map((win, n) => wlCell(n, n <= cur ? win : null, cls(n === cur && 'now', S.includes(cur - n) && 'seen'))));
    clear(say, reason(), cur === LAST ? h('strong', {}, ' ', tr('Các thế thua là 0, 4, 8, 12: đúng các bội của 4.')) : null);
    clear(next, cur === LAST ? tr('Xem lại từ đầu') : tr('Tính ô tiếp theo'));
  }
  draw();
  return h('div', { class: 'demo sheet' }, scroller(row), say, h('p', { class: 'actions' }, next));
}

/** Đường thế thắng của ván mẫu, với nước sai đầu tiên được khoanh đỏ. */
function firstMistake() {
  const game = makePileGame({ S, misere: false });
  const match = new Match(game, new Solver(game), SAMPLE.start);
  SAMPLE.moves.forEach((m) => match.move(m));
  const a = match.analysis();
  /** @type {[string, string]} */
  const names = [tr('Bạn'), tr('Máy')];
  const chart = advantageView(a, { names, circled: [SAMPLE.slip], describe: (i) => `${i + 1}. ${names[a.plies[i].player]}: ${game.describe(a.plies[i].move, a.plies[i].before)}` });
  return h('div', { class: 'demo sheet' }, chart.el);
}

/** Một mục: phần chữ, và ví dụ bấm được nếu có. @param {string} title @param {import('../lib/dom.js').Kid[]} text @param {HTMLElement} [demo] */
const part = (title, text, demo) => h('section', { class: cls('part', demo && 'with-demo') }, h('div', { class: 'part-text' }, h('h2', {}, title), ...text), demo);

/** Trang giải thích cách máy suy luận, kèm ví dụ bấm được. @returns {import('../app.js').Page} */
export function howPage() {
  return {
    title: tr('Máy nghĩ thế nào · Combina'),
    view: [
      h('header', { class: 'page-head' }, h('h1', {}, tr('Máy nghĩ thế nào')), h('p', { class: 'lead' }, tr('Máy ở đây không đoán và không học từ dữ liệu. Với mỗi bài, nó suy luận từ luật chơi, nên kết luận nào cũng kiểm lại được.'))),
      h(
        'div',
        { class: 'parts' },
        part(
          tr('Làm ngược từ cuối ván'),
          [
            h('p', {}, tr('Lấy trò bốc sỏi, mỗi lượt bốc 1, 2 hoặc 3 viên, ai bốc viên cuối thì thắng. Một thế là thế thắng nếu có một nước đưa đối thủ vào thế thua. Vậy biết các thế nhỏ là tính được thế lớn hơn.')),
            h('p', {}, tr('Bấm để máy tính từng ô. Viền xanh là ô đang tính, viền vàng là các ô nó nhìn lại.')),
          ],
          backwards(),
        ),
        part(
          tr('Nước sai đầu tiên'),
          [
            h('p', {}, tr('Khi cả hai đi đúng, người đang nắm thế thắng giữ được nó đến hết ván. Thế thắng chỉ đổi chủ ở nước đi sai.')),
            h('p', {}, tr('Vì vậy sau mỗi ván, máy tìm nước đầu tiên làm bạn mất thế thắng, khoanh đỏ nó, và cho bạn chơi lại từ đúng chỗ đó.')),
          ],
          firstMistake(),
        ),
        part(
          tr('Từ số nhỏ tới số trong đề'),
          [
            h('p', {}, tr('Đề thi hay hỏi với số rất lớn, như n = 2025. Máy tính các số nhỏ, tìm chu kì của bảng thắng/thua, rồi chứng minh chu kì đó lặp mãi.')),
            h('p', {}, tr('Thử với trò mỗi lượt lấy 4, 5 hoặc 7 viên, ai không lấy được nữa thì thua. Tìm quy luật trước, rồi bấm nút để máy xếp lại các ô.')),
          ],
          h('div', { class: 'demo sheet' }, pileTableView({ S: [4, 5, 7], misere: false }, { N: 43, examN: 2025 })),
        ),
        h(
          'div',
          { class: 'part-row' },
          part(tr('Câu đố một người'), [
            h('p', {}, tr('Bảng nhỏ thì máy xét hết mọi cách. Bảng lớn thì cần một lập luận.')),
            h(
              'ul',
              {},
              h('li', {}, tr('Màu đỏ lan trên bảng 3×3: có 36 cách chọn hai ô ban đầu, máy thử cả 36.')),
              h('li', {}, tr('Trò chơi đổi dấu: máy đi thử mọi thứ tự, nên biết phải mất ít nhất và nhiều nhất bao nhiêu bước.')),
              h('li', {}, tr('Tô ba màu: từ bảng 11×11 trở lên, đếm cặp ô cùng màu là đủ để chứng minh luôn có hình chữ nhật cùng màu. Bảng 10×10 thì có sẵn một cách tô tránh, nên ranh giới nằm đúng giữa 10 và 11.')),
            ),
          ]),
          part(tr('Đề lấy từ đâu'), [
            h('p', {}, tr('Mỗi bài từ đề thi trên trang được đối chiếu với bản scan đề chính thức, viết lại bằng lời khác, và ghi rõ kì thi, năm học, số câu.')),
            h('p', {}, tr('Lời giải do Combina tự viết. Đáp số và các khẳng định trong bài đều có chương trình kiểm tra lại.')),
          ]),
          part(tr('Dữ liệu và mã nguồn'), [
            h('p', {}, tr('Trang không có tài khoản, không cookie, không theo dõi. Trình duyệt của bạn chỉ nhớ một thứ: ngôn ngữ bạn chọn.')),
            h('p', {}, tr('Mã nguồn mở theo giấy phép Apache 2.0, viết bằng JavaScript thuần, không dùng gói ngoài.'), ' ', h('a', { href: SOURCE_URL, target: '_blank', rel: 'noopener noreferrer' }, tr('Xem mã nguồn trên GitHub'))),
          ]),
        ),
      ),
      h('p', { class: 'actions' }, h('a', { class: 'btn', href: '#/' }, tr('Chọn một bài để chơi'))),
    ],
  };
}
