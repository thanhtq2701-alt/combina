import { other } from '../core/game.js';
import { Solver } from '../core/solver.js';
import { analyze, verdictVsMachine } from '../core/review.js';
import { clear, h, segmented } from '../lib/dom.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */
/** @typedef {import('../core/game.js').Player} Player */
/** @template S, M @typedef {import('../core/review.js').Ply<S, M>} Ply */
/** @template S, M @typedef {import('../core/review.js').Analysis<S, M>} Analysis */

/**
 * @template M
 * @typedef {object} BoardOpts
 * @property {(m: M) => void} [onMove] Có thì bàn bấm được.
 * @property {M[]} [highlight] Các nước cần tô sáng (nước đúng).
 * @property {M} [played] Nước vừa đi.
 */

/**
 * Bàn chơi: chỉ biết vẽ một trạng thái; mọi luật nằm trong Game.
 * @template S, M
 * @typedef {{ render: (s: S, o: BoardOpts<M>) => Element }} Board
 */

/**
 * @template S, M
 * @typedef {object} PlayConfig
 * @property {Game<S, M>} game
 * @property {Board<S, M>} board
 * @property {() => S} start Thế xuất phát, đọc từ phần cài đặt riêng của trò.
 * @property {(s: S) => string} [status] Một dòng mô tả thế, ví dụ "Còn 17 viên".
 */

/**
 * Giao diện chơi dùng chung cho mọi trò hai người: đấu máy hoặc hai người, gợi ý,
 * xem lại ván (nước sai đầu tiên của từng người), và thử nước của đối thủ sau một nước đúng.
 * @template S, M
 * @param {HTMLElement} root @param {PlayConfig<S, M>} cfg
 */
