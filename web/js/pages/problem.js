import { h, prose } from '../lib/dom.js';
import { loc, tr } from '../lib/i18n.js';
import { keepYears, shortSource, sourceOf } from '../problems/index.js';
import { kicker } from './home.js';

/** @typedef {import('../problems/index.js').Problem} Problem */

/** Nguồn đề: kì thi, số câu, và đã đối chiếu tới đâu. Màn hình hẹp thì gập lại, để bàn chơi không bị đẩy xuống xa. @param {Problem} p */
function sourceNote(p) {
  const src = sourceOf(p);
  if (!src) return null;
  return h(
    'details',
    { class: 'source src', open: matchMedia('(min-width: 1024px)').matches },
    h('summary', {}, tr('Nguồn: {short}', { short: shortSource(p) })),
    h('p', {}, keepYears(`${src.item}. ${src.exam}.`)),
    h(
      'p',
      {},
      src.checked === 'ban-scan' ? tr('Đã đối chiếu với đề gốc.') : tr('Mới đối chiếu với bản đánh máy lại, chưa xem đề gốc.'),
      ' ',
      h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, tr('Trang đã đối chiếu')),
      '. ',
      tr('Đề trên đây được viết lại, không chép nguyên văn.'),
    ),
  );
}

/** Link sang bài liền kề. @param {Problem | undefined} p @param {string} label @param {string} side */
const neighbour = (p, label, side) => (p ? h('a', { class: `pager-link ${side}`, href: `#/bai/${p.id}` }, h('span', { class: 'src' }, label), h('b', {}, loc(p, 'title'))) : h('span', {}));

/**
 * Trang một bài: đề và nguồn bên trái, bàn chơi bên phải (màn hình hẹp thì xếp dọc), lời giải gập bên dưới.
 * @param {Problem} p @param {Problem[]} problems các bài được hiện @param {string} home địa chỉ trang chủ, kèm bộ lọc đang dùng
 * @returns {import('../app.js').Page}
 */
export function problemPage(p, problems, home) {
  const at = problems.indexOf(p);
  const play = h('div', { class: 'play' });
  p.mount(play);
  const note = sourceOf(p)?.note;
  return {
    title: `${loc(p, 'title')} · Combina`,
    view: [
      h('p', { class: 'crumb' }, h('a', { href: home }, home === '#/' ? tr('← Tất cả bài') : tr('← Các bài đang lọc'))),
      p.status === 'nhap' ? h('p', { class: 'draft' }, tr('Bản nháp, chưa duyệt: chỉ hiện trên máy nhà, không hiện trên trang thật.')) : null,
      h('header', { class: 'page-head' }, h('p', { class: 'kicker' }, kicker(p)), h('h1', {}, loc(p, 'title'))),
      h(
        'div',
        { class: 'problem' },
        h('section', { class: 'statement' }, h('h2', {}, tr('Đề bài')), prose(loc(p, 'statement')), sourceNote(p)),
        h('section', { class: 'sheet', 'aria-label': tr('Bàn chơi') }, play),
      ),
      h(
        'details',
        { class: 'solution sheet' },
        h('summary', {}, p.kind === 'de-thi' ? tr('Lời giải') : tr('Toán đằng sau')),
        h('div', { class: 'prose' }, prose(loc(p, 'solution')), note ? h('p', { class: 'src' }, tr('Ghi chú nguồn: {note}', { note })) : null),
      ),
      h('nav', { class: 'pager', 'aria-label': tr('Bài liền kề') }, neighbour(problems[at - 1], tr('Bài trước'), 'before'), neighbour(problems[at + 1], tr('Bài tiếp'), 'after')),
    ],
  };
}
