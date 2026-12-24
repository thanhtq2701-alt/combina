import { Match } from '../core/match.js';
import { Solver } from '../core/solver.js';
import { btn, clear, field, h, noteBox, press, segmented } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { focusBoard, keepFocus } from './keys.js';
import { reveal } from './motion.js';
import { reviewView } from './reviewView.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */
/** @typedef {import('../core/game.js').Player} Player */

/**
 * @template S, M
 * @typedef {object} BoardOpts
 * @property {(m: M) => void} [onMove] Có thì bàn bấm được.
 * @property {boolean} [still] Chỉ để xem: không vẽ các nút.
 * @property {M[]} [highlight] Các nước cần tô sáng (nước đúng).
 * @property {M} [chosen] Khi xem lại ván: nước đã chọn ở thế này.
 * @property {{ before: S, move: M }} [last] Nước vừa đưa tới thế này.
 * @property {boolean} [fresh] Nước last vừa mới xảy ra, nên vẽ kèm hiệu ứng.
 */

/**
 * Bàn chơi: chỉ biết vẽ một trạng thái; mọi luật nằm trong Game.
 * @template S, M
 * @typedef {object} Board
 * @property {(s: S, o: BoardOpts<S, M>) => Element} render
 * @property {boolean} [wide] Bàn rộng: phần xem lại ván dành cho nó cả bề ngang.
 */

/**
 * @template S, M
 * @typedef {object} PlayConfig
 * @property {Game<S, M>} game
 * @property {Board<S, M>} board
 * @property {() => S} start Thế xuất phát, đọc từ phần cài đặt riêng của trò.
 * @property {(s: S) => string} status Mô tả thế, không có dấu chấm cuối, ví dụ "Còn 17 viên".
 * @property {HTMLElement[]} [settings] Các điều khiển riêng của trò (số viên, kích thước…).
 * @property {() => string} [summary] Tóm tắt cài đặt riêng, ví dụ "21 viên, bốc 1 đến 3".
 * @property {boolean} [compact] Bản gọn cho trang chủ: không cài đặt, không nhật kí nước đi.
 * @property {() => Element | null} [more] Thêm vào cuối phần kết luận sau mỗi ván.
 */

/** Máy đợi một chút rồi mới đi, để kịp thấy nước của người. */
const THINKING_MS = 560;

/**
 * Giao diện chơi dùng chung cho mọi trò hai người: đấu máy hoặc hai người, gợi ý, lùi nước,
 * xem lại ván (nước sai đầu tiên của từng người) và chơi lại từ đúng nước sai đó.
 * @template S, M
 * @param {HTMLElement} root @param {PlayConfig<S, M>} cfg
 */
