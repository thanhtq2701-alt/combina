import { h } from '../lib/dom.js';

/**
 * Bàn phím và tiêu điểm cho các bàn chơi.
 * Ô bấm được mang data-k (khoá, để tìm lại đúng ô sau khi vẽ lại bàn);
 * ô xếp thành hàng, cột mang thêm data-r, data-c (để phím mũi tên đi sang ô bên cạnh).
 */

/**
 * Biến một hình SVG thành nút bấm được bằng chuột, chạm và bàn phím.
 * @template {SVGElement} E
 * @param {E} el @param {string} label @param {() => void} fn @returns {E}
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

/** @type {Record<string, [number, number]>} */
const ARROWS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/** @param {Element} el */
const place = (el) => [Number(el.getAttribute('data-r')), Number(el.getAttribute('data-c'))];

/**
 * Bàn nhiều ô chỉ là một điểm dừng của phím Tab; phím mũi tên đi giữa các ô.
 * @template {Element} E
 * @param {E} box @param {() => boolean} [turned] bàn đang được xếp xoay, hàng thành cột và cột thành hàng @returns {E}
 */
export function arrowKeys(box, turned = () => false) {
  const cells = /** @type {SVGElement[]} */ ([...box.querySelectorAll('[data-r][tabindex]')]);
  /** @param {Element} [el] */
  const rove = (el) => cells.forEach((c) => c.setAttribute('tabindex', c === el ? '0' : '-1'));
  rove(cells[0]);
  box.addEventListener('focusin', (e) => {
    const cell = /** @type {Element} */ (e.target);
    if (cells.some((c) => c === cell)) rove(cell);
  });
  box.addEventListener('keydown', (ev) => {
    const e = /** @type {KeyboardEvent} */ (ev);
    const arrow = ARROWS[e.key];
    const from = cells.find((c) => c === document.activeElement);
    if (!arrow || !from) return;
    e.preventDefault();
    const dir = turned() ? [arrow[1], arrow[0]] : arrow;
    const [r, c] = place(from);
    let best = from;
    let least = Infinity;
    for (const cell of cells) {
      const [r2, c2] = place(cell);
      const ahead = (r2 - r) * dir[0] + (c2 - c) * dir[1];
      const aside = Math.abs(dir[0] ? c2 - c : r2 - r);
      // Đi dọc thì giữ nguyên cột; đi ngang được lệch hàng, vì các cột có thể cao thấp khác nhau.
      if (ahead <= 0 || (dir[0] && aside)) continue;
      const cost = ahead * 100 + aside;
      if (cost < least) [best, least] = [cell, cost];
    }
    best.focus();
  });
  return box;
}

/**
 * Khung cho nội dung có thể dài hơn màn hình. Chỉ khi thật sự dài hơn, khung mới là một điểm dừng của phím Tab,
 * để kéo ngang được bằng phím mũi tên.
 * @param {...import('../lib/dom.js').Kid} kids
 */
export function scroller(...kids) {
  const box = h('div', { class: 'scroll' }, ...kids);
  new ResizeObserver(() => {
    if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
    else box.removeAttribute('tabindex');
  }).observe(box);
  return box;
}

const FOCUSABLE = '[data-k][tabindex], button[data-k]:not(:disabled)';

/**
 * Đưa tiêu điểm vào bàn: ô mang khoá key, không có thì ô đầu tiên bấm được, bàn đang khoá thì chờ ở khung bàn.
 * @param {HTMLElement} box @param {string | null} [key]
 */
export function focusBoard(box, key = null) {
  const all = /** @type {HTMLElement[]} */ ([...box.querySelectorAll(FOCUSABLE)]);
  const next = all.find((x) => x.getAttribute('data-k') === key) ?? all[0];
  if (next) box.removeAttribute('data-want');
  else {
    box.setAttribute('data-want', key ?? '');
    box.tabIndex = -1;
  }
  (next ?? box).focus({ preventScroll: true });
}

/**
 * Vẽ lại bàn mà không làm rơi tiêu điểm: người dùng bàn phím vẫn đứng ở ô cũ, hoặc ở ô còn lại đầu tiên.
 * Lúc bàn tạm khoá (máy đang nghĩ) thì tiêu điểm chờ ở khung bàn, rồi quay về ô cũ khi bàn mở lại.
 * @param {HTMLElement} box @param {() => void} render
 */
export function keepFocus(box, render) {
  const el = document.activeElement;
  const inside = el && box.contains(el);
  const key = el === box ? box.getAttribute('data-want') : el?.getAttribute('data-k');
  render();
  if (inside) focusBoard(box, key ?? null);
}
