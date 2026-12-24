import { CANDY, stonesSvg, triangle } from '../ui/boards.js';
import { mountCandy } from '../ui/candyProblem.js';

/** Ván lúc mở trang: 22 viên như ý 2 của đề, thế thắng cho người đi trước (tests/problems.test.js kiểm). */
export const START = { k: 5, n: 22, kChoices: [2, 3, 4, 5, 6, 7], nMax: 60 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-ha-noi-2021-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Bốc kẹo, không lặp số vừa bốc',
  blurb: 'Mỗi lượt bốc 1 đến 5 viên, nhưng không được bốc đúng số đối thủ vừa bốc.',
  source: {
    place: 'Hà Nội',
    exam: 'Kỳ thi tuyển sinh lớp 10 THPT, Sở GD&ĐT Hà Nội, năm học 2021–2022, môn Toán (chuyên Tin)',
    item: 'Bài V (1,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2021/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-tin-nam-2021-2022-so-gddt-ha-noi.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức", ngày thi 14/6/2021) đăng ở trang trên.',
  },
  statement: `
Có n viên kẹo. An và Bình thay phiên nhau bốc, An bốc trước. Mỗi lượt bốc từ 1 đến 5 viên, nhưng **không được bốc đúng số viên mà người kia vừa bốc**. Ai đến lượt mà không bốc được nữa thì thua.

1) Với n = 7, Bình phải chơi thế nào để chắc thắng?

2) Với n = 22, An phải chơi thế nào để chắc thắng?

**Câu hỏi thêm, không có trong đề:** với những n nào thì người đi trước thua?`,
  solution: `
**Trả lời: với n = 7, Bình thắng. Với n = 22, An thắng, chẳng hạn mở đầu bằng 2 viên.**

**Mẹo quen hỏng ở đâu?** Nếu không có luật cấm, ta luôn chừa lại một bội của 6: đối thủ bốc x viên thì mình bốc 6 − x viên. Ở trò này, cách bù đó chỉ hỏng khi x = 3, vì 6 − 3 = 3 đúng là số vừa bị cấm. Một chỗ hỏng cũng đủ làm quy luật đổi hẳn.

**Ý 1: n = 7.** Bình đáp mỗi nước của An như sau:

- An bốc 2, 3, 4 hoặc 5 viên: còn lại 5, 4, 3 hoặc 2 viên. Bình bốc hết, vì số đó khác số An vừa bốc.
- An bốc 1 viên, còn 6: Bình bốc 3, còn 3 viên mà An không được bốc 3. An bốc 1 thì Bình bốc nốt 2, An bốc 2 thì Bình bốc nốt 1.

Cách nào Bình cũng lấy viên cuối, nên An thua.

**Ý 2: n = 22, và cách chơi cho mọi n.** Người chơi đúng luôn để lại cho đối thủ một trong bốn thế sau. Gọi đó là các thế thua:

- **Thế A:** số kẹo chia hết cho 13.
- **Thế B:** số kẹo chia 13 dư 7.
- **Thế C:** số kẹo chia 13 dư 3, và mình vừa bốc 3.
- **Thế D:** số kẹo chia 13 dư 5, và mình vừa bốc 5.

Từ một thế thua, đối thủ bốc kiểu gì mình cũng đáp được để lại một thế thua khác:

- **Từ A,** đối thủ bốc 1, 2, 3, 4, 5 thì mình bốc 5, 4, 5, 2, 1. Khi đối thủ bốc 3 thì mình để lại thế D, bốn trường hợp kia để lại thế B.
- **Từ B,** đối thủ bốc 1, 2, 3, 4, 5 thì mình bốc 3, 5, 4, 3, 2. Khi đối thủ bốc 1 thì mình để lại thế C, bốn trường hợp kia để lại thế A.
- **Từ C** (đối thủ không được bốc 3), đối thủ bốc 1, 2, 4, 5 thì mình bốc 2, 1, 5, 4. Hai trường hợp đầu để lại thế A, hai trường hợp sau để lại thế B.
- **Từ D** (đối thủ không được bốc 5), đối thủ bốc 1, 2, 3, 4 thì mình bốc 4, 3, 2, 1, luôn để lại thế A.

Số mình bốc luôn khác số đối thủ vừa bốc, và luôn còn đủ kẹo để bốc. Kẹo thì cứ ít dần, nên người hết nước đi trước là đối thủ.

Với n = 22 = 13 + 9, An bốc 2 viên, để lại 20 = 13 + 7 viên, tức là thế B. Từ đó An đáp theo danh sách trên. Mở đầu bằng 1 hoặc 3 viên cũng thắng.

**Vậy người đi trước thua khi nào?** Đúng khi n chia 13 dư 0 hoặc 7. Với các n khác, An mở đầu như sau:

- n chia 13 dư 1, 2, 3, 4, 5: bốc đúng số dư, để lại thế A.
- n chia 13 dư 6: bốc 3, để lại thế C.
- n chia 13 dư 8, 9, 10, 11, 12: bốc 1, 2, 3, 4, 5, để lại thế B.

**Làm sao nghĩ ra?** Tính ngược từ ván nhỏ: 0 viên là thua, rồi xét 1 viên, 2 viên và cứ thế tiếp. Chỉ ghi số kẹo thì chưa đủ, phải ghi cả số vừa bốc, vì cùng 3 viên kẹo mà vừa bốc 3 thì thua, vừa bốc 1 thì thắng. Hai thế C và D lộ ra từ đó.

**Đổi số 5 thành số khác.** Nếu mỗi lượt được bốc từ 1 đến k viên với k chẵn thì luật cấm không giúp được ai: k + 1 là số lẻ nên k + 1 − x luôn khác x, mẹo bù cho đủ k + 1 vẫn dùng được, và người đi trước thua đúng khi n chia hết cho k + 1. Với k lẻ thì mẹo đó hỏng ở x = (k + 1)/2, nên phải tính riêng cho từng k.

Trên trang: ván mở sẵn với 22 viên. Muốn thử ý 1, mở phần "Đổi cài đặt", chỉnh "Số kẹo lúc đầu" về 7 và để máy đi trước. Bấm "Gợi ý" để xem nước đúng ở thế đang chơi. Ở bảng thắng/thua, đổi "Số vừa bốc" để thấy một số bị cấm làm thế thua dời đi đâu, rồi bấm "Hiện quy luật" để các ô xếp thành cột.`,
  en: {
    type: 'Game',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Candies: never repeat the last take',
    blurb: 'Take 1 to 5 candies per turn, but never the same number your opponent has just taken.',
    statement: `
There are n candies and two players, who take turns. Each turn a player takes 1 to 5 candies, but **never the same number that the other player has just taken**. A player who cannot move on their turn loses.

1) For n = 7, how can the second player be sure to win?

2) For n = 22, how can the first player be sure to win?

**An extra question, not in the exam:** for which n does the first player lose?`,
    solution: `
**Answer: for n = 7, the second player wins. For n = 22, the first player wins, for example by taking 2 candies.**

**Where does the usual trick fail?** Without the extra rule you would always leave a multiple of 6: whenever the opponent takes x candies, you take 6 − x. In this game that reply fails only when x = 3, because 6 − 3 = 3 is exactly the number that is not allowed. One gap is enough to change the whole pattern.

**Part 1: n = 7.** The second player answers the first move like this:

- After a move of 2, 3, 4 or 5 candies, there are 5, 4, 3 or 2 left. The second player takes them all, which is allowed because that number is not the one just taken.
- After a move of 1 candy, there are 6 left. The second player takes 3, leaving 3, and the first player may not take 3. If the first player takes 1, the second takes the last 2; if the first player takes 2, the second takes the last 1.

Either way the second player takes the last candy, so the first player loses.

**Part 2: n = 22, and how to play for every n.** A player who plays right always leaves the opponent one of these four positions. Call them the losing positions:

- **Position A:** the number of candies is a multiple of 13.
- **Position B:** the number of candies has remainder 7 when divided by 13.
- **Position C:** the number of candies has remainder 3 when divided by 13, and you have just taken 3.
- **Position D:** the number of candies has remainder 5 when divided by 13, and you have just taken 5.

From a losing position, whatever the opponent takes, you can answer and leave another losing position:

- **From A,** if the opponent takes 1, 2, 3, 4, 5, you take 5, 4, 5, 2, 1. After a 3 you leave position D; in the other four cases you leave position B.
- **From B,** if the opponent takes 1, 2, 3, 4, 5, you take 3, 5, 4, 3, 2. After a 1 you leave position C; in the other four cases you leave position A.
- **From C** (the opponent may not take 3), if the opponent takes 1, 2, 4, 5, you take 2, 1, 5, 4. The first two cases leave position A, the last two leave position B.
- **From D** (the opponent may not take 5), if the opponent takes 1, 2, 3, 4, you take 4, 3, 2, 1, always leaving position A.

The number you take is always different from the number just taken, and there are always enough candies for it. The candies keep running down, so the opponent is the one who runs out of moves.

For n = 22 = 13 + 9, the first player takes 2 candies and leaves 20 = 13 + 7, which is position B. From then on the first player answers as listed above. Starting with 1 or 3 candies also wins.

**So when does the first player lose?** Exactly when n has remainder 0 or 7 when divided by 13. For every other n, the first player starts like this:

- Remainder 1, 2, 3, 4, 5: take exactly the remainder, leaving position A.
- Remainder 6: take 3, leaving position C.
- Remainder 8, 9, 10, 11, 12: take 1, 2, 3, 4, 5, leaving position B.

**How could one think of this?** Work backwards from small games: 0 candies is lost, then look at 1 candy, 2 candies, and so on. Writing down only the number of candies is not enough. You also need the number just taken: with 3 candies left you lose if a 3 has just been taken, but win if a 1 has. That is how positions C and D show up.

**What if 5 is replaced by another number?** Suppose each turn allows 1 to k candies. If k is even, the extra rule changes nothing: k + 1 is odd, so k + 1 − x is never equal to x, the trick of completing k + 1 still works, and the first player loses exactly when n is a multiple of k + 1. If k is odd, the trick fails at x = (k + 1)/2, so each k has to be worked out separately.

On this page: the game opens with 22 candies. To try part 1, open "Change settings", set "Candies at start" to 7 and let the computer move first. Press "Hint" to see the right moves in the current position. In the win/lose table, change "Number just taken" to see where the losing positions move when a number is ruled out, then press "Show the pattern" to line the squares up in columns.`,
    source: {
      exam: 'Hà Nội entrance exam for grade 10 of upper secondary school, school year 2021–2022, Mathematics (paper for the informatics class)',
      item: 'Problem V (1.0 point)',
      note: 'Checked against the scan of the paper (one page, marked "official paper", exam date 14 June 2021) shown on the page above.',
    },
  },
  thumb: () => stonesSvg(21, 21, triangle, () => '', CANDY),
  mount: (root) => mountCandy(root, START),
};
