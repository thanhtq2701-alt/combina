import { ballPuzzle, oddCount, push } from '../puzzles/balls.js';
import { btn, clear, field, h, noteBox, numberInput, press, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus } from './keys.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** @typedef {import('../puzzles/balls.js').Balls} Balls */
/** @typedef {import('../puzzles/balls.js').Push} Push */
/** @typedef {'black' | 'white'} Lane */
/** @typedef {{ lane: Lane, box: number }} Spot */

/** Mỗi màu bi nhiều nhất bao nhiêu viên: 8 hộp thì ô trên điện thoại vẫn đủ to để chạm. */
const MOST = 4;
const CELL = 64;
const R = 13;
/** Chỗ của từng viên trong một hộp có 1, 2, 3 hoặc 4 viên, tính từ tâm ô. @type {[number, number][][]} */
const SPOTS = [[], [[0, 0]], [[-14, 0], [14, 0]], [[-14, 13], [14, 13], [0, -12]], [[-14, 14], [14, 14], [-14, -14], [14, -14]]];
/** @type {Lane[]} */
const LANES = ['black', 'white'];

/** @param {Spot | null | undefined} a @param {Lane} lane @param {number} box */
const same = (a, lane, box) => a?.lane === lane && a.box === box;

/**
 * Hai làn hộp chồng lên nhau: bi đen ở làn trên đi sang phải, bi trắng ở làn dưới đi sang trái. Ô viền đứt là chỗ phải tới.
 * @param {Balls} st @param {Balls} goal
 * @param {{ picked?: Spot | null, ready?: (lane: Lane, box: number) => boolean, hint?: Push, moved?: Push | null, circle?: Push, odd?: boolean, scale?: number, onPress?: (lane: Lane, box: number) => void }} [o]
 *   ready: ô bấm được, đã chọn một viên thì các ô khác màu ghép được sẽ có viền; moved: bước vừa đi, để bi trượt vào chỗ mới; circle: bước sai, khoanh đỏ; odd: tô nền các hộp số lẻ
 */
export function ballSvg(st, goal, { picked, ready, hint, moved, circle, odd, scale = 1, onPress } = {}) {
  const boxes = st.black.length + st.white.length;
  const all = [tr('Bi đen ở hộp: {list}', { list: st.black.join(', ') }), tr('Bi trắng ở hộp: {list}', { list: st.white.join(', ') })];
  const svg = svgBox('svg', boxes * CELL, 2 * CELL + 28, scale, { class: 'balls', role: onPress ? 'group' : 'img', 'aria-label': `${all[0]}. ${all[1]}.` });
  for (let box = 1; box <= boxes; box++) {
    const cx = (box - 0.5) * CELL;
    LANES.forEach((lane, r) => {
      const cy = (r + 0.5) * CELL;
      const n = st[lane].filter((x) => x === box).length;
      const can = ready?.(lane, box) ?? false;
      const good = hint && box === (lane === 'black' ? hint.i : hint.j);
      const arrived = moved && box === (lane === 'black' ? moved.i + 1 : moved.j - 1);
      const g = s(
        'g',
        { class: cls('ball-box', lane, goal[lane].includes(box) && 'target', odd && box % 2 === 1 && 'odd', can && picked && picked.lane !== lane && 'ready', good && 'good', same(picked, lane, box) && 'picked'), 'data-k': `${lane}-${box}`, 'data-r': r, 'data-c': box - 1 },
        s('rect', { x: cx - CELL / 2 + 3, y: cy - CELL / 2 + 3, width: CELL - 6, height: CELL - 6, rx: 10 }),
        // Viên cuối cùng vẽ sau là viên vừa tới.
        ...SPOTS[n].map(([dx, dy], k) => s('circle', { cx: cx + dx, cy: cy + dy, r: R, class: cls('ball', arrived && k === n - 1 && 'arriving') })),
      );
      if (onPress) {
        const what = { box, n };
        clickable(g, lane === 'black' ? tr('Hộp {box}, số bi đen: {n}', what) : tr('Hộp {box}, số bi trắng: {n}', what), () => onPress(lane, box));
        if (!can) g.setAttribute('aria-disabled', 'true');
      }
      svg.append(g);
    });
    svg.append(s('text', { x: cx, y: 2 * CELL + 20 }, box));
  }
  if (circle) svg.append(penCircle((circle.i - 0.5) * CELL, CELL / 2, 27, 25), penCircle((circle.j - 0.5) * CELL, 1.5 * CELL, 27, 25));
  return onPress ? arrowKeys(svg) : svg;
}

/**
 * Đổi chỗ bi đen và bi trắng. Bi không lùi lại được, nên một bước sai có thể làm mất đường tới đích;
 * khi kẹt, máy chỉ ra bước sai đầu tiên.
 * @param {HTMLElement} root @param {{ m: number, n: number }} opt
 */
