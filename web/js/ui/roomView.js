import { MAX_ROOMS, MIN_ROOMS, ONE_WAY_RING, allRooms, building, has, randomBuilding, resize, size, solveRooms, toggleWire, wiresOf } from '../puzzles/rooms.js';
import { btn, clear, field, h, noteBox, s, segmented, selectBox, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus } from './keys.js';
import { topMark } from './redPen.js';

/** @typedef {import('../puzzles/rooms.js').Building} Building */

/** Các phòng xếp trên một vòng tròn, nên dây nối thẳng hai phòng không bao giờ chạy qua phòng thứ ba. */
const RING = 168;
const HALF = 36;
const EDGE = HALF + 6;

/** Tâm của từng phòng, và cỡ khung vừa đủ chứa chúng. @param {number} n */
function plan(n) {
  const at = Array.from({ length: n }, (_, i) => {
    const a = ((2 * i - 1) / n - 0.5) * Math.PI;
    return { x: RING * Math.cos(a), y: RING * Math.sin(a) };
  });
  const [left, top] = [Math.min(...at.map((p) => p.x)) - EDGE, Math.min(...at.map((p) => p.y)) - EDGE];
  return {
    spots: at.map((p) => ({ x: p.x - left, y: p.y - top })),
    w: Math.max(...at.map((p) => p.x)) - left + EDGE,
    h: Math.max(...at.map((p) => p.y)) - top + EDGE,
  };
}

/** @typedef {{ x: number, y: number }} Spot */

/** Dây nối từ a tới b; dây một chiều có mũi tên chỉ vào phòng bị đổi đèn. @param {Spot} a @param {Spot} b @param {boolean} both @param {boolean} live */
function wire(a, b, both, live) {
  const line = s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: cls('wire', live && 'live') });
  if (both) return [line];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len];
  const tip = { x: b.x - ux * 50, y: b.y - uy * 50 };
  /** @param {number} side */
  const wing = (side) => `${(tip.x - ux * 20 + side * uy * 11).toFixed(1)} ${(tip.y - uy * 20 - side * ux * 11).toFixed(1)}`;
  return [line, s('path', { d: `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}L${wing(1)}L${wing(-1)}Z`, class: cls('arrow', live && 'live') })];
}

/**
 * Hình tòa nhà. lit: các đèn đang sáng; marks: các phòng máy chỉ nên bấm; hit: phòng vừa bấm; picked: phòng đang chọn để nối.
 * @param {Building} b
 * @param {{ lit?: number, marks?: number, hit?: number | null, picked?: number | null, label?: (i: number) => string, onPress?: (i: number) => void }} [o]
 */
export function roomSvg(b, { lit = 0, marks = 0, hit = null, picked = null, label, onPress } = {}) {
  const { spots, w, h: high } = plan(b.length);
  const svg = svgBox('svg', w, high, 1, { class: 'rooms', role: 'group', 'aria-label': tr('Tòa nhà, số phòng: {n}', { n: b.length }) });
  for (const x of wiresOf(b)) svg.append(...wire(spots[x.from], spots[x.to], x.both, x.from === hit || (x.both && x.to === hit)));
  spots.forEach(({ x, y }, i) => {
    const changed = hit !== null && has(b[hit], i);
    const el = s(
      'g',
      { class: cls('room', has(lit, i) && 'lit', has(marks, i) && 'good', picked === i && 'picked', changed && 'changed'), 'data-k': `room-${i + 1}`, 'data-r': 0, 'data-c': i, vars: { '--i': hit === i ? 0 : 3 } },
      s('rect', { x: x - HALF, y: y - HALF, width: 2 * HALF, height: 2 * HALF, rx: 10 }),
      ...Array.from({ length: 8 }, (_, k) => {
        const [c, d] = [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)];
        return s('line', { x1: x + 22 * c, y1: y + 22 * d, x2: x + 28 * c, y2: y + 28 * d, class: 'ray' });
      }),
      s('circle', { cx: x, cy: y, r: 18, class: 'bulb' }),
      s('text', { x, y: y + 6 }, i + 1),
    );
    if (onPress) clickable(el, label ? label(i) : String(i + 1), () => onPress(i));
    svg.append(el);
  });
  return onPress ? arrowKeys(svg) : svg;
}

/**
 * Bấm công tắc để cả tòa nhà sáng, hoặc tự nối các phòng rồi đố máy.
 * @param {HTMLElement} root @param {{ n: number, wires: readonly (readonly [number, number])[] }} start
 */
