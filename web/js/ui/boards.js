import { h, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/nim.js').NimMove} NimMove */
/** @typedef {import('../games/chomp.js').Cell} Cell */

/**
 * Biến một hình SVG thành nút bấm được bằng chuột, chạm và bàn phím.
 * @param {SVGElement} el @param {string} label @param {() => void} fn
 */
export function clickable(el, label, fn) {
  el.setAttribute('tabindex', '0');
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', label);
  el.classList.add('hit');
  el.addEventListener('click', fn);
  el.addEventListener('keydown', (e) => {
    const k = /** @type {KeyboardEvent} */ (e).key;
    if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      fn();
    }
  });
  return el;
}

const PER_ROW = 15;
const GAP = 22;
const MAX_DRAWN = 150;

/** Hình đống sỏi (chỉ hình, không nút). @param {number} n @param {number} [taking] số viên cuối đang định bốc */
export function stonesSvg(n, taking = 0) {
  const shown = Math.min(n, MAX_DRAWN);
  const rows = Math.max(1, Math.ceil(shown / PER_ROW));
  const svg = svgBox('svg', PER_ROW * GAP + 8, rows * GAP + 8, 1.5, {
    class: 'stones',
    role: 'img',
    'aria-label': tr('{n} viên sỏi', { n }),
  });
  for (let i = 0; i < shown; i++) {
    const cls = i >= shown - taking ? 'stone take' : 'stone';
    svg.append(s('circle', { cx: 15 + (i % PER_ROW) * GAP, cy: 15 + Math.floor(i / PER_ROW) * GAP, r: 9, class: cls }));
  }
  return svg;
}

/**
 * Bàn một đống: hình đống sỏi và một nút cho mỗi số viên được bốc.
 * @param {number[]} S @returns {Board<number, number>}
 */
export function pileBoard(S) {
  return {
    render(n, o) {
      const pic = h('div', { class: 'pic' }, stonesSvg(n));
      const preview = (/** @type {number} */ k) => pic.replaceChildren(stonesSvg(n, k));
      const buttons = S.map((k) => {
        const good = o.highlight?.includes(k);
        const b = h(
          'button',
          {
            type: 'button',
            class: `take-btn${good ? ' good' : ''}`,
            disabled: !o.onMove || k > n,
            onclick: () => o.onMove?.(k),
          },
          tr('Bốc {n}', { n: k }),
        );
        b.addEventListener('pointerenter', () => preview(k));
        b.addEventListener('focus', () => preview(k));
        b.addEventListener('pointerleave', () => preview(0));
        b.addEventListener('blur', () => preview(0));
        return b;
      });
      return h(
        'div',
        { class: 'pile' },
        h('p', { class: 'count' }, n > MAX_DRAWN ? tr('{n} viên (hình chỉ vẽ {max} viên)', { n, max: MAX_DRAWN }) : tr('{n} viên', { n })),
        pic,
        h('div', { class: 'take-row' }, ...buttons),
      );
    },
  };
}

/** Bàn Nim: mỗi đống là một cột sỏi; bấm một viên để bốc viên đó và mọi viên phía trên. @type {Board<number[], NimMove>} */
export const nimBoard = {
  render(ps, o) {
    const H = Math.max(...ps, 1);
    const W = ps.length;
    const svg = svgBox('svg', W * 60, H * 26 + 34, 1.3, { class: 'nim', role: 'group', 'aria-label': tr('Các đống sỏi') });
    const good = new Set((o.highlight ?? []).map((m) => `${m.pile}:${m.take}`));
    ps.forEach((n, i) => {
      const x = i * 60 + 30;
      svg.append(s('text', { x, y: H * 26 + 26, class: 'label' }, tr('Đống {i}: {n}', { i: i + 1, n })));
      for (let j = 0; j < n; j++) {
        const take = n - j;
        const c = s('circle', {
          cx: x,
          cy: H * 26 - j * 26,
          r: 11,
          class: `stone${good.has(`${i}:${take}`) ? ' good' : ''}`,
          'data-pile': i,
          'data-j': j,
        });
        if (o.onMove) {
          const fn = o.onMove;
          clickable(c, tr('Bốc {take} viên ở đống {pile}', { take, pile: i + 1 }), () => fn({ pile: i, take }));
          const mark = (/** @type {boolean} */ on) =>
            svg.querySelectorAll(`circle[data-pile="${i}"]`).forEach((el) => {
              el.classList.toggle('take', on && Number(el.getAttribute('data-j')) >= j);
            });
          c.addEventListener('pointerenter', () => mark(true));
          c.addEventListener('pointerleave', () => mark(false));
          c.addEventListener('focus', () => mark(true));
          c.addEventListener('blur', () => mark(false));
        }
        svg.append(c);
      }
    });
    return h('div', { class: 'pic' }, svg);
  },
};

const CELL = 40;

/**
 * Bàn Chomp: bấm một ô để ăn ô đó cùng mọi ô ở dưới và bên phải. Ô đã ăn vẽ mờ để giữ hình thanh ban đầu.
 * @param {() => number} fullCols số cột của thanh lúc đầu
 * @returns {Board<number[], Cell>}
 */
export const chompBoard = (fullCols) => ({
  render(rows, o) {
    const cols = Math.max(fullCols(), ...rows, 1);
    const svg = svgBox('svg', cols * CELL + 4, rows.length * CELL + 4, 1.4, {
      class: 'chomp',
      role: 'group',
      'aria-label': tr('Thanh sô-cô-la'),
    });
    const good = new Set((o.highlight ?? []).map((m) => `${m.r},${m.c}`));
    /** @type {SVGElement[]} */
    const cells = [];
    rows.forEach((len, r) => {
      for (let c = len; c < cols; c++)
        svg.append(s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 4, height: CELL - 4, rx: 5, class: 'eaten' }));
      for (let c = 0; c < len; c++) {
        const poison = r === 0 && c === 0;
        const g = s(
          'g',
          { 'data-r': r, 'data-c': c, class: `cell${poison ? ' poison' : ''}${good.has(`${r},${c}`) ? ' good' : ''}` },
          s('rect', { x: c * CELL + 3, y: r * CELL + 3, width: CELL - 4, height: CELL - 4, rx: 5 }),
          poison ? s('text', { x: c * CELL + CELL / 2 + 1, y: r * CELL + CELL / 2 + 7, class: 'skull' }, '☠') : null,
        );
        if (o.onMove && !poison) {
          const fn = o.onMove;
          clickable(g, tr('Ăn ô hàng {r}, cột {c}', { r: r + 1, c: c + 1 }), () => fn({ r, c }));
          const mark = (/** @type {boolean} */ on) =>
            cells.forEach((el) =>
              el.classList.toggle('bite', on && Number(el.getAttribute('data-r')) >= r && Number(el.getAttribute('data-c')) >= c),
            );
          g.addEventListener('pointerenter', () => mark(true));
          g.addEventListener('pointerleave', () => mark(false));
          g.addEventListener('focus', () => mark(true));
          g.addEventListener('blur', () => mark(false));
        }
        cells.push(g);
        svg.append(g);
      }
    });
    return h('div', { class: 'pic' }, svg);
  },
});
