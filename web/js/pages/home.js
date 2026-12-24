import { makePileGame } from '../games/pile.js';
import { btn, clear, field, glue, h, segmented } from '../lib/dom.js';
import { ALL_KINDS, ALL_LEVELS, isFiltering, matches } from '../lib/filter.js';
import { loc, tr } from '../lib/i18n.js';
import { dotted, shortSource } from '../problems/index.js';
import { pileBoard, triangle } from '../ui/boards.js';
import { mountPlay } from '../ui/play.js';

/** @typedef {import('../problems/index.js').Problem} Problem */
/** @typedef {import('../lib/filter.js').Filter} Filter */

/** Ván chơi thử ở đầu trang: 15 viên, mỗi lượt bốc 1 đến 3 (thế thắng cho người đi trước; tests/problems.test.js kiểm). */
export const TRIAL = { n: 15, S: [1, 2, 3] };

/** "Trò chơi · Lớp 9 · HSG cấp tỉnh" @param {Problem} p */
export const kicker = (p) => dotted([loc(p, 'type'), loc(p, 'grade')]);

/** @param {Problem} p */
function card(p) {
  const from = shortSource(p);
  return h(
    'a',
    { class: 'card', href: `#/bai/${p.id}` },
    h('div', { class: 'thumb', 'aria-hidden': 'true' }, p.thumb()),
    h(
      'div',
      { class: 'card-body' },
      h('p', { class: 'kicker' }, kicker(p), p.status === 'nhap' ? h('span', { class: 'draft-tag' }, tr('nháp')) : null),
      h('h3', {}, loc(p, 'title')),
      h('p', {}, glue(loc(p, 'blurb'))),
      from ? h('p', { class: 'src' }, from) : null,
    ),
  );
}

/** Ván chơi thử: đủ để thấy máy khoanh nước sai đầu tiên, chưa cần chọn bài nào. */
function trial() {
  const game = makePileGame({ S: TRIAL.S, misere: false });
  const box = h('div', { class: 'play' });
  mountPlay(box, {
    game,
    board: pileBoard(TRIAL.S, () => TRIAL.n, triangle),
    start: () => TRIAL.n,
    status: (n) => tr('Còn {n} viên', { n }),
    compact: true,
    more: () => h('p', { class: 'src' }, h('a', { href: '#/bai/mot-dong' }, tr('Bản đầy đủ: đổi số viên, đổi luật, xem bảng thắng/thua'))),
  });
  return h(
    'section',
    { class: 'trial sheet', 'aria-label': tr('Chơi thử một ván') },
    h('p', { class: 'trial-rule' }, h('strong', {}, tr('Chơi thử một ván.')), ' ', tr('Mỗi lượt bốc 1, 2 hoặc 3 viên. Ai bốc viên cuối cùng thì thắng.')),
    box,
  );
}

/** Tên các nhóm trên nút lọc. */
const KIND_NAMES = { 'tat-ca': () => tr('Tất cả'), 'tro-choi': () => tr('Trò chơi'), 'bien-doi': () => tr('Biến đổi'), 'to-dem': () => tr('Tô, điền, đếm') };
const LEVEL_NAMES = { 'tat-ca': () => tr('Tất cả'), 'lop-9': () => tr('Lớp 9'), 'vao-10': () => tr('Vào lớp 10'), thpt: () => tr('THPT') };

/**
 * Danh sách bài kèm bộ lọc. Lọc chỉ ẩn, hiện các thẻ đã dựng, nên ván chơi thử ở đầu trang không bị mất.
 * @param {Problem[]} problems @param {Filter} filter @param {(f: Filter) => void} onFilter
 */
