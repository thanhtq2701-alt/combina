import { pathToAllTails } from '../puzzles/coins.js';
import { btn, clear, field, h, noteBox, numberInput, s, svgBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cls } from './boards.js';
import { arrowKeys, clickable, keepFocus } from './keys.js';
import { topMark } from './redPen.js';

const GAP = 62;

/**
 * Hình các đồng xu: N ngửa, S sấp; viền đậm là đồng đang chọn, flipped là các đồng vừa lật.
 * @param {boolean[]} tails @param {{ picked?: Set<number>, flipped?: Set<number>, perRow?: number, onPick?: (i: number) => void }} [o]
 */
export function coinSvg(tails, o = {}) {
  const perRow = o.perRow ?? 6;
  const cols = Math.min(perRow, tails.length);
  const svg = svgBox('svg', cols * GAP, Math.ceil(tails.length / perRow) * GAP, 1, { class: 'coins', role: 'group', 'aria-label': tr('Các đồng xu') });
  tails.forEach((t, i) => {
    const [r, c] = [Math.floor(i / perRow), i % perRow];
    const [cx, cy] = [c * GAP + GAP / 2, r * GAP + GAP / 2];
    const on = o.picked?.has(i) ?? false;
    const el = s(
      'g',
      { class: cls('coin', t && 'tails', on && 'good', o.flipped?.has(i) && 'flipped'), 'data-k': i, 'data-r': r, 'data-c': c, vars: { '--i': c } },
      s('circle', { cx, cy, r: 25, class: 'rim' }),
      s('circle', { cx, cy, r: 19.5, class: 'face' }),
      s('text', { x: cx, y: cy + 6 }, t ? tr('S') : tr('N')),
    );
    if (o.onPick) {
      const pick = o.onPick;
      clickable(el, tr('Đồng {i}: {side}', { i: i + 1, side: t ? tr('sấp') : tr('ngửa') }), () => pick(i));
      el.setAttribute('aria-pressed', String(on));
    }
    svg.append(el);
  });
  return o.onPick ? arrowKeys(svg) : svg;
}

/**
 * Lật đồng xu: mỗi lượt lật đúng m đồng, cố đưa tất cả về mặt sấp.
 * @param {HTMLElement} root @param {{ n: number, m: number, like?: { n: number, m: number } }} opt
 *   like: số đồng và số lật thu nhỏ của đề, đặt sau một nút để người chơi thử sau ván đầu.
 */
export function mountCoins(root, opt) {
  let { n, m } = opt;
  let tails = Array(n).fill(false);
  /** @type {Set<number>} */
  let picked = new Set();
  let turns = 0;

  const settings = h('div', { class: 'controls' });
  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const board = h('div', { class: 'board' });
  const flipBtn = btn('', () => flip());
  const note = noteBox();
  const { like } = opt;
  const likeBtn = like ? btn(tr('Thử kiểu đề thi: {n} đồng, lật {m}', like), () => (({ n, m } = like), drawSettings(), reset()), 'ghost') : null;
  clear(root, settings, status, board, h('div', { class: 'actions' }, flipBtn, btn(tr('Làm lại'), () => reset(), 'ghost'), btn(tr('Máy giải'), () => ask(), 'ghost'), likeBtn), note);

  // Số đồng lật mỗi lượt không được vượt số đồng xu, nên đổi số đồng thì dựng lại ô thứ hai.
  const perTurn = h('div', { class: 'field-row' });
  const drawPerTurn = () => clear(perTurn, field(tr('Mỗi lượt lật đúng'), numberInput(m, 1, n, (v) => ((m = v), reset()), tr('Mỗi lượt lật đúng'))));
  function drawSettings() {
    drawPerTurn();
    clear(settings, field(tr('Số đồng xu'), numberInput(n, 3, 16, (v) => ((n = v), (m = Math.min(m, n)), drawPerTurn(), reset()), tr('Số đồng xu'))), perTurn);
  }

  function reset() {
    tails = Array(n).fill(false);
    picked = new Set();
    turns = 0;
    clear(note);
    draw();
  }

  function flip() {
    const flipped = picked;
    tails = tails.map((t, i) => (flipped.has(i) ? !t : t));
    picked = new Set();
    turns++;
    clear(note);
    draw(flipped);
  }

  function ask() {
    const path = pathToAllTails(n, m, tails.filter(Boolean).length);
    clear(
      note,
      path
        ? tr('Từ đây cần ít nhất {k} lượt. Số đồng sấp lần lượt là: {path}.', { k: path.length - 1, path: path.join(' → ') })
        : tr(
            'Máy đã xét hết: từ đây không bao giờ sấp hết được. Mỗi lượt lật {m} đồng, là số chẵn, nên số đồng sấp luôn giữ nguyên tính chẵn lẻ; mà {n} thì khác tính chẵn lẻ với số đồng sấp hiện có.',
            { m, n },
          ),
    );
  }

  /** @param {Set<number>} [flipped] các đồng vừa lật */
  function draw(flipped) {
    const k = tails.filter(Boolean).length;
    const done = k === n;
    const least = done ? (pathToAllTails(n, m)?.length ?? 1) - 1 : 0;
    clear(
      status,
      h('strong', { class: done ? 'ok' : '' }, done ? tr('Tất cả đã sấp sau {t} lượt!', { t: turns }) : tr('Đồng sấp: {k}/{n}. Lượt đã chơi: {t}.', { k, n, t: turns })),
      h('span', {}, !done ? tr('Chọn {m} đồng rồi bấm Lật. Cố đưa tất cả về mặt sấp.', { m }) : turns > least ? tr('Còn cách ít lượt hơn.') : null),
      done && turns === least ? topMark(tr('Không thể ít lượt hơn.')) : null,
    );
    clear(flipBtn, tr('Lật ({k}/{m})', { k: picked.size, m }));
    flipBtn.disabled = picked.size !== m;
    keepFocus(board, () =>
      clear(
        board,
        h(
          'div',
          { class: 'pic' },
          coinSvg(tails, {
            picked,
            flipped,
            onPick: (i) => {
              if (picked.has(i)) picked.delete(i);
              else if (picked.size < m) picked.add(i);
              draw();
            },
          }),
        ),
      ),
    );
  }
  drawSettings();
  draw();
}
