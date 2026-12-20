import { chomp, chompStart } from '../games/chomp.js';
import { clear, field, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { chompBoard } from '../ui/boards.js';
import { mountPlay } from '../ui/play.js';

/** @type {import('./index.js').Problem} */
export default {
  id: 'chomp',
  kind: 'kinh-dien',
  status: 'da-duyet',
  type: 'Trò chơi',
  title: 'Chomp: thanh sô-cô-la có độc',
  blurb: 'Ăn dần thanh sô-cô-la. Ai phải ăn ô độc thì thua.',
  statement: `
Một thanh sô-cô-la hình chữ nhật, ô ở góc trên bên trái có độc. Hai người thay phiên nhau chọn một ô còn lại, rồi ăn ô đó cùng mọi ô nằm ở dưới và bên phải nó. Ai phải ăn ô độc thì thua.

Ai có cách chắc thắng?`,
  solution: `
**Với mọi thanh lớn hơn 1×1, người đi trước có cách chắc thắng.** Chứng minh bằng lập luận "mượn chiến lược":

Giả sử người đi sau có cách chắc thắng. Người đi trước ăn đúng một ô ở góc dưới bên phải. Người đi sau đáp bằng nước X theo cách thắng của mình. Nhưng nước X nào cũng ăn luôn ô góc dưới bên phải, nên người đi trước có thể đi ngay X từ đầu để được đúng thế đó, rồi chơi theo cách thắng của người đi sau. Như vậy người đi trước cũng có cách thắng, mâu thuẫn. Trò chơi luôn kết thúc và không có hoà, nên người đi trước thắng.

Lập luận này cho biết có cách thắng, nhưng không chỉ ra nước đi. Với thanh vuông thì có cách cụ thể: ăn ô ở hàng 2, cột 2, để lại hình chữ L hai cánh dài bằng nhau, rồi đối thủ ăn bao nhiêu ở một cánh thì mình ăn bấy nhiêu ở cánh kia. Với thanh chữ nhật bất kì, **chưa ai tìm ra công thức chung** cho nước thắng. Máy ở đây tìm bằng cách xét hết mọi thế.

Sau một nước đúng, mở "Xem lại ván" và bấm "Thử một nước của đối thủ" để tự đi thay đối thủ và xem máy đáp.`,
  en: {
    type: 'Game',
    title: 'Chomp: the poisoned chocolate bar',
    blurb: 'Eat the chocolate bar bit by bit. Whoever has to eat the poisoned square loses.',
    statement: `
A rectangular chocolate bar has a poisoned square in its top-left corner. Two players take turns choosing a remaining square and eating it together with every square below it and to its right. Whoever has to eat the poisoned square loses.

Who can force a win?`,
    solution: `
**On every bar larger than 1×1, the first player can force a win.** The proof is a "strategy-stealing" argument:

Suppose the second player had a winning strategy. Let the first player eat only the bottom-right square. The second player answers with some move X from their winning strategy. But every move X also eats the bottom-right square, so the first player could have played X right away and reached exactly the same position, then followed the second player's winning strategy. So the first player would win too, a contradiction. The game always ends and cannot be drawn, so the first player wins.

This argument shows that a winning move exists, but it does not say which one. On a square bar there is an explicit strategy: eat the square in row 2, column 2, leaving an L shape with two equal arms, then copy your opponent on the other arm. For a general rectangle, **nobody has found a general formula yet** for the winning move. The computer here finds it by checking every position.

After a right move, open "Game review" and press "Try an opponent's move" to play for your opponent and see how the computer replies.`,
  },
  thumb: () => chompBoard(() => 6).render([6, 6, 5, 3], {}),
  mount(root) {
    let rows = 4;
    let cols = 5;
    /** @param {string} label @param {number} v @param {(x: number) => void} set */
    const sel = (label, v, set) => {
      const el = h('select', { 'aria-label': label });
      for (let i = 2; i <= 7; i++) el.append(h('option', { value: i, selected: i === v }, i));
      el.addEventListener('change', () => (set(Number(el.value)), play.restart()));
      return field(label, el);
    };
    const playBox = h('div', {});
    clear(
      root,
      h('div', { class: 'controls' }, sel(tr('Số hàng'), rows, (x) => (rows = x)), sel(tr('Số cột'), cols, (x) => (cols = x))),
      playBox,
    );
    const play = mountPlay(playBox, {
      game: chomp,
      board: chompBoard(() => cols),
      start: () => chompStart(rows, cols),
      status: (r) => tr('Còn {n} ô', { n: r.reduce((a, x) => a + x, 0) }),
    });
  },
};
