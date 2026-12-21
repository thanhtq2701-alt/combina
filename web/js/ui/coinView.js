import { pathToAllTails } from '../puzzles/coins.js';
import { clear, field, h, numberInput, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { clickable } from './boards.js';

const GAP = 50;
const PER_ROW = 8;

/**
 * Hình các đồng xu: N ngửa, S sấp; viền đậm là đồng đang chọn.
 * @param {boolean[]} tails @param {Set<number>} [picked] @param {(i: number) => void} [onPick]
 */
export function coinSvg(tails, picked = new Set(), onPick) {
  const cols = Math.min(PER_ROW, tails.length);
  const svg = svgBox('svg', cols * GAP + 4, Math.ceil(tails.length / PER_ROW) * GAP + 4, 1.1, { class: 'coins', role: 'group', 'aria-label': tr('Các đồng xu') });
  tails.forEach((t, i) => {
    const cx = (i % PER_ROW) * GAP + GAP / 2 + 2;
    const cy = Math.floor(i / PER_ROW) * GAP + GAP / 2 + 2;
    const on = picked.has(i);
    const el = s(
      'g',
      { class: `coin${t ? ' tails' : ''}${on ? ' good' : ''}` },
      s('circle', { cx, cy, r: 20 }),
      s('text', { x: cx, y: cy + 6 }, t ? tr('S') : tr('N')),
    );
    if (onPick) {
      const side = t ? tr('sấp') : tr('ngửa');
      clickable(el, on ? tr('Đồng {i}: {side}, đang chọn', { i: i + 1, side }) : tr('Đồng {i}: {side}', { i: i + 1, side }), () => onPick(i));
      el.setAttribute('aria-pressed', String(on));
    }
    svg.append(el);
  });
  return svg;
}

/**
 * Lật đồng xu: mỗi lượt lật đúng m đồng, cố đưa tất cả về mặt sấp.
 * @param {HTMLElement} root @param {{ n: number, m: number }} opt
 */
export function mountCoins(root, opt) {
  let { n, m } = opt;
  let tails = Array(n).fill(false);
  /** @type {Set<number>} */
  let picked = new Set();
  let turns = 0;

  const settings = h('div', { class: 'controls' });
  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const flipBtn = h('button', { type: 'button', class: 'btn', onclick: () => flip() });
  const note = h('p', { class: 'hint', 'aria-live': 'polite' });
  clear(
    root,
    settings,
    status,
    board,
    h(
      'div',
      { class: 'controls' },
      flipBtn,
      h('button', { type: 'button', class: 'btn ghost', onclick: () => reset() }, tr('Làm lại')),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => ask() }, tr('Máy giải')),
    ),
    note,
  );

  function drawSettings() {
    clear(
      settings,
      field(tr('Số đồng xu'), numberInput(n, 3, 16, (v) => ((n = v), (m = Math.min(m, n)), drawSettings(), reset()), tr('Số đồng xu'))),
      field(tr('Mỗi lượt lật đúng'), numberInput(m, 1, n, (v) => ((m = v), reset()), tr('Mỗi lượt lật đúng'))),
    );
  }

  function reset() {
    tails = Array(n).fill(false);
    picked = new Set();
    turns = 0;
    note.textContent = '';
    draw();
  }

  function flip() {
    if (picked.size !== m) return;
    tails = tails.map((t, i) => (picked.has(i) ? !t : t));
    picked = new Set();
    turns++;
    note.textContent = '';
    draw();
  }

  function ask() {
    const path = pathToAllTails(n, m, tails.filter(Boolean).length);
    if (path) note.textContent = tr('Từ đây cần ít nhất {k} lượt. Số đồng sấp lần lượt là: {path}.', { k: path.length - 1, path: path.join(' → ') });
    else
      note.textContent = tr(
        'Máy đã xét hết: từ đây không bao giờ sấp hết được. Mỗi lượt lật {m} đồng, là số chẵn, nên số đồng sấp luôn giữ nguyên tính chẵn lẻ; mà {n} thì khác tính chẵn lẻ với số đồng sấp hiện có.',
        { m, n },
      );
  }

  function draw() {
    const k = tails.filter(Boolean).length;
    const done = k === n;
    status.className = `status${done ? ' ok' : ''}`;
    status.textContent = done
      ? tr('Tất cả đã sấp sau {t} lượt!', { t: turns })
      : tr('Lượt đã chơi: {t}. Đồng sấp: {k}/{n}. Chọn {m} đồng rồi bấm Lật.', { t: turns, k, n, m });
    flipBtn.textContent = tr('Lật ({k}/{m})', { k: picked.size, m });
    flipBtn.toggleAttribute('disabled', picked.size !== m);
    clear(
      board,
      h(
        'div',
        { class: 'pic' },
        coinSvg(tails, picked, (i) => {
          if (picked.has(i)) picked.delete(i);
          else if (picked.size < m) picked.add(i);
          draw();
        }),
      ),
    );
  }
  drawSettings();
  draw();
}
