import { ALL, CENTRE, FIGURE_1, FIGURE_2, PAIRS, firstWaste, isBlack, pairCounts, press, reach, shortest } from '../puzzles/hexagons.js';
import { range } from '../games/pile.js';
import { btn, clear, field, h, noteBox, press as pressed, s, segmented, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, focusBoard, keepFocus } from './keys.js';
import { penCircle, topMark, writeWhenSeen } from './redPen.js';

/** Cạnh của mỗi lục giác. */
const R = 48;
const HIGH = R * Math.sqrt(3);
const EDGE = 5;
/** Tâm từng ô, tính từ tâm hình. */
const SPOTS = range(0, CENTRE).map((i) => {
  const a = ((i - 1.5) * Math.PI) / 3;
  return i === CENTRE ? { x: 0, y: 0 } : { x: HIGH * Math.cos(a), y: HIGH * Math.sin(a) };
});
/** Hàng và cột của từng ô, cho phím mũi tên. */
const PLACE = [[0, 1], [1, 2], [3, 2], [4, 1], [3, 0], [1, 0], [2, 1]];
const LETTERS = ['A', 'B', 'C'];

/** Tên chỗ của ô i. @param {number} i */
const where = (i) => [tr('Ô trên'), tr('Ô trên bên phải'), tr('Ô dưới bên phải'), tr('Ô dưới'), tr('Ô dưới bên trái'), tr('Ô trên bên trái'), tr('Ô giữa')][i];

/**
 * Hình bảy lục giác.
 * @param {number} x
 * @param {{ pairs?: boolean, hint?: number, hit?: number, circled?: number, key?: string, label?: string, scale?: number, onPress?: (i: number) => void }} [o]
 *   pairs: ghi chữ A, B, C lên ba cặp đối diện; hit: ô vừa bấm; key: chữ đầu của data-k
 */
export function hexSvg(x, { pairs = false, hint = -1, hit = -1, circled = -1, key = 'h', label = tr('Bảy lục giác'), scale = 1, onPress } = {}) {
  const [w, high] = [5 * R + 2 * EDGE, 3 * HIGH + 2 * EDGE];
  const inner = s('g', { transform: `translate(${w / 2} ${high / 2})` });
  const svg = svgBox('svg', w, high, scale, { class: 'hexes', role: onPress ? 'group' : 'img', 'aria-label': label }, inner);
  SPOTS.forEach((p, i) => {
    const corners = range(0, 5).map((k) => `${(p.x + R * Math.cos((k * Math.PI) / 3)).toFixed(1)},${(p.y + R * Math.sin((k * Math.PI) / 3)).toFixed(1)}`);
    const pair = PAIRS.findIndex((two) => two.includes(i));
    const g = s(
      'g',
      { class: cls('hex', isBlack(x, i) ? 'black' : 'white', i === hint && 'good', hit >= 0 && isBlack(reach(hit), i) && 'changed'), 'data-k': `${key}${i}`, 'data-r': PLACE[i][0], 'data-c': PLACE[i][1] },
      s('polygon', { points: corners.join(' ') }),
      pairs && pair >= 0 ? s('text', { x: p.x, y: p.y + 9 }, LETTERS[pair]) : null,
    );
    if (onPress) clickable(g, isBlack(x, i) ? tr('{where}, đen', { where: where(i) }) : tr('{where}, trắng', { where: where(i) }), () => onPress(i));
    inner.append(g);
  });
  // Ô máy chỉ vẽ sau cùng, để viền đậm không bị ô bên cạnh che.
  if (hint >= 0) inner.append(inner.children[hint]);
  if (circled >= 0)
    for (const halo of [true, false]) {
      const line = penCircle(SPOTS[circled].x, SPOTS[circled].y, 35, 33);
      line.classList.toggle('halo', halo);
      inner.append(line);
    }
  return onPress ? arrowKeys(svg) : svg;
}

/** Các đích có sẵn; 'own' là đích người chơi tự tô. */
const GOALS = { white: 0, black: ALL, exam: FIGURE_2 };

/**
 * Bấm để đưa Hình 1 về hình đích. Tới đích mà thừa lần bấm, hoặc khi người chơi nhờ chấm, thì máy khoanh lần bấm thừa đầu tiên.
 * @param {HTMLElement} root @param {{ goal: keyof typeof GOALS }} opt
 */
