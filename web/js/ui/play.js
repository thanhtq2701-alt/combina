import { other } from '../core/game.js';
import { Solver } from '../core/solver.js';
import { analyze, verdictVsMachine } from '../core/review.js';
import { clear, h, segmented } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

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
  const name = (p) => (mode === 'may' ? (p === human() ? tr('Bạn') : tr('Máy')) : tr('Người {n}', { n: p + 1 }));
  const over = () => game.moves(cur).length === 0;
  /** Vài nước đúng đầu tiên; có trò mà gần như nước nào cũng đúng nên không kể hết. @param {M[]} ms @param {S} st */
  const list = (ms, st) => {
    const text = ms.slice(0, 4).map((m) => game.describe(m, st)).join(tr(' hoặc '));
    return ms.length > 4 ? tr('{moves} (số nước đúng khác: {n})', { moves: text, n: ms.length - 4 }) : text;
  };
  /** @param {S} st */
  const statusOf = (st) => (cfg.status ? cfg.status(st) : '');

  const firstCtl = h(
    'span',
    { class: 'ctl' },
    tr('Đi trước:'),
    ' ',
    segmented([['ban', tr('Bạn')], ['may', tr('Máy')]], 'ban', (v) => {
      humanFirst = v === 'ban';
      restart();
    }),
  );
  const levelCtl = h(
    'span',
    { class: 'ctl' },
    tr('Mức:'),
    ' ',
    segmented([['kho', tr('Khó')], ['de', tr('Dễ')]], level, (v) => {
      level = v;
      restart();
    }),
  );
  const controls = h(
    'div',
    { class: 'controls' },
    segmented([['may', tr('Đấu với máy')], ['hai', tr('Hai người')]], mode, (v) => {
      mode = v;
      restart();
    }),
    firstCtl,
    levelCtl,
    h('button', { type: 'button', class: 'btn', onclick: () => restart() }, tr('Ván mới')),
    h('button', { type: 'button', class: 'btn ghost', 'aria-pressed': 'false', onclick: () => ((hint = !hint), draw()) }, tr('Gợi ý')),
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
    status.textContent =
      st +
      (done ? tr('Hết ván.') : isMachine(p) ? tr('Máy đang nghĩ…') : mode === 'may' ? tr('Lượt của bạn.') : tr('Lượt của {name}.', { name: name(p) }));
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
          ? tr('Thế này thắng cho người đến lượt. Nước đúng: {moves}.', { moves: list(good, cur) })
          : tr('Thế này thua cho người đến lượt: đi nước nào thì đối thủ đi đúng vẫn thắng.')
        : '';
    clear(log, ...plies.map((x) => h('li', {}, `${name(x.player)}: ${game.describe(x.move, x.before)}`)));
    if (done) showReview();
    else clear(review);
  }

  function showReview() {
    const a = analyze(game, solver, start, 0, plies);
    const head = h('div', { class: 'verdict' });
    /** @param {...string} ps */
    const say = (...ps) => ps.filter(Boolean).forEach((t) => head.append(h('p', {}, t)));
    if (mode === 'may') {
      const v = verdictVsMachine(a, human());
      const mm = v.machineMistake;
      const mmText =
        mm >= 0
          ? tr('Ở nước {i}, máy chọn {move}, trong khi nên {better}. Nước sai đó đã cho bạn cơ hội thắng.', {
              i: mm + 1,
              move: game.describe(a.plies[mm].move, a.plies[mm].before),
              better: list(a.plies[mm].better, a.plies[mm].before),
            })
          : '';
      if (v.kind === 'thang') {
        head.append(h('h3', { class: 'ok' }, tr('Bạn thắng. Chúc mừng!')));
        say(a.perfectWinner === human() ? tr('Từ thế xuất phát bạn đã nắm thế thắng, và bạn giữ được nó đến cuối.') : mmText);
      } else if (v.kind === 'thua-co-sai') {
        const hm = a.plies[v.humanMistake];
        head.append(h('h3', { class: 'bad' }, tr('Máy thắng.')));
        say(
          mm >= 0 && mm < v.humanMistake ? mmText : '',
          tr('Nước sai đầu tiên của bạn là nước {i}: bạn chọn {move}, trong khi nên {better}.', {
            i: v.humanMistake + 1,
            move: game.describe(hm.move, hm.before),
            better: list(hm.better, hm.before),
          }),
        );
      } else {
        head.append(h('h3', { class: 'bad' }, tr('Máy thắng, nhưng bạn không đi sai nước nào.')));
        say(
          human() === 0
            ? tr('Thế xuất phát đã là thế thua cho người đi trước, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.')
            : tr('Thế xuất phát đã là thế thua cho người đi sau, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.'),
          humanFirst ? tr('Thử để máy đi trước, hoặc đổi thế xuất phát.') : tr('Thử để bạn đi trước, hoặc đổi thế xuất phát.'),
        );
      }
    } else {
      head.append(h('h3', {}, tr('{name} thắng.', { name: name(a.winner) })));
      for (const p of /** @type {Player[]} */ ([0, 1])) {
        const i = a.firstMistake[p];
        say(
          i < 0
            ? tr('{name} không đi sai nước nào.', { name: name(p) })
            : tr('Nước sai đầu tiên của {name}: nước {i}, chọn {move}; nên {better}.', {
                name: name(p),
                i: i + 1,
                move: game.describe(a.plies[i].move, a.plies[i].before),
                better: list(a.plies[i].better, a.plies[i].before),
              }),
        );
      }
    }
    clear(review, h('h2', {}, tr('Xem lại ván')), head, replay(a));
  }

  /** Danh sách nước; bấm một nước để xem bàn lúc đó và các nước đúng. @param {Analysis<S, M>} a */
  function replay(a) {
    const viewer = h('div', { class: 'viewer' });
    const items = a.plies.map((x, i) => {
      const [cls, text] =
        x.mark === 'dung' ? ['ok', tr('đúng')] : x.mark === 'sai' ? ['bad', tr('sai')] : ['muted', tr('thế thua, nước nào cũng vậy')];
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
        h('p', {}, tr('Trước nước {i}.', { i: i + 1 }), ' ', statusOf(x.before)),
        board.render(x.before, { highlight: x.better, played: x.move }),
        x.mark === 'sai' ? h('p', {}, tr('Nên {better} (viền vàng).', { better: list(x.better, x.before) })) : null,
        x.mark === 'dung' && game.moves(after).length
          ? h('button', { type: 'button', class: 'btn ghost', onclick: () => sandbox(viewer, after, x.player) }, tr('Thử một nước của đối thủ'))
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
    const msg = h('p', {}, tr('Bạn đi thay {opp}: bấm một nước bất kì, máy sẽ đáp thay {me}.', { opp: name(other(me)), me: name(me) }));
    const view = h('div', {});
    const show = () =>
      clear(view, board.render(st, { onMove: game.moves(st).length ? reply : undefined }), h('p', {}, statusOf(st)));
    /** @param {M} m */
    function reply(m) {
      const t = game.play(st, m);
      const ans = solver.winningMoves(t);
      const opp = tr('Đối thủ chọn {move}.', { move: game.describe(m, st) });
      let text;
      if (!game.moves(t).length) {
        text = tr('Hết nước đi.');
        st = t;
      } else if (ans.length) {
        text = tr('Máy đáp: {move}, lại đưa đối thủ vào thế thua.', { move: game.describe(ans[0], t) });
        st = game.play(t, ans[0]);
      } else {
        text = tr('Không có nước đáp thắng (chỉ xảy ra nếu nước trước không phải nước đúng).');
        st = t;
      }
      text = `${opp} ${text}`;
      msg.textContent = text;
      show();
    }
    clear(box, msg, view, h('button', { type: 'button', class: 'btn ghost', onclick: () => showReview() }, tr('Quay lại')));
    show();
  }

  restart();
  return { restart };
}
