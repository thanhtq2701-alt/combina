/**
 * Dựng DOM an toàn: mọi chữ đều đi qua text node, không bao giờ gán chuỗi HTML thô
 * (tests/site.test.js chặn việc đó), nên không có đường nào để chèn mã HTML/JS lạ vào trang.
 * Thuộc tính on* chỉ nhận hàm, không nhận chuỗi.
 * CSP chặn thuộc tính style viết thẳng trong thẻ; cần truyền số cho CSS thì dùng vars: { '--ten': giaTri }.
 */

import { tr } from './i18n.js';

/** @typedef {Node | string | number | null | undefined | false} Kid */
/** @typedef {Record<string, unknown>} Attrs */

/**
 * @template {Element} E
 * @param {E} el @param {Attrs} attrs @param {Kid[]} kids @returns {E}
 */
function apply(el, attrs, kids) {
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) {
      if (typeof v !== 'function') throw new Error(`Thuộc tính ${k} phải là hàm`); // không dịch: lỗi cho lập trình viên
      el.addEventListener(k.slice(2), /** @type {EventListener} */ (v));
    } else if (k === 'vars') {
      for (const [name, x] of Object.entries(/** @type {Record<string, string | number>} */ (v)))
        /** @type {HTMLElement} */ (/** @type {unknown} */ (el)).style.setProperty(name, String(x));
    } else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) el.append(typeof c === 'object' ? c : String(c));
  return el;
}

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag @param {Attrs} [attrs] @param {...Kid} kids
 * @returns {HTMLElementTagNameMap[K]}
 */
export const h = (tag, attrs = {}, ...kids) => apply(document.createElement(tag), attrs, kids);

/** @param {string} tag @param {Attrs} [attrs] @param {...Kid} kids @returns {SVGElement} */
export const s = (tag, attrs = {}, ...kids) =>
  apply(/** @type {SVGElement} */ (document.createElementNS('http://www.w3.org/2000/svg', tag)), attrs, kids);

/**
 * SVG có kích thước tự nhiên (px) theo viewBox nhân hệ số; CSS chỉ cho co lại khi khung hẹp.
 * @param {string} tag @param {number} w @param {number} hgt @param {number} scale @param {Attrs} [attrs] @param {...Kid} kids
 */
export const svgBox = (tag, w, hgt, scale, attrs = {}, ...kids) =>
  s(tag, { viewBox: `0 0 ${w} ${hgt}`, width: Math.round(w * scale), height: Math.round(hgt * scale), ...attrs }, ...kids);

/** @template {Element} E @param {E} el @param {...Kid} kids @returns {E} */
export function clear(el, ...kids) {
  el.replaceChildren();
  return apply(el, {}, kids);
}

/** Giữ công thức ngắn như "n = 6", "m + n", "ab/(a + b + 1)", "|a − b|", "xanh → vàng → đỏ" khỏi bị tách đôi ở cuối dòng. @param {string} text */
export const glue = (text) =>
  text
    .replace(/\b([a-z]|\d+) ([=≥≤<>≡]) (\d+)/gi, '$1\u00a0$2\u00a0$3')
    .replace(/[(|][a-z\d]+( [+−·] [a-z\d]+)+[)|]|\S+( → \S+){1,3}/gi, (part) => part.replaceAll(' ', '\u00a0'))
    .replace(/\b([a-z]) ([+−]) ([a-z]|\d+)\b/gi, '$1\u00a0$2\u00a0$3')
    .replaceAll('/(', '/\u2060(');

/**
 * Văn bản có định dạng tối thiểu, không dùng HTML: **đậm**, *nghiêng*.
 * Xuống dòng trống tách đoạn; dòng bắt đầu bằng "- " là gạch đầu dòng.
 * @param {string} text @returns {DocumentFragment}
 */
export function prose(text) {
  const frag = document.createDocumentFragment();
  /** @param {string} line */
  const inline = (line) => {
    const out = /** @type {Node[]} */ ([]);
    const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
    let last = 0;
    for (const m of line.matchAll(re)) {
      out.push(document.createTextNode(line.slice(last, m.index)));
      out.push(m[1] !== undefined ? h('strong', {}, m[1]) : h('em', {}, m[2]));
      last = (m.index ?? 0) + m[0].length;
    }
    out.push(document.createTextNode(line.slice(last)));
    return out;
  };
  for (const block of glue(text.trim()).split(/\n\s*\n/)) {
    const lines = block.split('\n').map((l) => l.trim());
    if (lines.every((l) => l.startsWith('- '))) frag.append(h('ul', {}, ...lines.map((l) => h('li', {}, ...inline(l.slice(2))))));
    else frag.append(h('p', {}, ...inline(lines.join(' '))));
  }
  return frag;
}