export function mountHexagons(root, opt) {
  /** @type {keyof typeof GOALS | 'own'} */
  let choice = opt.goal;
  let goal = GOALS[opt.goal];
  /** Các ô đã bấm, theo thứ tự. @type {number[]} */
  let done = [];
  let hint = -1;
  let helped = false;
  let asked = false;
  let pairs = false;

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const goalBox = h('div', { class: 'pic' });
  const pairNote = h('p', { class: 'src', 'aria-live': 'polite' });
  const note = noteBox();
  const review = h('div', { class: 'hex-review' });
  const tipBtn = btn(tr('Máy chỉ bước tiếp'), () => tip(), 'ghost');
  const checkBtn = btn(tr('Nhờ máy chấm'), () => (settle(), (asked = true), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một bước'), () => goTo(done.length - 1), 'ghost');
  const pairBtn = btn(tr('Ba cặp đối diện'), () => ((pairs = !pairs), draw(), drawGoal()), 'ghost');
  /** @type {[keyof typeof GOALS | 'own', string][]} */
  const goals = [['white', tr('Bảy ô trắng')], ['black', tr('Bảy ô đen')], ['exam', tr('Hình 2 của đề')], ['own', tr('Tự tô')]];

  clear(
    root,
    h('div', { class: 'controls' }, field(tr('Đích'), segmented(goals, choice, (v) => pick(v), tr('Đích')))),
    status,
    h('div', { class: 'hex-pair' }, board, h('div', { class: 'hex-goal' }, h('span', { class: 'field-name' }, tr('Đích')), goalBox)),
    pairNote,
    h('div', { class: 'actions' }, tipBtn, checkBtn, undoBtn, btn(tr('Làm lại'), () => restart(), 'ghost'), pairBtn),
    note,
    review,
  );

  /** Tự tô thì bắt đầu từ đích đang có. @param {keyof typeof GOALS | 'own'} v */
  function pick(v) {
    choice = v;
    if (v !== 'own') goal = GOALS[v];
    restart();
  }

  function restart() {
    helped = false;
    goTo(0);
    drawGoal();
  }

  /** Quay về lúc đã bấm k lần. @param {number} k */
  function goTo(k) {
    done = done.slice(0, k);
    settle();
    draw();
  }

  /** Bỏ lời chỉ dẫn của thế cũ. */
  function settle() {
    hint = -1;
    asked = false;
  }

  function tip() {
    settle();
    const next = shortest(press(FIGURE_1, done), goal)?.[0];
    if (next === undefined) asked = true;
    else [hint, helped] = [next, true];
    draw();
  }

  /** @param {number} i */
  function tap(i) {
    done = [...done, i];
    settle();
    draw(i);
  }

  function drawGoal() {
    const own = choice === 'own';
    keepFocus(goalBox, () =>
      clear(goalBox, hexSvg(goal, { pairs, key: 't', label: tr('Hình đích'), scale: 0.62, onPress: own ? (i) => ((goal ^= 1 << i), restart()) : undefined })),
    );
  }

  /** @param {number} [hit] ô vừa bấm */
  function draw(hit) {
    const now = press(FIGURE_1, done);
    const m = done.length;
    const least = shortest(FIGURE_1, goal)?.length;
    const win = m > 0 && now === goal;
    const waste = win || asked ? firstWaste(FIGURE_1, goal, done) : -1;
    clear(
      status,
      h('strong', { class: win ? 'ok' : '' }, win ? tr('Tới đích! Số lần bấm: {n}.', { n: m }) : tr('Số lần bấm: {n}.', { n: m })),
      h(
        'span',
        {},
        win
          ? waste >= 0 ? tr('Còn cách ít lần bấm hơn.') : helped ? tr('Lần này có máy giúp. Bấm "Làm lại" để tự thử.') : null
          : choice !== 'own' ? tr('Bấm một ô để đổi màu ô đó và mọi ô chung cạnh với nó. Làm cho giống hình đích.')
            : now === goal ? tr('Hình đích đang giống hệt lúc đầu. Bấm vào hình đích để tô khác đi.') : tr('Bấm vào hình đích để tô đích của bạn, rồi thử đi tới đó.'),
      ),
      win && !helped && waste < 0 ? topMark(tr('Không thể ít lần bấm hơn.')) : null,
    );
    keepFocus(board, () => clear(board, h('div', { class: 'pic' }, hexSvg(now, { pairs, hint, hit, onPress: win ? undefined : tap }))));
    pressed(pairBtn, pairs);
    clear(pairNote, pairs ? tr('Số ô đen ở ba cặp A, B, C đang là {now}; ở hình đích là {goal}. Mỗi lần bấm, số nào đổi giữa chẵn và lẻ?', { now: pairCounts(now).join(', '), goal: pairCounts(goal).join(', ') }) : null);
    tipBtn.disabled = win || now === goal;
    checkBtn.disabled = win || !m;
    undoBtn.disabled = !m;
    clear(
      note,
      asked && least === undefined
        ? tr('Bạn không bấm sai lần nào: máy đã thử cả 128 cách chọn ô, không cách nào tới được đích này. Vì sao nhỉ?')
        : hint >= 0 ? tr('Bấm ô viền đậm. Từ đây cần ít nhất {n} lần bấm.', { n: shortest(now, goal)?.length ?? 0 })
          : asked && waste < 0 ? tr('Tới đây bạn chưa bấm thừa lần nào.') : null,
    );
    clear(review, ...(waste >= 0 ? firstWrong(waste) : []));
  }

  /** Hình lúc trước lần bấm thừa đầu tiên, ô đã bấm được khoanh đỏ. @param {number} k */
  function firstWrong(k) {
    return [
      h('p', {}, h('strong', {}, tr('Lần bấm thừa đầu tiên là lần {k}.', { k: k + 1 })), ' ', tr('Trước lần đó vẫn còn kịp theo cách nhanh nhất, sau lần đó thì hết. Hình dưới là lúc trước lần đó; ô bạn đã bấm được khoanh đỏ.')),
      writeWhenSeen(h('div', { class: 'pic' }, hexSvg(press(FIGURE_1, done.slice(0, k)), { circled: done[k], scale: 0.8 }))),
      h('p', { class: 'actions' }, btn(tr('Đi lại từ lần {k}', { k: k + 1 }), () => {
        goTo(k);
        focusBoard(board);
      })),
    ];
  }

  restart();
}
