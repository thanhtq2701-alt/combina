/**
 * Dựng DOM an toàn: mọi chữ đều đi qua text node, không bao giờ gán chuỗi HTML thô
 * (tests/site.test.js chặn việc đó), nên không có đường nào để chèn mã HTML/JS lạ vào trang.
 * Thuộc tính on* chỉ nhận hàm, không nhận chuỗi.
 */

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
  for (const block of text.trim().split(/\n\s*\n/)) {
    const lines = block.split('\n').map((l) => l.trim());
    if (lines.every((l) => l.startsWith('- '))) frag.append(h('ul', {}, ...lines.map((l) => h('li', {}, ...inline(l.slice(2))))));
    else frag.append(h('p', {}, ...inline(lines.join(' '))));
  }
  return frag;
}

/**
 * Ô nhập số nguyên, tự kẹp trong [min, max].
 * @param {number} value @param {number} min @param {number} max @param {(v: number) => void} onChange @param {string} label
 */
export function numberInput(value, min, max, onChange, label) {
  const inp = h('input', { type: 'number', min, max, value, 'aria-label': label, class: 'num', inputmode: 'numeric' });
  inp.addEventListener('change', () => {
    const v = Math.max(min, Math.min(max, Math.round(Number(inp.value) || min)));
    inp.value = String(v);
    onChange(v);
  });
  return inp;
}

/**
 * Nhóm nút chọn một.
 * @template {string} T
 * @param {[T, string][]} options @param {T} value @param {(v: T) => void} onChange
 */
export function segmented(options, value, onChange) {
  const box = h('div', { class: 'seg', role: 'radiogroup' });
  /** @param {T} cur */
  const render = (cur) =>
    clear(
      box,
      ...options.map(([v, text]) =>
        h(
          'button',
          {
            type: 'button',
            role: 'radio',
            'aria-checked': v === cur ? 'true' : 'false',
            class: v === cur ? 'on' : '',
            onclick: () => {
              render(v);
              onChange(v);
            },
          },
          text,
        ),
      ),
    );
  render(value);
  return box;
}

/** Nhãn đi kèm một điều khiển. @param {string} text @param {...Kid} kids */
export const field = (text, ...kids) => h('label', { class: 'field' }, h('span', {}, text), ...kids);