export function mountPlay(root, cfg) {
  const { game, board } = cfg;
  const solver = new Solver(game);
  const match = new Match(game, solver, cfg.start());
  let hint = false;
  /** Tăng mỗi khi ván đổi hướng (ván mới, lùi nước), để nước máy đang chờ không đi nhầm vào ván khác. */
  let gen = 0;

  /** @param {Player} p */
  const name = (p) => (match.mode === 'hai' ? tr('Người {n}', { n: p + 1 }) : match.isMachine(p) ? tr('Máy') : tr('Bạn'));
  /** Vài nước đúng đầu tiên; có trò mà gần như nước nào cũng đúng nên không kể hết. @param {M[]} ms @param {S} st */
  const list = (ms, st) => {
    const text = ms.slice(0, 4).map((m) => game.describe(m, st)).join(tr(' hoặc '));
    return ms.length > 4 ? tr('{moves} (số nước đúng khác: {n})', { moves: text, n: ms.length - 4 }) : text;
  };

  /** @param {S} st */
  const statusOf = (st) => `${cfg.status(st)}.`;

  /* Cài đặt ván: gập lại, dòng tóm tắt luôn cho biết đang chơi kiểu gì. */
  const firstSeg = segmented([['ban', tr('Bạn')], ['may', tr('Máy')]], 'ban', (v) => change(() => (match.humanFirst = v === 'ban')), tr('Đi trước'));
  const levelSeg = segmented([['kho', tr('Khó')], ['de', tr('Dễ')]], match.level, (v) => change(() => (match.level = v)), tr('Mức'));
  const modeSeg = segmented([['may', tr('Đấu với máy')], ['hai', tr('Hai người')]], match.mode, (v) => change(() => (match.mode = v)), tr('Chế độ'));
  const firstField = field(tr('Đi trước'), firstSeg);
  const levelField = field(tr('Mức'), levelSeg);
  const summary = h('span', { class: 'setup-now' });
  const setup = h(
    'details',
    { class: 'setup' },
    h('summary', {}, summary, h('span', { class: 'setup-edit' }, tr('Đổi cài đặt'))),
    h('div', { class: 'controls' }, ...(cfg.settings ?? []), field(tr('Chế độ'), modeSeg), firstField, levelField),
  );

  const status = h('div', { class: 'status', 'aria-live': 'polite' });
  const boardBox = h('div', { class: 'board' });
  const hintBox = noteBox();
  const log = h('ol', { class: 'log' });
  const review = h('div', { class: 'review-box' });
  const hintBtn = btn(tr('Gợi ý'), () => ((hint = !hint), draw()), 'ghost');
  const undoBtn = btn(tr('Lùi một nước'), () => resume(() => match.undo()), 'ghost');
  const newBtn = btn(tr('Ván mới'), () => restart(), 'ghost');
  clear(root, cfg.compact ? null : setup, status, boardBox, h('div', { class: 'actions' }, hintBtn, undoBtn, newBtn), hintBox, cfg.compact ? null : log, review);

  /** @param {() => void} apply */
  function change(apply) {
    apply();
    restart();
  }

  function restart() {
    gen++;
    hint = false;
    match.restart(cfg.start());
    firstField.hidden = levelField.hidden = match.mode === 'hai';
    draw();
    machineTurn();
  }

  /** Đưa mắt và tiêu điểm về lại bàn, khi nút vừa bấm nằm trong phần xem lại và biến mất theo nó. */
  function backToBoard() {
    status.scrollIntoView({ block: 'center' });
    focusBoard(boardBox);
  }

  /** Quay về một thế cũ của ván này rồi chơi tiếp. @param {() => void} back */
  function resume(back) {
    gen++;
    hint = false;
    back();
    draw();
    machineTurn();
  }

  /** @param {M} m */
  function doMove(m) {
    match.move(m);
    draw(true);
    machineTurn();
  }

  function machineTurn() {
    if (!match.machineTurn) return;
    const g = gen;
    setTimeout(() => {
      if (g === gen && match.machineMove()) draw(true);
    }, THINKING_MS);
  }

  /** @param {boolean} [fresh] vẽ kèm hiệu ứng của nước vừa đi */
  function draw(fresh = false) {
    const { cur, over, machineTurn: waiting, toMove, last } = match;
    const good = hint && !over && !waiting ? solver.winningMoves(cur) : [];
    keepFocus(boardBox, () =>
      clear(boardBox, board.render(cur, { onMove: over || waiting ? undefined : doMove, highlight: good, last: last && { before: last.before, move: last.move }, fresh })),
    );
    clear(
      status,
      h('strong', {}, over ? tr('Hết ván.') : waiting ? tr('Máy đang nghĩ…') : match.mode === 'may' ? tr('Lượt của bạn.') : tr('Lượt của {name}.', { name: name(toMove) })),
      h('span', {}, last ? tr('{name} vừa {move}.', { name: name(last.player), move: game.describe(last.move, last.before) }) : null, ' ', statusOf(cur)),
    );
    clear(summary, summaryText());
    press(hintBtn, hint);
    hintBtn.disabled = over;
    undoBtn.disabled = match.undoTarget < 0;
    clear(
      hintBox,
      !hint || over || waiting
        ? null
        : good.length
          ? tr('Thế này thắng cho người đến lượt. Nước đúng: {moves}.', { moves: list(good, cur) })
          : tr('Thế này thua cho người đến lượt: đi nước nào thì đối thủ đi đúng vẫn thắng.'),
    );
    log.hidden = over;
    clear(log, ...match.plies.map((x) => h('li', {}, `${name(x.player)}: ${game.describe(x.move, x.before)}`)));
    newBtn.classList.toggle('ghost', !over);
    if (over) showReview(fresh);
    else clear(review);
  }

  function summaryText() {
    const parts = [cfg.summary?.()];
    if (match.mode === 'hai') parts.push(tr('Hai người'));
    else parts.push(match.humanFirst ? tr('Bạn đi trước') : tr('Máy đi trước'), match.level === 'kho' ? tr('Máy mức khó') : tr('Máy mức dễ'));
    return parts.filter(Boolean).join(' · ');
  }

  /** @param {boolean} scroll cuộn cho thấy cả kết luận lẫn vòng khoanh đỏ, vì chúng thường nằm dưới mép màn hình */
  function showReview(scroll) {
    clear(
      review,
      reviewView({
        match,
        board,
        name,
        list,
        statusOf,
        compact: cfg.compact,
        more: cfg.more?.() ?? null,
        retry: (i) => {
          resume(() => match.rewind(i));
          backToBoard();
        },
        swap: () => {
          match.humanFirst = !match.humanFirst;
          firstSeg.set(match.humanFirst ? 'ban' : 'may');
          restart();
          backToBoard();
        },
      }),
    );
    const verdict = review.querySelector('.verdict');
    if (scroll && verdict) reveal(verdict, review.querySelector('.advantage-box') ?? verdict);
  }

  restart();
  return { restart, redraw: () => draw(), playAgain: () => (restart(), backToBoard()) };
}
