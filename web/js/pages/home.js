import { makePileGame } from '../games/pile.js';
import { btn, glue, h } from '../lib/dom.js';
import { loc, tr } from '../lib/i18n.js';
import { dotted, shortSource } from '../problems/index.js';
import { pileBoard, triangle } from '../ui/boards.js';
import { mountPlay } from '../ui/play.js';

/** @typedef {import('../problems/index.js').Problem} Problem */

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

/** @param {string} title @param {Problem[]} problems */
const shelf = (title, problems) => (problems.length ? h('section', { class: 'shelf' }, h('h2', {}, title), h('div', { class: 'grid' }, ...problems.map(card))) : null);

/** @param {Problem[]} problems các bài được hiện @returns {import('../app.js').Page} */
export function homePage(problems) {
  const shelves = h('div', { class: 'shelves' }, shelf(tr('Từ đề thi'), problems.filter((p) => p.kind === 'de-thi')), shelf(tr('Kinh điển'), problems.filter((p) => p.kind === 'kinh-dien')));
  const toShelves = () => shelves.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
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
      shelves,
    ],
  };
}
