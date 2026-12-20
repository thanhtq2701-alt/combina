import { nim } from '../games/nim.js';
import { clear, field, h, numberInput } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { nimBoard } from '../ui/boards.js';
import { mountPlay } from '../ui/play.js';

/** @type {import('./index.js').Problem} */
export default {
  id: 'nim',
  kind: 'kinh-dien',
  status: 'da-duyet',
  type: 'Trò chơi',
  title: 'Nim',
  blurb: 'Nhiều đống sỏi, mỗi lượt bốc tuỳ ý ở một đống.',
  statement: `
Có vài đống sỏi. Hai người thay phiên nhau, mỗi lượt chọn một đống và bốc ở đống đó bao nhiêu viên cũng được (ít nhất 1). Ai bốc được viên cuối cùng thì thắng.

Bấm vào một viên để bốc viên đó cùng mọi viên phía trên nó.`,
  solution: `
**Viết số sỏi mỗi đống ở hệ nhị phân, rồi cộng theo từng cột mà không nhớ** (cột nào có số chữ số 1 lẻ thì được 1, chẵn thì được 0). Kết quả này gọi là tổng Nim. Thế thua là khi tổng Nim bằng 0. Đây là kết quả của Charles Bouton, công bố đầu thế kỉ 20.

- Hết sỏi thì tổng Nim bằng 0, và người đến lượt thua.
- Từ thế có tổng Nim bằng 0, bốc ở một đống tức là đổi ít nhất một chữ số nhị phân của đống đó, nên tổng Nim thành khác 0.
- Từ thế có tổng Nim X khác 0: lấy cột cao nhất mà X có chữ số 1, chọn một đống a có chữ số 1 ở cột đó. Số a' = a XOR X nhỏ hơn a, nên bốc a − a' viên ở đống đó là được, và tổng Nim mới bằng 0.

Ví dụ ba đống 3, 4, 5: 011 ⊕ 100 ⊕ 101 = 010, khác 0, nên người đi trước thắng. Cột cao nhất của 010 là cột giá trị 2. Đống 3 = 011 có chữ số 1 ở cột đó, đổi thành 011 ⊕ 010 = 001, tức là bốc 2 viên ở đống 1.`,
  en: {
    type: 'Game',
    title: 'Nim',
    blurb: 'Several piles; each turn take any number from one pile.',
    statement: `
There are a few piles of stones. Two players take turns; on each turn a player picks one pile and takes as many stones from it as they like (at least 1). Whoever takes the last stone wins.

Click a stone to take it together with every stone above it.`,
    solution: `
**Write each pile size in binary, then add the columns without carrying** (a column with an odd number of 1s gives 1, an even number gives 0). The result is called the Nim-sum. The losing positions are exactly those with Nim-sum 0. This result is due to Charles Bouton, published in the early twentieth century.

- When no stones are left the Nim-sum is 0, and the player to move loses.
- From a position with Nim-sum 0, taking from one pile changes at least one binary digit of that pile, so the Nim-sum becomes non-zero.
- From a position with Nim-sum X ≠ 0: take the highest column where X has a 1, and pick a pile a with a 1 in that column. The number a' = a XOR X is smaller than a, so take a − a' stones from that pile, and the new Nim-sum is 0.

Example with piles 3, 4, 5: 011 ⊕ 100 ⊕ 101 = 010, which is not 0, so the first player wins. The highest column of 010 is the column worth 2. Pile 3 = 011 has a 1 in that column; change it to 011 ⊕ 010 = 001, that is, take 2 stones from pile 1.`,
  },
  thumb: () => nimBoard.render([3, 4, 5], {}),
  mount(root) {
    let piles = [3, 4, 5];
    const settings = h('div', { class: 'controls' });
    const playBox = h('div', {});
    clear(root, settings, playBox);
    const play = mountPlay(playBox, {
      game: nim,
      board: nimBoard,
      start: () => piles.slice(),
      status: (ps) => tr('Còn {list}', { list: ps.join(' · ') }),
    });
    const draw = () =>
      clear(
        settings,
        ...piles.map((n, i) =>
          field(tr('Đống {i}', { i: i + 1 }), numberInput(n, 1, 9, (v) => ((piles[i] = v), play.restart()), tr('Số viên đống {i}', { i: i + 1 }))),
        ),
        piles.length < 5 ? h('button', { type: 'button', class: 'btn ghost', onclick: () => (piles.push(3), draw(), play.restart()) }, tr('Thêm đống')) : null,
        piles.length > 2 ? h('button', { type: 'button', class: 'btn ghost', onclick: () => (piles.pop(), draw(), play.restart()) }, tr('Bớt đống')) : null,
      );
    draw();
  },
};