/**
 * Nút thường. kind: '' là nút chính, 'ghost' là nút phụ.
 * @param {string} text @param {() => void} onclick @param {'' | 'ghost'} [kind] @param {Attrs} [attrs]
 */
export const btn = (text, onclick, kind = '', attrs = {}) => h('button', { type: 'button', class: `btn ${kind}`.trim(), onclick, ...attrs }, text);

/** Dòng nhắn của máy, đọc được bằng trình đọc màn hình. Trống thì CSS thu lại, không để khoảng trắng. */
export const noteBox = () => h('p', { class: 'note', 'aria-live': 'polite' });

/** Nút bật/tắt: trạng thái nằm ở aria-pressed, CSS vẽ theo đó. @param {HTMLElement} b @param {boolean} on */
export const press = (b, on) => b.setAttribute('aria-pressed', String(on));

/**
 * Ô nhập số nguyên có nút − và +, tự kẹp trong [min, max].
 * @param {number} value @param {number} min @param {number} max @param {(v: number) => void} onChange @param {string} label
 */
export function numberInput(value, min, max, onChange, label) {
  const inp = h('input', { type: 'number', min, max, value, 'aria-label': label, class: 'num', inputmode: 'numeric' });
  let cur = value;
  /** @param {number} v */
  const set = (v) => {
    const next = Math.max(min, Math.min(max, Math.round(v)));
    inp.value = String(next);
    less.disabled = next <= min;
    more.disabled = next >= max;
    if (next === cur) return;
    cur = next;
    onChange(next);
  };
  inp.addEventListener('change', () => set(inp.value.trim() === '' ? cur : Number(inp.value) || min));
  const less = h('button', { type: 'button', class: 'step', 'aria-label': tr('{label}: bớt 1', { label }), disabled: value <= min, onclick: () => set(cur - 1) }, '−');
  const more = h('button', { type: 'button', class: 'step', 'aria-label': tr('{label}: thêm 1', { label }), disabled: value >= max, onclick: () => set(cur + 1) }, '+');
  return h('span', { class: 'stepper' }, less, inp, more);
}

/**
 * Hộp chọn một giá trị.
 * @template {string | number} T
 * @param {T[]} values @param {T} value @param {(v: T) => void} onChange @param {string} label @param {(v: T) => string} [show]
 */
export function selectBox(values, value, onChange, label, show = String) {
  const el = h('select', { 'aria-label': label }, ...values.map((v) => h('option', { value: v, selected: v === value }, show(v))));
  el.addEventListener('change', () => onChange(values[el.selectedIndex]));
  return el;
}

/**
 * Nhóm nút chọn một. Phím Tab dừng ở nút đang chọn, phím mũi tên đổi lựa chọn. Gọi set() để đổi từ bên ngoài.
 * Bấm lại lựa chọn đang có thì không báo gì, nên không làm mất ván đang chơi.
 * @template {string} T
 * @param {[T, string][]} options @param {T} value @param {(v: T) => void} onChange @param {string} label
 */
export function segmented(options, value, onChange, label) {
  const buttons = options.map(([v, text]) => h('button', { type: 'button', role: 'radio', onclick: () => choose(v) }, text));
  let now = value;
  /** @param {T} v */
  const set = (v) => {
    now = v;
    buttons.forEach((b, i) => {
      const on = options[i][0] === v;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  };
  /** @param {T} v */
  const choose = (v) => {
    if (v === now) return;
    set(v);
    onChange(v);
  };
  const box = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }, ...buttons);
  box.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const i = buttons.findIndex((b) => b === document.activeElement);
    if (!step || i < 0) return;
    e.preventDefault();
    const next = (i + step + buttons.length) % buttons.length;
    choose(options[next][0]);
    buttons[next].focus();
  });
  set(value);
  return Object.assign(box, { set });
}

let fieldCount = 0;

/**
 * Nhãn đi kèm một điều khiển. Chỉ ô nhập và hộp chọn mới gắn <label>: nếu bọc cả nhóm nút trong <label>
 * thì bấm vào chữ sẽ bấm luôn nút đầu tiên.
 * @param {string} text @param {HTMLElement} control
 */
export function field(text, control) {
  const target = control.matches('input, select') ? control : control.querySelector('input, select');
  if (!target) return h('div', { class: 'field' }, h('span', { class: 'field-name' }, text), control);
  target.id = `f${++fieldCount}`;
  return h('div', { class: 'field' }, h('label', { class: 'field-name', for: target.id }, text), control);
}
