import { chomp, chompStart } from '../games/chomp.js';
import { clear, field, h } from '../lib/dom.js';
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
      h('div', { class: 'controls' }, sel('Số hàng', rows, (x) => (rows = x)), sel('Số cột', cols, (x) => (cols = x))),
      playBox,
    );
    const play = mountPlay(playBox, {
      game: chomp,
      board: chompBoard(() => cols),
      start: () => chompStart(rows, cols),
      status: (r) => `Còn ${r.reduce((a, x) => a + x, 0)} ô`,
    });
  },
};
