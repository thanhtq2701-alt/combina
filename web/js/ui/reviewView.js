import { other } from '../core/game.js';
import { verdictVsMachine } from '../core/review.js';
import { btn, clear, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { advantageView } from './advantage.js';
import { cls } from './boards.js';
import { revealInside } from './motion.js';
import { topMark } from './redPen.js';

/** @typedef {import('../core/game.js').Player} Player */
/** @template S, M @typedef {import('../core/match.js').Match<S, M>} Match */

/**
 * @template S, M
 * @typedef {object} ReviewOpts
 * @property {Match<S, M>} match Ván đã kết thúc.
 * @property {import('./play.js').Board<S, M>} board
 * @property {(p: Player) => string} name
 * @property {(ms: M[], s: S) => string} list Vài nước, viết thành lời.
 * @property {(s: S) => string} statusOf Mô tả thế, một câu trọn vẹn.
 * @property {(i: number) => void} retry Chơi tiếp từ trước nước thứ i.
 * @property {() => void} swap Đổi người đi trước rồi chơi ván mới.
 * @property {Element | null} [more] Thêm vào cuối phần kết luận.
 * @property {boolean} [compact] Chỉ kết luận và đường thế thắng, không có phần xem từng nước.
 */

/**
 * Xem lại ván: ai thắng, nước sai đầu tiên của từng người, nước nên đi, và chơi lại từ đúng chỗ đó.
 * @template S, M
 * @param {ReviewOpts<S, M>} o
 */
export function reviewView(o) {
  const { match, board, name, list, statusOf } = o;
  const { game, solver, human } = match;
  const a = match.analysis();
  const vsMachine = match.mode === 'may';
  const v = verdictVsMachine(a, human);
  const slips = (vsMachine ? [v.humanMistake] : a.firstMistake).filter((i) => i >= 0);
  const first = slips.length ? Math.min(...slips) : -1;

  /** Câu kết luận. Ở trang chủ nó nằm ngay dưới tên trang nên là tiêu đề cấp 2. @param {string} text @param {'ok' | 'bad'} [kind] */
  const outcome = (text, kind) => h(o.compact ? 'h2' : 'h3', { class: cls('outcome', kind) }, text);
  /** @param {number} i */
  const wrong = (i) => ({ i: i + 1, move: game.describe(a.plies[i].move, a.plies[i].before), better: list(a.plies[i].better, a.plies[i].before) });
  /** @param {number} i */
  const retryBtn = (i, kind = /** @type {'' | 'ghost'} */ ('')) => btn(tr('Đi lại từ nước {i}', { i: i + 1 }), () => o.retry(i), kind);

  const head = vsMachine ? h('div', { class: 'verdict' }, ...againstMachine()) : h('div', { class: 'verdict' }, ...twoPlayers());
  const chart = advantageView(a, {
    names: [name(0), name(1)],
    circled: slips,
    describe: (i) => `${i + 1}. ${name(a.plies[i].player)}: ${game.describe(a.plies[i].move, a.plies[i].before)}`,
    onPick: o.compact ? undefined : (i) => select(i),
  });

  function* againstMachine() {
    const mm = v.machineMistake;
    const luck = mm >= 0 ? h('p', {}, tr('Ở nước {i}, máy chọn {move}, trong khi nên {better}. Nước sai đó đã cho bạn cơ hội thắng.', wrong(mm))) : null;
    const mine = v.humanMistake >= 0 ? h('p', {}, tr('Nước sai đầu tiên của bạn là nước {i}: bạn chọn {move}, trong khi nên {better}.', wrong(v.humanMistake))) : null;
    if (v.kind === 'thang') {
      yield outcome(tr('Bạn thắng. Chúc mừng!'), 'ok');
      yield a.perfectWinner === human ? h('p', {}, tr('Từ thế xuất phát bạn đã nắm thế thắng, và bạn giữ được nó đến cuối.')) : luck;
      yield topMark(tr('Không sai nước nào.'));
    } else if (v.kind === 'thang-co-sai') {
      yield outcome(tr('Bạn thắng, nhưng có lúc đã để tuột thế thắng.'), 'ok');
      yield mine;
      yield luck;
      yield h('p', { class: 'actions' }, retryBtn(v.humanMistake));
    } else if (v.kind === 'thua-co-sai') {
      yield outcome(tr('Máy thắng.'), 'bad');
      if (mm >= 0 && mm < v.humanMistake) yield luck;
      yield mine;
      yield h('p', { class: 'actions' }, retryBtn(v.humanMistake));
    } else {
      yield outcome(tr('Máy thắng, nhưng bạn không đi sai nước nào.'), 'bad');
      yield h(
        'p',
        {},
        human === 0
          ? tr('Thế xuất phát đã là thế thua cho người đi trước, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.')
          : tr('Thế xuất phát đã là thế thua cho người đi sau, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.'),
      );
      yield h('p', { class: 'actions' }, btn(match.humanFirst ? tr('Để máy đi trước') : tr('Để bạn đi trước'), o.swap));
    }
    yield o.more ?? null;
  }

  function* twoPlayers() {
    yield outcome(tr('{name} thắng.', { name: name(a.winner) }));
    for (const p of /** @type {Player[]} */ ([0, 1])) {
      const i = a.firstMistake[p];
      yield h('p', {}, i < 0 ? tr('{name} không đi sai nước nào.', { name: name(p) }) : tr('Nước sai đầu tiên của {name}: nước {i}, chọn {move}; nên {better}.', { name: name(p), ...wrong(i) }));
    }
    if (first >= 0) yield h('p', { class: 'actions' }, retryBtn(first));
    yield o.more ?? null;
  }

  /* Danh sách nước; bấm một nước để xem bàn lúc đó và các nước đúng. */
  const viewer = h('div', { class: 'viewer' });
  const items = a.plies.map((x, i) => {
    const [kind, label] = x.mark === 'dung' ? ['ok', tr('đúng')] : x.mark === 'sai' ? ['bad', tr('sai')] : ['', tr('thế thua')];
    return h(
      'li',
      {},
      h(
        'button',
        { type: 'button', class: 'plybtn', onclick: () => select(i) },
        h('span', { class: 'no' }, i + 1),
        h('span', { class: 'what' }, `${name(x.player)}: ${game.describe(x.move, x.before)}`),
        h('span', { class: `tag ${kind}`.trim() }, label),
      ),
    );
  });

  const plies = h('ol', { class: 'plies' }, ...items);

  /** @param {number} i */
  function select(i) {
    chart.select(i);
    // Ván dài thì danh sách phải kéo mới thấy nước này; lần đầu còn phải đợi danh sách được gắn vào trang.
    queueMicrotask(() => revealInside(plies, items[i]));
    items.forEach((li, j) => {
      li.classList.toggle('sel', i === j);
      if (i === j) li.firstElementChild?.setAttribute('aria-current', 'true');
      else li.firstElementChild?.removeAttribute('aria-current');
    });
    const x = a.plies[i];
    const after = game.play(x.before, x.move);
    clear(
      viewer,
      h('p', { class: 'view-head' }, h('strong', {}, tr('Trước nước {i}.', { i: i + 1 })), ' ', statusOf(x.before)),
      board.render(x.before, { still: true, highlight: x.better, chosen: x.move }),
      h(
        'ul',
        { class: 'keys' },
        h('li', { class: 'key-chosen' }, tr('Đã đi: {move}', { move: game.describe(x.move, x.before) })),
        x.better.length ? h('li', { class: 'key-good' }, tr('Nước đúng: {moves}', { moves: list(x.better, x.before) })) : null,
      ),
      x.better.length ? null : h('p', { class: 'src' }, tr('Đây đã là thế thua: đi nước nào thì đối thủ đi đúng vẫn thắng.')),
      h(
        'p',
        { class: 'actions' },
        match.isMachine(x.player) ? null : retryBtn(i, 'ghost'),
        x.mark === 'dung' && game.moves(after).length ? btn(tr('Thử một nước của đối thủ'), () => sandbox(after, x.player, i), 'ghost') : null,
      ),
    );
  }

  /**
   * Sau một nước đúng: người dùng đi thay đối thủ một nước bất kì, máy đáp bằng nước đúng.
   * @param {S} from @param {Player} me @param {number} back
   */
  function sandbox(from, me, back) {
    let st = from;
    /** @type {{ before: S, move: M } | undefined} nước máy vừa đáp */
    let last;
    const msg = h('p', { 'aria-live': 'polite' }, tr('Bạn đi thay {opp}: bấm một nước bất kì, máy sẽ đáp thay {me}.', { opp: name(other(me)), me: name(me) }));
    const view = h('div', {});
    const show = () => clear(view, board.render(st, { onMove: game.moves(st).length ? reply : undefined, last }), h('p', { class: 'src' }, statusOf(st)));
    /** @param {M} m */
    function reply(m) {
      const t = game.play(st, m);
      const answer = solver.winningMoves(t)[0];
      const opp = tr('Đối thủ chọn {move}.', { move: game.describe(m, st) });
      if (answer === undefined) {
        // Chỉ xảy ra khi đã hết nước đi: sau một nước đúng, thế nào của đối thủ cũng có nước đáp thắng.
        clear(msg, opp, ' ', tr('Hết nước đi.'));
        last = { before: st, move: m };
        st = t;
      } else {
        clear(msg, opp, ' ', tr('Máy đáp: {move}, lại đưa đối thủ vào thế thua.', { move: game.describe(answer, t) }));
        last = { before: t, move: answer };
        st = game.play(t, answer);
      }
      show();
    }
    clear(viewer, msg, view, h('p', { class: 'actions' }, btn(tr('Quay lại'), () => select(back), 'ghost')));
    show();
  }

  if (a.plies.length && !o.compact) select(Math.max(0, first));
  return h(
    'section',
    { class: 'review' },
    head,
    a.plies.length ? chart.el : null,
    o.compact ? null : h('h3', {}, tr('Xem lại ván')),
    o.compact ? null : h('div', { class: cls('replay', board.wide && 'wide') }, plies, viewer),
  );
}
