import { notebooks } from '../games/notebooks.js';
import { btn, clear, field, h, numberInput, press, s as svg, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { keepFocus } from './keys.js';
import { pairTable } from './pairTable.js';
import { mountPlay } from './play.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/notebooks.js').StackMove} StackMove */

/** Việc làm với một chồng trong một nước: để yên, bỏ, hoặc tách ra một phần a quyển (0 là chưa chọn cách tách). @typedef {null | 'bo' | number} Role */

/* ── Hình một chồng vở ────────────────────────────────────── */

const BOOK = { w: 72, h: 9, gap: 2 };
/** Các quyển nằm hơi lệch nhau cho giống chồng vở thật. */
const SHIFT = [0, 3, -2, 1, -3, 2, 0, -1, 3];

/**
 * Chồng v quyển vở. cut là số quyển ở phần dưới khi chồng sắp tách, 0 là không tách.
 * @param {number} v @param {number} tall số quyển của chồng cao nhất, để các chồng đứng chung một mặt bàn @param {number} [cut]
 */
function stack(v, tall, cut = 0) {
  const step = BOOK.h + BOOK.gap;
  const top = 10;
  const height = tall * step + top;
  return svgBox(
    'svg',
    BOOK.w + 10,
    height,
    1,
    { class: 'books', 'aria-hidden': 'true' },
    ...Array.from({ length: v }, (_, i) => {
      const y = height - (i + 1) * step - (cut && i >= cut ? top : 0);
      const x = 5 + SHIFT[i % SHIFT.length];
      return svg('g', {}, svg('rect', { x, y, width: BOOK.w, height: BOOK.h, rx: 2 }), svg('path', { d: `M${x + 10} ${y + BOOK.h / 2}H${x + BOOK.w - 1}`, class: 'pages' }));
    }),
  );
}

/** Mỗi chồng trong s làm gì ở nước m. @param {number[]} s @param {StackMove | undefined} m @returns {Role[]} */
function rolesOf(s, m) {
  /** @type {Role[]} */
  const roles = s.map(() => null);
  /** @param {number} v @param {Role} role */
  const give = (v, role) => (roles[s.findIndex((x, i) => x === v && roles[i] === null)] = role);
  m?.split.forEach(([v, a]) => give(v, a));
  m?.remove.forEach((v) => give(v, 'bo'));
  return roles;
}

/** @param {number} v @param {Role} role */
const words = (v, role) => (role === 'bo' ? tr('bỏ đi') : role ? `${role} + ${v - role}` : '');

/** Các chồng vở, chỉ để xem. @param {number[]} s @param {StackMove} [chosen] nước đã đi @param {StackMove} [good] nước nên đi */
export function stacksView(s, chosen, good) {
  const [did, should] = [rolesOf(s, chosen), rolesOf(s, good)];
  return h(
    'div',
    { class: 'stacks still', vars: { '--cols': s.length } },
    ...s.map((v, i) =>
      h(
        'div',
        { class: 'stack' },
        stack(v, s[0]),
        h('b', {}, v),
        chosen ? h('small', { class: cls(did[i] !== null && 'chosen') }, words(v, did[i])) : null,
        good ? h('small', { class: cls(should[i] !== null && 'good') }, words(v, should[i])) : null,
      ),
    ),
  );
}

/* ── Bàn chơi ─────────────────────────────────────────────── */

