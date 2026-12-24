import { h, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { arrowKeys, clickable } from './keys.js';

/** @template S, M @typedef {import('./play.js').Board<S, M>} Board */
/** @typedef {import('../games/nim.js').NimMove} NimMove */
/** @typedef {import('../games/chomp.js').Cell} Cell */

/** Ghép tên lớp, bỏ các mục rỗng. @param {...(string | false | null | undefined)} names */
export const cls = (...names) => names.filter(Boolean).join(' ');

/**
 * Một viên sỏi tròn, có vệt sáng cho nổi khối.
 * @param {number} x @param {number} y @param {number} r @param {string} [state]
 */
const stone = (x, y, r, state) =>
  s('g', { class: cls('stone', state) }, s('circle', { cx: x, cy: y, r }), s('ellipse', { cx: x - r * 0.28, cy: y - r * 0.4, rx: r * 0.36, ry: r * 0.2, class: 'shine' }));

/* ── Một đống ─────────────────────────────────────────────── */

const G = 40;
const R = 15.5;
const MAX_DRAWN = 150;

/**
 * Thứ nằm trong đống: cách vẽ một viên quanh tâm (x, y), cỡ của chỗ trống khi viên đó đã bốc, và lời tả cả đống.
 * @typedef {{ draw: (x: number, y: number, state: string) => SVGElement, hole: number, label: (n: number) => string }} Piece
 */

/** @type {Piece} */
const STONE = { draw: (x, y, state) => stone(x, y, R, state), hole: R - 1, label: (n) => tr('{n} viên sỏi', { n }) };

/** Viên kẹo gói giấy: thân tròn, hai đầu giấy xoè ra. @type {Piece} */
export const CANDY = {
  draw: (x, y, state) =>
    s(
      'g',
      { class: cls('stone', 'candy', state) },
      ...[-1, 1].map((d) => s('path', { d: `M${x + d * 9} ${y}L${x + d * 18} ${y - 8.5}Q${x + d * 15} ${y} ${x + d * 18} ${y + 8.5}Z`, class: 'body' })),
      s('circle', { cx: x, cy: y, r: 11 }),
      s('ellipse', { cx: x - 3, cy: y - 4.6, rx: 4.2, ry: 2.2, class: 'shine' }),
    ),
  hole: 10,
  label: (n) => tr('{n} viên kẹo', { n }),
};

/**
 * Cách xếp đống sỏi: vị trí của từng viên, theo thứ tự ngược với thứ tự bốc (viên cuối danh sách được bốc trước).
 * @typedef {(total: number) => { w: number, h: number, at: { x: number, y: number }[] }} Layout
 */

/** Hàng mười viên, hở ra sau viên thứ năm cho dễ đếm. @type {Layout} */
const rowsOfTen = (total) => ({
  w: 10 * G + 14,
  h: Math.max(1, Math.ceil(total / 10)) * G,
  at: Array.from({ length: total }, (_, i) => ({ x: (i % 10) * G + G / 2 + (i % 10 > 4 ? 14 : 0), y: Math.floor(i / 10) * G + G / 2 })),
});

/** Tam giác 1 + 2 + 3 + …, bốc từ đỉnh xuống. @type {Layout} */
export const triangle = (total) => {
  const rows = Math.ceil((Math.sqrt(8 * total + 1) - 1) / 2);
  const at = Array.from({ length: rows }, (_, r) => Array.from({ length: r + 1 }, (_, c) => ({ x: ((rows - r) / 2 + c) * G, y: r * G * 0.88 + G / 2 })));
  return { w: rows * G, h: (rows - 1) * G * 0.88 + G, at: at.flat().slice(0, total).reverse() };
};

/**
 * Hình đống sỏi: n viên còn lại, và chỗ trống của các viên đã bốc.
 * @param {number} n @param {number} [total] @param {Layout} [layout] @param {(i: number) => string} [state] lớp CSS thêm cho viên thứ i
 * @param {Piece} [piece]
 */
export function stonesSvg(n, total = n, layout = rowsOfTen, state = () => '', piece = STONE) {
  const shown = Math.min(total, MAX_DRAWN);
  const left = Math.min(n, shown);
  const { w, h: height, at } = layout(shown);
  const svg = svgBox('svg', w, height, 1, { class: 'stones', role: 'img', 'aria-label': piece.label(n) });
  at.forEach(({ x, y }, i) => {
    if (i >= left) svg.append(s('circle', { cx: x, cy: y, r: piece.hole, class: 'hole' }));
    const extra = state(i);
    if (i < left || extra) svg.append(piece.draw(x, y, extra));
  });
  return svg;
}

/**
 * Bàn một đống sỏi, thế là số viên còn lại.
 * @param {number[]} S @param {() => number} full @param {Layout} [layout] @returns {Board<number, number>}
 */
export const pileBoard = (S, full, layout) => takeBoard(S, { full, layout, read: (n) => ({ n, banned: 0 }) });

/**
 * Bàn bốc từ một đống: hình cả đống và một nút cho mỗi số viên được bốc. Bấm thẳng vào hình cũng được.
 * @template St
 * @param {number[]} S
 * @param {{ full: () => number, read: (s: St) => { n: number, banned: number }, layout?: Layout, piece?: Piece }} opt
 *   full: số viên lúc đầu, để giữ chỗ trống của viên đã bốc; read: đọc từ thế chơi số viên còn lại và số đang bị cấm bốc (0 là không có)
 * @returns {Board<St, number>}
 */
export function takeBoard(S, { full, read, layout = rowsOfTen, piece = STONE }) {
  return {
    render(state, o) {
      const { n, banned } = read(state);
      const total = Math.max(n, full());
      const left = Math.min(n, total, MAX_DRAWN);
      const good = o.highlight?.length ? Math.min(...o.highlight) : 0;
      const gone = o.last?.move ?? 0;
      const svg = stonesSvg(n, total, layout, (i) =>
        cls(i < left && i >= left - good && 'good', i < left && o.chosen !== undefined && i >= left - o.chosen && 'chosen', o.fresh && i >= left && i < left + gone && 'leaving'),
        piece,
      );
      const pic = h('div', { class: 'pic' }, svg);
      const note = total > MAX_DRAWN ? h('p', { class: 'src' }, tr('{n} viên (hình chỉ vẽ {max} viên)', { n, max: MAX_DRAWN })) : null;
      if (o.still) return h('div', { class: 'pile' }, pic, note);

      const stones = [...svg.querySelectorAll('.stone')].slice(0, left);
      const preview = (/** @type {number} */ k) => stones.forEach((el, i) => el.classList.toggle('take', i >= left - k));
      const move = o.onMove;
      if (move)
        stones.forEach((el, i) => {
          const k = left - i;
          if (!S.includes(k) || k === banned) return;
          el.classList.add('hit');
          el.addEventListener('click', () => move(k));
          el.addEventListener('pointerenter', () => preview(k));
          el.addEventListener('pointerleave', () => preview(0));
        });
      const buttons = S.map((k) => {
        const b = h(
          'button',
          { type: 'button', class: cls('take-btn', o.highlight?.includes(k) && 'good', k === banned && 'banned'), 'data-k': `take-${k}`, disabled: !move || k > n || k === banned, onclick: () => move?.(k) },
          k === banned ? h('s', {}, tr('Bốc {n}', { n: k })) : tr('Bốc {n}', { n: k }),
          k === banned ? h('small', {}, tr('vừa bốc')) : null,
        );
        for (const type of ['pointerenter', 'focus']) b.addEventListener(type, () => preview(k));
        for (const type of ['pointerleave', 'blur']) b.addEventListener(type, () => preview(0));
        return b;
      });
      return h('div', { class: 'pile' }, pic, note, h('div', { class: 'take-row' }, ...buttons));
    },
  };
}

/* ── Nim ──────────────────────────────────────────────────── */

const COL = 78;
const PITCH = 44;

/**
 * Bàn Nim: mỗi đống là một cột sỏi; bấm một viên để bốc viên đó và mọi viên phía trên.
 * @param {() => number[]} full số viên mỗi đống lúc đầu @param {{ labels?: boolean }} [opt] labels: false thì bỏ tên đống, cho hình nhỏ
 * @returns {Board<number[], NimMove>}
 */
export const nimBoard = (full, { labels = true } = {}) => ({
  render(ps, o) {
    const start = full();
    const H = Math.max(...ps, ...start, 1);
    const svg = svgBox('svg', ps.length * COL, H * PITCH + (labels ? 30 : 0), 1, { class: 'nim', role: 'group', 'aria-label': tr('Các đống sỏi') });
    /** @type {SVGElement[]} */
    const cells = [];
    ps.forEach((n, pile) => {
      const x = pile * COL + COL / 2;
      const y = (/** @type {number} */ j) => (H - 1 - j) * PITCH + PITCH / 2;
      const good = o.highlight?.find((m) => m.pile === pile)?.take ?? 0;
      const chosen = o.chosen?.pile === pile ? o.chosen.take : 0;
      const gone = o.fresh && o.last?.move.pile === pile ? o.last.move.take : 0;
      for (let j = n; j < Math.max(start[pile] ?? 0, n + gone); j++) {
        svg.append(s('circle', { cx: x, cy: y(j), r: R - 1, class: 'hole' }));
        if (j < n + gone) svg.append(stone(x, y(j), R + 1.5, 'leaving'));
      }
      for (let j = 0; j < n; j++) {
        const take = n - j;
        const g = s(
          'g',
          { class: 'nim-cell', 'data-k': `${pile}-${j}`, 'data-r': H - 1 - j, 'data-c': pile },
          s('rect', { x: x - COL / 2 + 2, y: y(j) - PITCH / 2, width: COL - 4, height: PITCH, class: 'touch' }),
          stone(x, y(j), R + 1.5, cls(take <= good && 'good', take <= chosen && 'chosen')),
        );
        if (o.onMove) {
          const move = o.onMove;
          clickable(g, tr('Bốc {take} viên ở đống {pile}', { take, pile: pile + 1 }), () => move({ pile, take }));
          const mark = (/** @type {boolean} */ on) =>
            cells.forEach((el) => {
              const [p, i] = (el.getAttribute('data-k') ?? '').split('-').map(Number);
              if (p === pile && i >= j) el.classList.toggle('take', on);
            });
          for (const type of ['pointerenter', 'focus']) g.addEventListener(type, () => mark(true));
          for (const type of ['pointerleave', 'blur']) g.addEventListener(type, () => mark(false));
        }
        cells.push(g);
        svg.append(g);
      }
      if (labels) svg.append(s('text', { x, y: H * PITCH + 20, class: 'label' }, tr('Đống {i}: {n}', { i: pile + 1, n })));
    });
    return h('div', { class: 'pic' }, o.onMove ? arrowKeys(svg) : svg);
  },
});

/* ── Chomp ────────────────────────────────────────────────── */

const CELL = 56;

/** Đầu lâu trên ô độc, vẽ trong khung 24×24. */
const skull = (/** @type {number} */ x, /** @type {number} */ y) =>
  s(
    'g',
    { class: 'skull', transform: `translate(${x - 15} ${y - 15}) scale(1.25)` },
    s('path', { d: 'M12 2.5C7 2.5 3.8 6 3.8 10.4c0 2.7 1.2 4.6 3.1 5.8v2.6c0 .7.4 1.1 1.1 1.1h8c.7 0 1.1-.4 1.1-1.1v-2.6c1.9-1.2 3.1-3.1 3.1-5.8C20.2 6 17 2.5 12 2.5z' }),
    s('path', { class: 'dark', d: 'M8.7 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15.3 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 13.3l-1.1 2.1h2.2zM10.2 17.2h.9v2.7h-.9zM12.9 17.2h.9v2.7h-.9z' }),
  );

/**
 * Bàn Chomp: bấm một ô để ăn ô đó cùng mọi ô ở dưới và bên phải. Ô đã ăn vẽ mờ để giữ hình thanh ban đầu.
 * @param {() => number} fullCols số cột của thanh lúc đầu
 * @returns {Board<number[], Cell>}
 */
export const chompBoard = (fullCols) => ({
  render(rows, o) {
    const cols = Math.max(fullCols(), ...rows, 1);
    const svg = svgBox('svg', cols * CELL, rows.length * CELL, 1, { class: 'chomp', role: 'group', 'aria-label': tr('Thanh sô-cô-la') });
    const good = new Set((o.highlight ?? []).map((m) => `${m.r},${m.c}`));
    const box = (/** @type {number} */ r, /** @type {number} */ c, /** @type {number} */ inset, /** @type {string} */ name) =>
      s('rect', { x: c * CELL + inset, y: r * CELL + inset, width: CELL - 2 * inset, height: CELL - 2 * inset, rx: 9 - inset / 2, class: name });
    /** @type {SVGElement[]} */
    const cells = [];
    rows.forEach((len, r) => {
      const was = o.fresh ? (o.last?.before[r] ?? len) : len;
      for (let c = len; c < cols; c++) {
        svg.append(box(r, c, 3, 'eaten'));
        if (c < was) svg.append(s('g', { class: 'cell leaving', vars: { '--i': r + c - (o.last ? o.last.move.r + o.last.move.c : 0) } }, box(r, c, 2, 'base'), box(r, c, 9, 'inner')));
      }
      for (let c = 0; c < len; c++) {
        const poison = r === 0 && c === 0;
        const key = `${r},${c}`;
        const g = s(
          'g',
          {
            class: cls('cell', poison && 'poison', good.has(key) && 'good', o.chosen?.r === r && o.chosen.c === c && 'chosen'),
            'data-k': key,
            'data-r': r,
            'data-c': c,
          },
          box(r, c, 2, 'base'),
          poison ? skull(c * CELL + CELL / 2, r * CELL + CELL / 2) : box(r, c, 9, 'inner'),
        );
        if (o.onMove && !poison) {
          const move = o.onMove;
          clickable(g, tr('Ăn ô hàng {r}, cột {c}', { r: r + 1, c: c + 1 }), () => move({ r, c }));
          const mark = (/** @type {boolean} */ on) =>
            cells.forEach((el) => el.classList.toggle('take', on && Number(el.getAttribute('data-r')) >= r && Number(el.getAttribute('data-c')) >= c));
          for (const type of ['pointerenter', 'focus']) g.addEventListener(type, () => mark(true));
          for (const type of ['pointerleave', 'blur']) g.addEventListener(type, () => mark(false));
        }
        cells.push(g);
        svg.append(g);
      }
    });
    return h('div', { class: 'pic' }, o.onMove ? arrowKeys(svg) : svg);
  },
});