export function mountRooms(root, start) {
  let b = building(start.n, start.wires);
  /** @type {'press' | 'link'} */
  let mode = 'press';
  let lit = 0;
  /** Các phòng đã bấm, theo thứ tự. @type {number[]} */
  let done = [];
  /** Phòng máy chỉ còn phải bấm. */
  let marks = 0;
  let helped = false;
  /** @type {number | null} */
  let picked = null;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const note = noteBox();
  const actions = h('div', { class: 'actions' });
  const undoBtn = btn(tr('Lùi một bước'), () => undo(), 'ghost');
  const againBtn = btn(tr('Làm lại'), () => reset(), 'ghost');
  const cutBtn = btn(tr('Bỏ hết dây'), () => rebuild(building(b.length)), 'ghost');
  const askBtn = btn(tr('Máy giải'), () => ask(), 'ghost');
  const newBtn = btn(tr('Tòa nhà khác'), () => rebuild(randomBuilding(b.length)), 'ghost');
  const ringBtn = btn(tr('Thử dây một chiều'), () => ring(), 'ghost');
  const counts = Array.from({ length: MAX_ROOMS - MIN_ROOMS + 1 }, (_, i) => i + MIN_ROOMS);
  const countBox = selectBox(counts, b.length, (n) => rebuild(mode === 'link' ? resize(b, n) : randomBuilding(n)), tr('Số phòng'));
  const modeBox = segmented([['press', tr('Bấm công tắc')], ['link', tr('Nối phòng')]], mode, (v) => setMode(v), tr('Chế độ'));
  clear(root, h('div', { class: 'controls' }, field(tr('Chế độ'), modeBox), field(tr('Số phòng'), countBox)), status, board, actions, note);

  /** Tắt hết đèn, bắt đầu lại với tòa nhà đang có. */
  function reset() {
    lit = 0;
    done = [];
    marks = 0;
    helped = false;
    clear(note);
    draw();
  }

  /** @param {Building} next */
  function rebuild(next) {
    b = next;
    picked = null;
    reset();
  }

  /** @param {'press' | 'link'} v */
  function setMode(v) {
    mode = v;
    modeBox.set(v);
    picked = null;
    reset();
  }

  function ring() {
    countBox.value = String(ONE_WAY_RING.length);
    b = ONE_WAY_RING;
    setMode('press');
    clear(note, tr('Mũi tên chỉ phòng bị đổi đèn: bấm phòng 1 thì đèn phòng 1 và phòng 2 đổi, còn bấm phòng 2 thì đèn phòng 1 không đổi. Thử làm sáng cả ba phòng.'));
  }

  function ask() {
    if (mode === 'link') setMode('press');
    const set = solveRooms(b, lit);
    helped = true;
    marks = set ?? 0;
    const tried = 2 ** b.length;
    clear(
      note,
      set !== null
        ? tr('Máy đã thử cả {t} cách chọn phòng. Từ đây cần ít nhất {n} lần bấm: bấm mỗi phòng viền đậm một lần, thứ tự nào cũng được.', { t: tried, n: size(set) })
        : b.length % 2 && b.every((x) => size(x) % 2 === 0)
          ? tr('Máy đã thử cả {t} cách chọn phòng: không cách nào được. Mỗi công tắc đổi một số chẵn đèn, nên số đèn sáng luôn chẵn, trong khi số phòng là số lẻ.', { t: tried })
          : tr('Máy đã thử cả {t} cách chọn phòng: không cách nào được. Tòa nhà này có dây một chiều.', { t: tried }),
    );
    draw();
  }

  /** @param {number} i */
  function hit(i) {
    lit ^= b[i];
    done.push(i);
    // Bấm đúng phòng máy chỉ thì bớt dần; bấm phòng khác thì lời chỉ dẫn không còn đúng.
    if (has(marks, i)) marks &= ~(1 << i);
    else dropHelp();
    draw(i);
  }

  function undo() {
    const i = done.pop();
    if (i === undefined) return;
    lit ^= b[i];
    dropHelp();
    draw(i);
  }

  function dropHelp() {
    marks = 0;
    clear(note);
  }

  /** @param {number} i */
  function link(i) {
    if (picked === null) picked = i;
    else if (picked === i) picked = null;
    else b = toggleWire(b, picked, i);
    draw();
  }

  /** @param {number} i */
  function label(i) {
    const what = { i: i + 1, list: wiresOf(b).flatMap((w) => (w.from === i ? [w.to + 1] : w.both && w.to === i ? [w.from + 1] : [])).join(', ') || '–' };
    if (mode === 'link') return picked === i ? tr('Phòng {i}, đang chọn. Nối với: {list}', what) : tr('Phòng {i}. Nối với: {list}', what);
    if (has(marks, i)) return has(lit, i) ? tr('Phòng {i}, đèn sáng, nên bấm. Nối với: {list}', what) : tr('Phòng {i}, đèn tắt, nên bấm. Nối với: {list}', what);
    return has(lit, i) ? tr('Phòng {i}, đèn sáng. Nối với: {list}', what) : tr('Phòng {i}, đèn tắt. Nối với: {list}', what);
  }

  /** @param {number | null} [pressed] phòng vừa bấm */
  function draw(pressed = null) {
    const linking = mode === 'link';
    const win = !linking && lit === allRooms(b.length);
    const best = win && done.length === size(solveRooms(b) ?? 0);
    if (win) dropHelp();
    if (linking)
      clear(
        status,
        h('strong', {}, tr('Nối các phòng theo ý bạn.')),
        h('span', {}, picked === null ? tr('Bấm một phòng, rồi bấm những phòng muốn nối với nó.') : tr('Đang nối từ phòng {i}: bấm phòng khác để nối hoặc bỏ dây, bấm lại phòng {i} để thôi.', { i: picked + 1 })),
      );
    else
      clear(
        status,
        h('strong', { class: win ? 'ok' : '' }, win ? tr('Cả tòa nhà sáng! Số lần bấm: {n}.', { n: done.length }) : tr('Phòng sáng: {k}/{n}. Số lần bấm: {m}.', { k: size(lit), n: b.length, m: done.length })),
        h('span', {}, !win ? tr('Bấm một phòng để đổi đèn phòng đó và mọi phòng nối với nó.') : !best ? tr('Còn cách ít lần bấm hơn.') : helped ? tr('Lần này có máy giúp. Bấm "Tòa nhà khác" để tự thử.') : null),
        best && !helped ? topMark(tr('Không thể ít lần bấm hơn.')) : null,
      );
    undoBtn.disabled = !done.length;
    const wanted = linking ? [askBtn, cutBtn, newBtn, ringBtn] : [askBtn, undoBtn, againBtn, newBtn, ringBtn];
    if (wanted.length !== actions.childElementCount) clear(actions, ...wanted);
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, roomSvg(b, { lit, marks, hit: pressed, picked, label, onPress: linking ? link : hit }))));
  }
  draw();
}
