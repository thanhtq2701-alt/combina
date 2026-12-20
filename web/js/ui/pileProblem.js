import { makePileGame, range } from '../games/pile.js';
import { clear, field, h, numberInput } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { pileBoard } from './boards.js';
import { mountPlay } from './play.js';
import { pileTableView } from './pileTable.js';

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

  const settings = h('div', { class: 'controls' });
  if (opt.kChoices) {
    const sel = h('select', { 'aria-label': tr('Bốc nhiều nhất') });
    for (const v of opt.kChoices) sel.append(h('option', { value: v, selected: v === k }, v));
    sel.addEventListener('change', () => ((k = Number(sel.value)), build()));
    settings.append(field(tr('Mỗi lượt bốc từ 1 đến'), sel));
  }
  settings.append(field(tr('Số viên lúc đầu'), numberInput(n, 1, opt.nMax ?? 60, (v) => ((n = v), play?.restart()), tr('Số viên lúc đầu'))));

  const playBox = h('div', {});
  const tableBox = h('div', {});
  clear(
    root,
    settings,
    playBox,
    h('h2', {}, tr('Bảng thắng/thua')),
    h('p', {}, tr('Máy tô thế của mọi số viên từ 0 đến 40. Tự tìm quy luật, rồi áp vào số của đề.')),
    tableBox,
  );

  /** @type {{ restart: () => void } | undefined} */
  let play;
  function build() {
    const game = makePileGame({ S: ruleS(), misere });
    play = mountPlay(playBox, {
      game,
      board: pileBoard(game.rule.S),
      start: () => n,
      status: (x) => tr('Còn {n} viên', { n: x }),
    });
    clear(tableBox, pileTableView(game.rule, { examN: opt.examN }));
  }
  build();
}
