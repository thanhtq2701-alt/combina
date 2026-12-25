import { cards, cardsStart, pairs } from '../games/cards.js';
import { btn, clear, field, h, noteBox, press, segmented } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { cardBoard, cardPiece } from '../ui/cardBoard.js';
import { mountPlay } from '../ui/play.js';

/** Bộ thẻ lúc mở trang: ngắn hơn đề, cùng cách thắng, và là thế thắng cho người đi trước (tests/problems.test.js kiểm). */
export const START = { n: 20 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'thpt-binh-phuoc-2023-c4',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Trò chơi',
  grade: 'THPT · Chọn đội tuyển HSG quốc gia',
  title: 'Trò chơi 99 tấm thẻ',
  blurb: 'Mỗi lượt nhặt hai thẻ liên tiếp, giữ một, bỏ một. Ai phạm vào tổng 101 thì thua.',
  source: {
    place: 'Bình Phước',
    exam: 'Kỳ thi lập đội tuyển chọn học sinh giỏi dự thi cấp quốc gia THPT, Sở GD&ĐT Bình Phước, năm học 2023–2024 (ngày thi thứ nhất 14/9/2023), môn Toán',
    item: 'Câu 4 (5,0 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2023/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-nam-2023-2024-so-gddt-binh-phuoc.html',
    note: 'Đã đối chiếu với ảnh scan đề có dòng "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Trên bàn có 99 tấm thẻ ghi các số từ 1 đến 100, thiếu thẻ số 5. A và B thay phiên nhau, A đi trước. Đến lượt mình, mỗi người nhặt hai thẻ ghi hai số liên tiếp mà số nhỏ không chia hết cho 10, giữ một thẻ trên tay rồi bỏ hẳn thẻ kia.

Người đến lượt bị thua nếu:

- không còn hai thẻ nào như vậy để nhặt;
- hoặc một trong hai thẻ vừa nhặt có tổng bằng 101 với một thẻ mà ai đó đang giữ.

Hai người luôn nhìn thấy số trên mọi tấm thẻ. Hỏi ai có cách chắc thắng?

Ở phần chơi thử, hãy bắt đầu với các thẻ từ 1 đến 20, cũng thiếu thẻ số 5. Khi đó tổng phải tránh là 21. Thẻ nào nhặt vào là thua ngay thì được gạch đi và không cho nhặt.`,
  solution: `
**Đáp số: A, người đi trước, có cách chắc thắng.**

**Ý chính: làm cho các thẻ còn lại chia thành hai nửa giống hệt nhau, rồi chép mọi nước của B sang nửa bên kia.**

**Đọc lại luật.** Số nhỏ của mỗi cặp không chia hết cho 10, nên cặp nào cũng nằm gọn trong một chục: 1–10, 11–20, …, 91–100. Khi có người giữ thẻ x thì từ đó về sau thẻ 101 − x bị cấm, vì nhặt cặp nào chứa nó cũng thua ngay. Thẻ đã bỏ thì không cấm thẻ nào. Vậy một người thua khi đến lượt mình mà không còn cặp nào gồm hai thẻ không bị cấm.

**Nước mở đầu.** A nhặt 95 và 96, giữ 95, bỏ 96. Thẻ 6 bị cấm, vì 6 + 95 = 101. Thẻ 5 vốn không có. Vậy ở chục đầu chỉ còn dùng được 1–4 và 7–10, ở chục cuối chỉ còn 91–94 và 97–100.

**Hai nửa.** Chia các thẻ còn dùng được như sau:

- nửa thứ nhất: 1–4, 11–20, 31–40, 61–70, 81–90, 97–100;
- nửa thứ hai: 7–10, 21–30, 41–50, 51–60, 71–80, 91–94.

Cặp nhặt được nào cũng nằm gọn trong một nửa. Hai thẻ x và 101 − x cũng luôn ở cùng một nửa, nên giữ một thẻ chỉ cấm thêm một thẻ của chính nửa đó. Đi một nước ở nửa này không ảnh hưởng gì tới nửa kia.

**Ghép đôi.** Ghép mỗi thẻ của nửa thứ nhất với một thẻ của nửa thứ hai:

- 1–4 với 7–10 (cộng 6), 97–100 với 91–94 (trừ 6);
- 11–20 với 21–30 và 31–40 với 41–50 (cộng 10);
- 61–70 với 51–60 và 81–90 với 71–80 (trừ 10).

Hai thẻ nhặt được cùng nhau thì hai thẻ ghép đôi với chúng cũng vậy. Hai thẻ có tổng 101 thì hai thẻ ghép đôi với chúng cũng có tổng 101, vì một thẻ tăng bao nhiêu thì thẻ kia giảm bấy nhiêu. Vậy đối với luật chơi, hai nửa giống hệt nhau.

**A chép nước.** Mỗi khi B nhặt một cặp và giữ một thẻ, A nhặt cặp ghép đôi với cặp đó, rồi giữ thẻ ghép đôi với thẻ B vừa giữ. Trước nước của B, hai nửa giống hệt nhau: thẻ nào còn dùng được thì thẻ ghép đôi với nó cũng còn dùng được. B chỉ làm thay đổi một nửa, nên ở nửa kia, cặp mà A cần vẫn còn nguyên. A đi xong thì hai nửa lại giống hệt nhau.

Vậy hễ B còn nước đi thì A cũng còn nước đi. Mỗi lượt mất hai thẻ nên ván chơi phải kết thúc, và người hết nước trước là B. **A thắng.**

**Vì sao không chép theo tổng 101?** Ta dễ nghĩ tới cách này: B nhặt a và a + 1 thì A nhặt 101 − a và 100 − a. Cách này hỏng ngay, vì B vừa giữ một trong hai thẻ của mình, nên một trong hai thẻ mà A định nhặt vừa bị cấm.

**Làm sao nghĩ ra?** Với trò hai người mà ai hết nước thì thua, hãy thử tạo ra hai phần giống hệt nhau và không ảnh hưởng tới nhau. Các chục từ 11 đến 90 ghép đôi được sẵn, chỉ còn chục đầu và chục cuối lẻ ra. Thẻ 5 đã thiếu ở giữa chục đầu, nên chỉ cần lấy hai thẻ chính giữa chục cuối, và giữ 95 để cấm luôn thẻ 6, là phần lẻ ra này cũng tách thành hai nửa bằng nhau.

**Nếu không thiếu thẻ nào?** Máy tính ra kết quả ngược lại: có đủ 100 thẻ thì người đi sau có cách chắc thắng. Bỏ ra đúng một thẻ, thẻ nào cũng vậy, thì người đi trước lại thắng. Còn với bộ thẻ trong đề, chỉ 3 trong 176 nước mở đầu là nước thắng: giữ 95 (bỏ 96), giữ 8 (bỏ 7) và giữ 98 (bỏ 97).

Trên trang: ván đầu chỉ có các thẻ từ 1 đến 20, nhưng cách thắng vẫn thế: giữ 15, bỏ 16, rồi chép nước. Bấm "Hiện thẻ ghép đôi" để thấy trên từng thẻ số của thẻ ghép đôi với nó. Bấm "Đổi cài đặt" rồi chọn 1–100 để chơi với đúng bộ thẻ trong đề.`,
  en: {
    type: 'Game',
    grade: 'High school · National olympiad team selection',
    title: 'The 99-card game',
    blurb: 'Each turn pick up two consecutive cards, keep one and drop the other. Hit the sum 101 and you lose.',
    statement: `
There are 99 cards on the table, numbered from 1 to 100 with card 5 missing. Players A and B take turns, and A moves first. On each turn a player picks up two cards with consecutive numbers, where the smaller number is not divisible by 10, then keeps one of them in hand and drops the other for good.

The player to move loses if:

- there are no two such cards left to pick up;
- or one of the two cards just picked up adds up to 101 with a card that either player is holding.

Both players can always see the numbers on all the cards. Who can force a win?

In the playable version, start with the cards from 1 to 20, again without card 5. The sum to avoid is then 21. Cards that would lose at once are crossed out and cannot be picked up.`,
    solution: `
**Answer: A, the first player, can force a win.**

**Key idea: make the remaining cards split into two identical halves, then copy every move of B in the other half.**

**Reading the rules again.** The smaller number of each pair is not divisible by 10, so every pair lies inside one block of ten: 1–10, 11–20, …, 91–100. Once somebody holds card x, card 101 − x is banned from then on, because picking up any pair that contains it loses at once. A dropped card bans nothing. So a player loses when it is their turn and no pair of two unbanned cards is left.

**The first move.** A picks up 95 and 96, keeps 95 and drops 96. Card 6 is now banned, because 6 + 95 = 101. Card 5 was never there. So in the first block only 1–4 and 7–10 can still be used, and in the last block only 91–94 and 97–100.

**Two halves.** Split the cards that can still be used as follows:

- first half: 1–4, 11–20, 31–40, 61–70, 81–90, 97–100;
- second half: 7–10, 21–30, 41–50, 51–60, 71–80, 91–94.

Every pair that can be picked up lies inside one half. Cards x and 101 − x are always in the same half too, so keeping a card only bans one more card of that same half. A move in one half does not affect the other half at all.

**Partners.** Match each card of the first half with a card of the second half:

- 1–4 with 7–10 (add 6), 97–100 with 91–94 (subtract 6);
- 11–20 with 21–30, and 31–40 with 41–50 (add 10);
- 61–70 with 51–60, and 81–90 with 71–80 (subtract 10).

If two cards can be picked up together, so can their partners. If two cards add up to 101, so do their partners, because one number goes up by as much as the other goes down. So, as far as the rules are concerned, the two halves are identical.

**A copies.** Whenever B picks up a pair and keeps a card, A picks up the partner pair and keeps the partner of the card B has just kept. Before B's move the two halves are identical: if a card can still be used, so can its partner. B changes only one half, so the pair that A needs is still there in the other half. After A's move the halves are identical again.

So whenever B can move, A can move too. Every turn removes two cards, so the game must end, and B is the first to run out of moves. **A wins.**

**Why not copy through the sum 101?** It is tempting to answer a and a + 1 with 101 − a and 100 − a. This fails at once: B has just kept one of those two cards, so one of the two cards A wants has just been banned.

**How could one think of this?** In a two-player game where running out of moves loses, try to create two identical parts that do not affect each other. The blocks from 11 to 90 already pair up, and only the first and the last block are left over. Card 5 is already missing from the middle of the first block. So it is enough to take the two middle cards of the last block and keep 95, which also bans card 6: the leftover part then splits into two equal halves as well.

**What if no card is missing?** The computer finds the opposite result: with all 100 cards, the second player can force a win. Take out exactly one card, whichever it is, and the first player wins again. With the cards of the exam, only 3 of the 176 opening moves win: keep 95 (drop 96), keep 8 (drop 7) and keep 98 (drop 97).

On this page: the first game uses only the cards from 1 to 20, but the winning strategy is the same: keep 15, drop 16, then copy. Press "Show partner cards" to see the number of its partner on each card. Press "Change settings" and choose 1–100 to play with the cards of the exam.`,
    source: {
      exam: 'Binh Phuoc Province selection exam for the high-school team going to the national olympiad, school year 2023–2024 (first day, 14 September 2023), Mathematics',
      item: 'Question 4 (5.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => cardPiece({ n: 100, kept: [35], dropped: [36] }, 33, 37),
  mount(root) {
    let { n } = START;
    let mates = false;
    const playBox = h('div', {});
    const plan = noteBox();
    const size = segmented([['20', '1–20'], ['60', '1–60'], ['100', '1–100']], String(n), (v) => (deal(Number(v)), play.restart()), tr('Các thẻ'));
    const matesBtn = btn(tr('Hiện thẻ ghép đôi'), () => ((mates = !mates), play.redraw(), explain()), 'ghost');
    clear(
      root,
      playBox,
      h(
        'section',
        { class: 'explore' },
        h('h2', {}, tr('Gợi ý chiến thuật')),
        h('p', {}, tr('Hãy chơi thử vài ván trước. Khi bí, bấm nút để xem một cách chắc thắng cho người đi trước.')),
        h('div', { class: 'actions' }, matesBtn),
        plan,
      ),
    );
    const play = mountPlay(playBox, {
      game: cards,
      board: cardBoard({ mates: () => mates }),
      start: () => cardsStart(n),
      status: (s) => tr('Còn {n} cặp nhặt được', { n: pairs(s).length }),
      settings: [field(tr('Các thẻ'), size)],
      summary: () => tr('Thẻ 1–{n}, thiếu số 5', { n }),
      more: () => (n < 100 ? h('p', { class: 'actions' }, btn(tr('Chơi với đủ 99 thẻ như trong đề'), () => (deal(100), play.playAgain()), 'ghost')) : null),
    });

    /** Đổi sang bộ thẻ từ 1 đến max. @param {number} max */
    function deal(max) {
      n = max;
      size.set(String(n));
      explain();
    }

    function explain() {
      press(matesBtn, mates);
      clear(
        plan,
        mates
          ? tr('Nước mở đầu: giữ {keep}, bỏ {drop}, nên thẻ 6 bị cấm. Các thẻ còn lại chia thành hai nửa giống hệt nhau; số sau mũi tên là thẻ ghép đôi ở nửa bên kia. Sau đó đối thủ nhặt cặp nào, bạn nhặt cặp ghép đôi với nó, và giữ thẻ ghép đôi với thẻ đối thủ vừa giữ.', { keep: n - 5, drop: n - 4 })
          : null,
      );
    }
    explain();
  },
};