/** Bàn chơi: với từng chồng bấm Bỏ hoặc Tách, chọn cách tách, rồi bấm đi. @type {Board<number[], StackMove>} */
export const notebookBoard = {
  render(s, o) {
    const { onMove } = o;
    if (o.still) {
      const same = o.highlight?.some((m) => o.chosen && notebooks.moveKey(m) === notebooks.moveKey(o.chosen));
      return stacksView(s, o.chosen, same ? undefined : o.highlight?.[0]);
    }
    const hint = rolesOf(s, o.highlight?.[0]);
    // Các chồng vừa được tách ra, để làm nổi lên một lúc.
    const born = o.fresh && o.last ? o.last.move.split.flatMap(([v, a]) => [a, v - a]) : [];
    /** @type {Role[]} */
    const roles = s.map(() => null);

    const say = h('p', { class: 'deck-say', 'aria-live': 'polite' });
    const ways = h('div', { class: 'stack-ways' });
    const go = btn(tr('Đi nước này'), () => onMove?.(move()), '', { 'data-k': 'go' });
    const cards = s.map((v, i) => {
      const at = born.indexOf(v);
      if (at >= 0) born.splice(at, 1);
      const pic = h('div', {});
      const drop = h('button', { type: 'button', class: cls('role', hint[i] === 'bo' && 'good'), 'data-k': `drop-${i}`, disabled: !onMove || s[0] === 1, onclick: () => choose(i, 'bo') }, tr('Bỏ'));
      const cut = h('button', { type: 'button', class: cls('role', typeof hint[i] === 'number' && 'good'), 'data-k': `cut-${i}`, disabled: !onMove || v < 2, onclick: () => choose(i, v < 4 ? 1 : 0) }, tr('Tách'));
      const el = h('div', { class: cls('stack', at >= 0 && 'arriving'), role: 'group', 'aria-label': tr('Chồng {i}, số vở: {v}', { i: i + 1, v }) }, pic, h('b', {}, v), h('div', { class: 'roles' }, drop, cut));
      return { el, pic, drop, cut };
    });

    const dropped = () => roles.filter((r) => r === 'bo').length;
    const parted = () => roles.filter((r) => typeof r === 'number').length;
    /** Đủ để đi: bỏ và tách bằng nhau, chồng nào cũng đã chọn cách tách. */
    const ready = () => dropped() > 0 && dropped() === parted() && !roles.includes(0);
    /** @returns {StackMove} */
    const move = () => ({
      remove: s.filter((_, i) => roles[i] === 'bo'),
      split: s.flatMap((v, i) => (typeof roles[i] === 'number' ? [/** @type {[number, number]} */ ([v, roles[i]])] : [])).sort((x, y) => y[0] - x[0] || x[1] - y[1]),
    });

    /** Bấm lại nút đang chọn thì thôi chọn. Chỉ có hai chồng thì chồng kia tự nhận việc còn lại. @param {number} i @param {Role} role */
    function choose(i, role) {
      const off = role === 'bo' ? roles[i] === 'bo' : typeof roles[i] === 'number';
      roles[i] = off ? null : role;
      if (s.length === 2) {
        const v = s[1 - i];
        roles[1 - i] = off ? null : role !== 'bo' ? 'bo' : v < 2 ? null : v < 4 ? 1 : 0;
      }
      paint();
    }

    function message() {
      if (s[0] === 1) return tr('Chồng nào cũng chỉ còn 1 quyển nên không tách được nữa.');
      if (!onMove) return '';
      if (!dropped() && !parted()) return tr('Chọn chồng để bỏ và chồng để tách, hai số lượng bằng nhau.');
      if (dropped() !== parted()) return tr('Số chồng bỏ: {a}. Số chồng tách: {b}. Hai số này phải bằng nhau.', { a: dropped(), b: parted() });
      const wait = roles.indexOf(0);
      return wait >= 0 ? tr('Chọn cách tách chồng {v} quyển.', { v: s[wait] }) : tr('Sẵn sàng: {move}.', { move: notebooks.describe(move(), s) });
    }

    function paint() {
      cards.forEach(({ el, pic, drop, cut }, i) => {
        const role = roles[i];
        clear(pic, stack(s[i], s[0], typeof role === 'number' ? role : 0));
        el.classList.toggle('gone', role === 'bo');
        el.classList.toggle('on', typeof role === 'number');
        press(drop, role === 'bo');
        press(cut, typeof role === 'number');
      });
      keepFocus(ways, () =>
        clear(
          ways,
          ...s.flatMap((v, i) => {
            if (typeof roles[i] !== 'number' || v < 4) return [];
            const name = tr('Tách chồng {v}:', { v });
            return h(
              'div',
              { class: 'take-row', role: 'group', 'aria-label': name },
              h('span', {}, name),
              ...Array.from({ length: Math.floor(v / 2) }, (_, k) => k + 1).map((a) => {
                const b = h('button', { type: 'button', class: cls('take-btn', hint[i] === a && 'good'), 'data-k': `way-${i}-${a}`, onclick: () => ((roles[i] = a), paint()) }, `${a} + ${v - a}`);
                press(b, roles[i] === a);
                return b;
              }),
            );
          }),
        ),
      );
      clear(say, message());
      go.disabled = !onMove || !ready();
    }

    paint();
    return h('div', { class: 'stack-board' }, h('div', { class: 'stacks', vars: { '--cols': s.length === 6 ? 3 : s.length } }, ...cards.map((c) => c.el)), say, ways, go);
  },
};