export function mountBalls(root, opt) {
  let { m, n } = opt;
  let game = ballPuzzle(m, n);
  /** @type {Push[]} */
  let pushes = [];
  /** @type {Spot | null} */
  let picked = null;
  /** @type {Push | undefined} */
  let hint;
  let helped = false;
  let counting = false;
  /** Đã hỏi máy khi không còn đường tới đích. */
  let asked = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const legend = h('p', { class: 'src' });
  const count = h('p', { class: 'src', 'aria-live': 'polite' });
  const note = noteBox();
  const review = h('div', { class: 'ball-review' });
  const askBtn = btn(tr('Máy chỉ bước tiếp'), () => ask(), 'ghost');
  const undoBtn = btn(tr('Lùi một bước'), () => goTo(pushes.length - 1), 'ghost');
  const countBtn = btn(tr('Đếm bi ở hộp số lẻ'), () => ((counting = !counting), draw()), 'ghost');
  clear(
    root,
    h(
      'div',
      { class: 'controls' },
      field(tr('Số bi đen'), numberInput(m, 1, MOST, (v) => ((m = v), restart()), tr('Số bi đen'))),
      field(tr('Số bi trắng'), numberInput(n, 1, MOST, (v) => ((n = v), restart()), tr('Số bi trắng'))),
    ),
    status,
    board,
    legend,
    count,
    h('div', { class: 'actions' }, askBtn, undoBtn, btn(tr('Làm lại'), () => restart(), 'ghost'), countBtn),
    note,
    review,
  );

  function restart() {
    game = ballPuzzle(m, n);
    helped = false;
    goTo(0);
  }

  /** Quay về lúc đã đi k bước. @param {number} k */
  function goTo(k) {
    pushes = pushes.slice(0, k);
    settle();
    draw();
  }

  /** Bỏ mọi lựa chọn và lời chỉ dẫn của thế cũ. */
  function settle() {
    picked = null;
    hint = undefined;
    asked = false;
  }

  const now = () => pushes.reduce(push, game.start);

  function ask() {
    hint = game.next(now());
    picked = null;
    if (hint) helped = true;
    else asked = true;
    draw();
  }

  /** @param {Lane} lane @param {number} box */
  function tap(lane, box) {
    const moves = game.moves(now());
    if (!moves.some((p) => box === (lane === 'black' ? p.i : p.j))) return;
    if (!picked || picked.lane === lane) picked = same(picked, lane, box) ? null : { lane, box };
    else {
      const step = lane === 'black' ? { i: box, j: picked.box } : { i: picked.box, j: box };
      if (!moves.some((p) => p.i === step.i && p.j === step.j)) return;
      pushes = [...pushes, step];
      settle();
      draw(step);
      return;
    }
    draw();
  }

  /** @param {Push | null} [moved] bước vừa đi */
  function draw(moved = null) {
    const st = now();
    const moves = game.moves(st);
    const win = game.solved(st);
    const stuck = !win && !moves.length;
    /** Đã chọn một viên thì chỉ các viên khác màu ghép được mới sáng. @param {Lane} lane @param {number} box */
    const ready = (lane, box) => !win && moves.some((p) => (lane === 'black' ? p.i : p.j) === box && (!picked || picked.lane === lane || (lane === 'black' ? p.j : p.i) === picked.box));
    clear(
      status,
      h('strong', { class: win ? 'ok' : stuck ? 'bad' : '' }, win ? tr('Đổi chỗ xong! Số bước: {n}.', { n: pushes.length }) : stuck ? tr('Kẹt rồi: không còn bước nào đi được.') : tr('Số bước: {n}.', { n: pushes.length })),
      h(
        'span',
        {},
        win
          ? helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : null
          : stuck
            ? null
            : !picked
              ? tr('Chọn một bi đen và một bi trắng cách nhau một số chẵn hộp. Bi đen sang phải, bi trắng sang trái, mỗi viên một hộp.')
              : picked.lane === 'black' ? tr('Giờ bấm một bi trắng có viền xanh.') : tr('Giờ bấm một bi đen có viền xanh.'),
      ),
      win && !helped ? topMark(tr('Tới đích mà không cần máy giúp.')) : null,
    );
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, ballSvg(st, game.goal, { picked, ready, hint, moved, odd: counting, onPress: win || stuck ? undefined : tap }))));
    clear(legend, tr('Ô viền đứt là đích: mỗi ô như vậy phải có đúng một viên.'));
    const [here, there] = [oddCount(st), oddCount(game.goal)];
    clear(count, counting ? tr('Ở các hộp số lẻ có {b} bi đen và {w} bi trắng, hiệu là {d}. Ở đích, hiệu phải là {g}.', { b: here.black, w: here.white, d: signed(here.gap), g: signed(there.gap) }) : null);
    press(countBtn, counting);
    undoBtn.disabled = !pushes.length;
    askBtn.disabled = win || stuck;
    const lost = !win && (stuck || asked);
    const wrong = lost ? game.firstWrong(pushes) : -1;
    clear(note, hint ? tr('Đẩy hai viên ở hai ô viền đậm.') : lost && wrong < 0 ? tr('Bạn không đi sai bước nào. Máy đã xét hết mọi cách đi: với {m} bi đen và {n} bi trắng thì không cách nào tới đích.', { m, n }) : null);
    clear(review, ...(wrong >= 0 ? firstWrong(wrong) : []));
  }

  /** Hình lúc trước bước sai đầu tiên, hai viên đã chọn được khoanh đỏ. @param {number} k */
  function firstWrong(k) {
    const before = pushes.slice(0, k).reduce(push, game.start);
    return [
      h('p', {}, h('strong', {}, tr('Bước sai đầu tiên là bước {k}.', { k: k + 1 })), ' ', tr('Trước bước đó vẫn còn cách tới đích, sau bước đó thì hết. Hình dưới là lúc trước bước đó; hai viên bạn đã đẩy được khoanh đỏ.')),
      writeWhenSeen(h('div', { class: 'pic' }, ballSvg(before, game.goal, { circle: pushes[k], scale: 0.8 }))),
      h('p', { class: 'actions' }, btn(tr('Đi lại từ bước {k}', { k: k + 1 }), () => {
        goTo(k);
        focusBoard(board);
      })),
    ];
  }

  draw();
}

/** Số âm viết bằng dấu trừ thật. @param {number} x */
const signed = (x) => (x < 0 ? `−${-x}` : String(x));
