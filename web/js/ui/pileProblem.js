import { makePileGame, range } from '../games/pile.js';
import { clear, field, h, numberInput, selectBox } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { pileBoard } from './boards.js';
import { mountPlay } from './play.js';
import { pileTableView } from './pileTable.js';

/** Tập nước đi viết gọn: "1 đến 3" hay "4, 5, 7". @param {number[]} S */
const showMoves = (S) => (S.length > 2 && S.at(-1) === S[0] + S.length - 1 ? tr('{a} đến {b}', { a: S[0], b: S[S.length - 1] }) : S.join(', '));

/**
 * Trang chơi cho mọi bài "một đống": chơi với máy, rồi bảng thắng/thua và chu kì.
 * @param {HTMLElement} root
 * @param {{ S?: number[], kChoices?: number[], k?: number, misere?: boolean, n: number, nMax?: number, examN?: number }} opt
 *   S cố định (bài đề thi) hoặc kChoices để người chơi chọn k (S = 1..k).
 */
export function mountPileProblem(root, opt) {
  let k = opt.k ?? opt.kChoices?.[2] ?? 3;
  let n = opt.n;
  const misere = opt.misere ?? false;
  const ruleS = () => opt.S ?? range(1, k);

  const settings = [
    opt.kChoices ? field(tr('Mỗi lượt bốc từ 1 đến'), selectBox(opt.kChoices, k, (v) => ((k = v), build(true)), tr('Bốc nhiều nhất'))) : null,
    field(tr('Số viên lúc đầu'), numberInput(n, 1, opt.nMax ?? 60, (v) => ((n = v), play?.restart()), tr('Số viên lúc đầu'))),
  ].filter((x) => x !== null);
  const playBox = h('div', {});
  const tableBox = h('div', {});
  clear(root, playBox, h('section', { class: 'explore' }, h('h2', {}, tr('Bảng thắng/thua')), tableBox));

  /** @type {{ restart: () => void } | undefined} */
  let play;
  /** @param {boolean} [open] giữ phần cài đặt mở và tiêu điểm ở nguyên chỗ, khi vừa đổi luật ở trong đó */
  function build(open = false) {
    const at = /** @type {HTMLElement | null} */ (document.activeElement);
    const game = makePileGame({ S: ruleS(), misere });
    play = mountPlay(playBox, {
      game,
      board: pileBoard(game.rule.S, () => n),
      start: () => n,
      status: (x) => tr('Còn {n} viên', { n: x }),
      settings,
      summary: () => tr('{n} viên, mỗi lượt bốc {moves}', { n, moves: showMoves(game.rule.S) }),
    });
    const setup = playBox.querySelector('details');
    if (setup) setup.open = open;
    clear(tableBox, pileTableView(game.rule, { examN: opt.examN }));
    if (open) at?.focus({ preventScroll: true });
  }
  build();
}