/* ── Cả trang bài ─────────────────────────────────────────── */

/**
 * Trò các chồng vở: chơi với máy, rồi bảng thắng/thua khi chỉ có hai chồng.
 * @param {HTMLElement} root
 * @param {{ count: string, piles: Record<string, readonly number[]>, exam: readonly number[], max: number }} opt piles: các chồng lúc đầu, ứng với từng số chồng
 */
export function mountNotebooks(root, opt) {
  let piles = [...opt.piles[opt.count]];
  const sizes = h('div', { class: 'field-row' });
  const count = segmented(Object.keys(opt.piles).map((k) => [k, k]), String(piles.length), (k) => deal(opt.piles[k]), tr('Số chồng'));
  const playBox = h('div', {});
  const sorted = () => [...piles].sort((a, b) => b - a);
  clear(
    root,
    playBox,
    h(
      'section',
      { class: 'explore' },
      h('h2', {}, tr('Bảng thắng/thua khi có hai chồng')),
      pairTable({
        N: opt.max,
        wins: (a, b) => notebooks.oracle?.([a, b]) ?? false,
        rank: (x) => (x + 1) % 2,
        intro: tr('Hàng là số vở của chồng thứ nhất, cột là số vở của chồng thứ hai. Ô có chấm là thế thua của người đến lượt. Bạn thấy quy luật gì không?'),
        label: tr('Bảng thắng thua của hai chồng, mỗi chồng từ 1 đến {N} quyển', { N: opt.max }),
        rule: [
          h('p', {}, h('strong', {}, tr('Thế thua là khi cả hai chồng có số vở lẻ.')), ' ', tr('Bảng đã xếp lại: các số lẻ đứng trước, các số chẵn đứng sau.')),
          h('p', {}, tr('Có nhiều chồng hơn thì quy luật vẫn vậy: chồng nào cũng lẻ thì người đến lượt thua, có ít nhất một chồng chẵn thì người đến lượt thắng.')),
        ],
      }),
    ),
  );
  const play = mountPlay(playBox, {
    game: notebooks,
    board: notebookBoard,
    start: sorted,
    status: (s) => tr('Số vở từng chồng: {list}', { list: s.join(', ') }),
    settings: [field(tr('Số chồng'), count), sizes, btn(tr('Đề thi: {a} và {b}', { a: opt.exam[0], b: opt.exam[1] }), () => deal(opt.exam), 'ghost')],
    summary: () => tr('Bắt đầu với các chồng {list}', { list: sorted().join(', ') }),
  });

  /** Xếp lại các chồng rồi chơi ván mới. @param {readonly number[]} next */
  function deal(next) {
    piles = [...next];
    count.set(String(piles.length));
    draw();
    play.restart();
  }

  function draw() {
    clear(
      sizes,
      ...piles.map((v, i) => {
        const name = tr('Chồng {i}', { i: i + 1 });
        return field(name, numberInput(v, 1, opt.max, (x) => ((piles[i] = x), play.restart()), name));
      }),
    );
  }
  draw();
}