function shelves(problems, filter, onFilter) {
  let now = filter;
  const cards = new Map(problems.map((p) => [p, card(p)]));
  /** @param {string} title @param {Problem['kind']} kind */
  const shelf = (title, kind) => {
    const mine = problems.filter((p) => p.kind === kind);
    return { mine, el: h('section', { class: 'shelf' }, h('h2', {}, title), h('div', { class: 'grid' }, ...mine.map((p) => cards.get(p)))) };
  };
  const all = [shelf(tr('Từ đề thi'), 'de-thi'), shelf(tr('Kinh điển'), 'kinh-dien')];

  const kinds = segmented(ALL_KINDS.map((k) => [k, KIND_NAMES[k]()]), now.kind, (kind) => pick({ ...now, kind }), tr('Dạng bài'));
  const levels = segmented(ALL_LEVELS.map((l) => [l, LEVEL_NAMES[l]()]), now.level, (level) => pick({ ...now, level }), tr('Cấp thi'));
  const found = h('span', { 'aria-live': 'polite' });
  const allBtn = btn(tr('Bỏ lọc'), () => {
    pick({ kind: 'tat-ca', level: 'tat-ca' });
    // Nút này vừa biến mất: đưa tiêu điểm về nhóm nút ngay phía trên.
    /** @type {HTMLElement | null} */ (kinds.querySelector('[tabindex="0"]'))?.focus();
  }, 'ghost');

  /** @param {Filter} f */
  function pick(f) {
    now = f;
    kinds.set(f.kind);
    levels.set(f.level);
    draw();
    onFilter(f);
  }

  /** @param {Filter} f */
  const count = (f) => problems.filter((p) => matches(p, f)).length;

  function draw() {
    // Số trên mỗi nút là số bài sẽ thấy nếu bấm nút đó, tính cả lựa chọn ở hàng kia.
    ALL_KINDS.forEach((kind, i) => clear(kinds.children[i], `${KIND_NAMES[kind]()} (${count({ ...now, kind })})`));
    ALL_LEVELS.forEach((level, i) => clear(levels.children[i], `${LEVEL_NAMES[level]()} (${count({ ...now, level })})`));
    cards.forEach((el, p) => (el.hidden = !matches(p, now)));
    all.forEach(({ mine, el }) => (el.hidden = !mine.some((p) => matches(p, now))));
    const n = count(now);
    clear(found, n ? tr('Đang hiện {n}/{all} bài.', { n, all: problems.length }) : tr('Chưa có bài nào thuộc cả hai nhóm này.'));
    allBtn.hidden = !isFiltering(now);
  }
  draw();
  return h(
    'div',
    { class: 'shelves' },
    h('section', { class: 'filters', 'aria-label': tr('Lọc bài') }, h('div', { class: 'field-row' }, field(tr('Dạng bài'), kinds), field(tr('Cấp thi'), levels)), h('p', { class: 'found' }, found, allBtn)),
    ...all.map((x) => x.el),
  );
}

/**
 * @param {Problem[]} problems các bài được hiện @param {Filter} filter bộ lọc đọc từ địa chỉ
 * @param {(f: Filter) => void} onFilter báo khi người xem đổi bộ lọc @returns {import('../app.js').Page}
 */
export function homePage(problems, filter, onFilter) {
  const list = shelves(problems, filter, onFilter);
  const toShelves = () => list.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return {
    title: tr('Combina · Toán tổ hợp chơi được'),
    view: [
      h(
        'section',
        { class: 'hero' },
        h(
          'div',
          { class: 'hero-text' },
          h('h1', {}, tr('Toán tổ hợp, chơi được')),
          h('p', { class: 'lead' }, tr('Bài cuối trong đề thi Toán thường là một trò chơi hay câu đố tổ hợp. Ở đây bạn chơi thử từng bài, và máy khoanh đỏ nước sai đầu tiên của bạn.')),
          h('p', { class: 'actions' }, btn(tr('Chọn một bài'), toShelves), h('a', { class: 'btn ghost', href: '#/may-nghi-the-nao' }, tr('Máy nghĩ thế nào'))),
        ),
        trial(),
      ),
      list,
    ],
  };
}