export function mountPlay(root, cfg) {
  const { game, board } = cfg;
  const solver = new Solver(game);
  /** @type {'may' | 'hai'} */
  let mode = 'may';
  let humanFirst = true;
  /** @type {'kho' | 'de'} */
  let level = 'kho';
  let start = cfg.start();
  let cur = start;
  /** @type {Ply<S, M>[]} */
  let plies = [];
  let hint = false;
  let gen = 0;

  /** @returns {Player} */
  const human = () => (humanFirst ? 0 : 1);
  /** @returns {Player} */
  const toMove = () => (plies.length % 2 === 0 ? 0 : 1);
  /** @param {Player} p */
  const isMachine = (p) => mode === 'may' && p !== human();
  /** @param {Player} p */
  const name = (p) => (mode === 'may' ? (p === human() ? 'Bạn' : 'Máy') : `Người ${p + 1}`);
  const over = () => game.moves(cur).length === 0;
  /** @param {M[]} ms @param {S} st */
  const list = (ms, st) => ms.map((m) => game.describe(m, st)).join(' hoặc ');
  /** @param {S} st */
  const statusOf = (st) => (cfg.status ? cfg.status(st) : '');

  const firstCtl = h(
    'span',
    { class: 'ctl' },
    'Đi trước: ',
    segmented([['ban', 'Bạn'], ['may', 'Máy']], 'ban', (v) => {
      humanFirst = v === 'ban';
      restart();
    }),
  );
  const levelCtl = h(
    'span',
    { class: 'ctl' },
    'Mức: ',
    segmented([['kho', 'Khó'], ['de', 'Dễ']], level, (v) => {
      level = v;
      restart();
    }),
  );
  const controls = h(
    'div',
    { class: 'controls' },
    segmented([['may', 'Đấu với máy'], ['hai', 'Hai người']], mode, (v) => {
      mode = v;
      restart();
    }),
    firstCtl,
    levelCtl,
    h('button', { type: 'button', class: 'btn', onclick: () => restart() }, 'Ván mới'),
    h('button', { type: 'button', class: 'btn ghost', 'aria-pressed': 'false', onclick: () => ((hint = !hint), draw()) }, 'Gợi ý'),
  );
  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const boardBox = h('div', { class: 'board' });
  const hintBox = h('p', { class: 'hint' });
  const log = h('ol', { class: 'log' });
  const review = h('section', { class: 'review' });
  clear(root, controls, status, boardBox, hintBox, log, review);

  function restart() {
    gen++;
    start = cfg.start();
    cur = start;
    plies = [];
    hint = false;
    firstCtl.style.display = levelCtl.style.display = mode === 'may' ? '' : 'none';
    draw();
    machineTurn();
  }

  /** @param {M} m */
  function doMove(m) {
    plies.push({ before: cur, move: m, player: toMove() });
    cur = game.play(cur, m);
    draw();
    machineTurn();
  }

  function machineTurn() {
    if (over() || !isMachine(toMove())) return;
    const g = gen;
    setTimeout(() => {
      if (g !== gen) return;
      const m = solver.pick(cur, level);
      if (m !== undefined) doMove(m);
    }, 450);
  }

  function draw() {
    const p = toMove();
    const done = over();
    const st = statusOf(cur) ? `${statusOf(cur)}. ` : '';
    status.textContent = done
      ? `${st}Hết ván.`
      : st + (isMachine(p) ? 'Máy đang nghĩ…' : mode === 'may' ? 'Lượt của bạn.' : `Lượt của ${name(p)}.`);
    const good = !done && hint ? solver.winningMoves(cur) : [];
    clear(
      boardBox,
      board.render(cur, {
        onMove: !done && !isMachine(p) ? doMove : undefined,
        highlight: good,
        played: plies.length ? plies[plies.length - 1].move : undefined,
      }),
    );
    hintBox.textContent =
      hint && !done
        ? good.length
          ? `Thế này thắng cho người đến lượt. Nước đúng: ${list(good, cur)}.`
          : 'Thế này thua cho người đến lượt: đi nước nào thì đối thủ đi đúng vẫn thắng.'
        : '';
    clear(log, ...plies.map((x) => h('li', {}, `${name(x.player)}: ${game.describe(x.move, x.before)}`)));
    if (done) showReview();
    else clear(review);
  }

  function showReview() {
    const a = analyze(game, solver, start, 0, plies);
    const head = h('div', { class: 'verdict' });
    /** @param {number} i */
    const n = (i) => `nước ${i + 1}`;
    /** @param {...string} ps */
    const say = (...ps) => ps.filter(Boolean).forEach((t) => head.append(h('p', {}, t)));
    if (mode === 'may') {
      const v = verdictVsMachine(a, human());
      const mm = v.machineMistake;
      const mmText =
        mm >= 0
          ? `Ở ${n(mm)}, máy ${game.describe(a.plies[mm].move, a.plies[mm].before)}, trong khi nên ${list(a.plies[mm].better, a.plies[mm].before)}. Nước sai đó đã cho bạn cơ hội thắng.`
          : '';
      if (v.kind === 'thang') {
        head.append(h('h3', { class: 'ok' }, 'Bạn thắng. Chúc mừng!'));
        say(a.perfectWinner === human() ? 'Từ thế xuất phát bạn đã nắm thế thắng, và bạn giữ được nó đến cuối.' : mmText);
      } else if (v.kind === 'thua-co-sai') {
        const hm = a.plies[v.humanMistake];
        head.append(h('h3', { class: 'bad' }, 'Máy thắng.'));
        say(
          mm >= 0 && mm < v.humanMistake ? mmText : '',
          `Nước sai đầu tiên của bạn là ${n(v.humanMistake)}: bạn ${game.describe(hm.move, hm.before)}, trong khi nên ${list(hm.better, hm.before)}.`,
        );
      } else {
        head.append(h('h3', { class: 'bad' }, 'Máy thắng, nhưng bạn không đi sai nước nào.'));
        say(
          `Thế xuất phát đã là thế thua cho người ${human() === 0 ? 'đi trước' : 'đi sau'}, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.`,
          `Thử để ${humanFirst ? 'máy' : 'bạn'} đi trước, hoặc đổi thế xuất phát.`,
        );
      }
    } else {
      head.append(h('h3', {}, `${name(a.winner)} thắng.`));
      for (const p of /** @type {Player[]} */ ([0, 1])) {
        const i = a.firstMistake[p];
        say(
          i < 0
            ? `${name(p)} không đi sai nước nào.`
            : `Nước sai đầu tiên của ${name(p)}: ${n(i)}, ${game.describe(a.plies[i].move, a.plies[i].before)}; nên ${list(a.plies[i].better, a.plies[i].before)}.`,
        );
      }
    }
    clear(review, h('h2', {}, 'Xem lại ván'), head, replay(a));
  }

  /** Danh sách nước; bấm một nước để xem bàn lúc đó và các nước đúng. @param {Analysis<S, M>} a */
  function replay(a) {
    const viewer = h('div', { class: 'viewer' });
    const items = a.plies.map((x, i) => {
      const [cls, text] =
        x.mark === 'dung' ? ['ok', 'đúng'] : x.mark === 'sai' ? ['bad', 'sai'] : ['muted', 'thế thua, nước nào cũng vậy'];
      return h(
        'li',
        {},
        h(
          'button',
          { type: 'button', class: 'plybtn', onclick: () => select(i) },
          `${i + 1}. ${name(x.player)}: ${game.describe(x.move, x.before)} `,
          h('span', { class: `tag ${cls}` }, text),
        ),
      );
    });
    /** @param {number} i */
    const select = (i) => {
      items.forEach((li, j) => li.classList.toggle('sel', i === j));
      const x = a.plies[i];
      const after = game.play(x.before, x.move);
      clear(
        viewer,
        h('p', {}, `Trước nước ${i + 1}. ${statusOf(x.before)}`),
        board.render(x.before, { highlight: x.better, played: x.move }),
        x.mark === 'sai' ? h('p', {}, `Nên ${list(x.better, x.before)} (ô viền vàng).`) : null,
        x.mark === 'dung' && game.moves(after).length
          ? h('button', { type: 'button', class: 'btn ghost', onclick: () => sandbox(viewer, after, x.player) }, 'Thử một nước của đối thủ')
          : null,
      );
    };
    const errs = (mode === 'may' ? [a.firstMistake[human()]] : a.firstMistake).filter((i) => i >= 0);
    if (a.plies.length) select(errs.length ? Math.min(...errs) : 0);
    return h('div', { class: 'replay' }, h('ol', { class: 'plies' }, ...items), viewer);
  }

  /**
   * Sau một nước đúng: người dùng đi thay đối thủ một nước bất kì, máy đáp bằng nước đúng.
   * @param {HTMLElement} box @param {S} s0 @param {Player} me
   */
  function sandbox(box, s0, me) {
    let st = s0;
    const msg = h('p', {}, `Bạn đi thay ${name(other(me))}: bấm một nước bất kì, máy sẽ đáp thay ${name(me)}.`);
    const view = h('div', {});
    const show = () =>
      clear(view, board.render(st, { onMove: game.moves(st).length ? reply : undefined }), h('p', {}, statusOf(st)));
    /** @param {M} m */
    function reply(m) {
      const t = game.play(st, m);
      const ans = solver.winningMoves(t);
      let text = `Đối thủ ${game.describe(m, st)}. `;
      if (!game.moves(t).length) {
        text += 'Hết nước đi.';
        st = t;
      } else if (ans.length) {
        text += `Máy đáp: ${game.describe(ans[0], t)}, lại đưa đối thủ vào thế thua.`;
        st = game.play(t, ans[0]);
      } else {
        text += 'Không có nước đáp thắng (chỉ xảy ra nếu nước trước không phải nước đúng).';
        st = t;
      }
      msg.textContent = text;
      show();
    }
    clear(box, msg, view, h('button', { type: 'button', class: 'btn ghost', onclick: () => showReview() }, 'Quay lại'));
    show();
  }

  restart();
  return { restart };
}
