import { range } from '../games/pile.js';
import { stonesSvg, triangle } from '../ui/boards.js';
import { mountPileProblem } from '../ui/pileProblem.js';

/** Ván lúc mở trang: thế thắng cho người đi trước (tests/problems.test.js kiểm). */
export const START = { S: range(1, 30), n: 40, nMax: 3000, examN: 2012 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-thai-nguyen-2012-c3b',
  kind: 'de-thi',
  status: 'nhap',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: '2012 viên sỏi, mỗi lượt bốc 1 đến 30',
  blurb: 'Ai lấy được viên sỏi cuối cùng là người thắng.',
  source: {
    place: 'Thái Nguyên',
    exam: 'Tuyển sinh lớp 10 THPT chuyên tỉnh Thái Nguyên, năm học 2012–2013, môn Toán (đề chuyên Tin học)',
    item: 'Câu 3, ý b',
    checked: 'ban-danh-may',
    url: 'https://vndoc.com/de-thi-tuyen-sinh-lop-10-thpt-chuyen-tin-hoc-tinh-thai-nguyen-nam-2012-2013-mon-toan-66164',
    note: 'Mới đối chiếu với bản đánh máy trên VnDoc (có tiêu đề "Đề thi chính thức" của Sở). Chưa xem được bản scan.',
  },
  statement: `
Một hộp đựng 2012 viên sỏi. A và B thay phiên nhau bốc sỏi khỏi hộp; đến lượt ai thì người đó bốc ít nhất 1 viên, nhiều nhất 30 viên. Ai lấy được viên sỏi cuối cùng là người thắng.

Người nào có cách chắc thắng? Hãy chỉ ra cách chơi đó.`,
  solution: `
**Người bốc trước thắng: lượt đầu bốc 28 viên, sau đó đối thủ bốc x viên thì mình bốc 31 − x viên.**

Mỗi lượt bốc từ 1 đến 30 viên, và 1 + 30 = 31. Gọi một số sỏi là "xấu" nếu nó chia hết cho 31.

- Đến lượt mình mà còn số sỏi xấu (kể cả 0): bốc x viên với 1 ≤ x ≤ 30 thì số còn lại không chia hết cho 31.
- Đến lượt mình mà số sỏi chia 31 dư r (1 ≤ r ≤ 30): bốc đúng r viên thì để lại số xấu cho đối thủ.

Ta có 2012 = 31 · 64 + 28. Người bốc trước lấy 28 viên, còn 1984 = 31 · 64. Từ đó, mỗi khi đối thủ bốc x viên (1 ≤ x ≤ 30) thì người bốc trước bốc 31 − x viên (cũng nằm trong khoảng 1 đến 30). Sau mỗi lượt của người bốc trước, số sỏi lại chia hết cho 31: 1984, 1953, …, 31, 0. Vì vậy người bốc trước lấy được viên cuối cùng.

Trên trang: chơi với số sỏi nhỏ, xem bảng thắng/thua lặp với chu kì 31, rồi áp vào n = 2012.`,
  en: {
    type: 'Game',
    grade: 'Grade 10 gifted-school entrance',
    title: '2012 stones, take 1 to 30',
    blurb: 'Whoever takes the last stone wins.',
    statement: `
A box holds 2012 stones. A and B take turns removing stones; on each turn the player takes at least 1 and at most 30 stones. Whoever takes the last stone wins.

Which player can force a win? Describe the strategy.`,
    solution: `
**The first player wins: take 28 stones first, then whenever the opponent takes x stones, take 31 − x.**

Each turn takes 1 to 30 stones, and 1 + 30 = 31. Call a number of stones "bad" if it is a multiple of 31.

- If it is your turn and the number left is bad (including 0): taking x stones with 1 ≤ x ≤ 30 leaves a number that is not a multiple of 31.
- If it is your turn and the number left has remainder r (1 ≤ r ≤ 30) when divided by 31: taking exactly r stones leaves a bad number for your opponent.

We have 2012 = 31 · 64 + 28. The first player takes 28, leaving 1984 = 31 · 64. From then on, whenever the opponent takes x stones (1 ≤ x ≤ 30), the first player takes 31 − x (also between 1 and 30). After each of the first player's turns the number left is again a multiple of 31: 1984, 1953, …, 31, 0. So the first player takes the last stone.

On this page: play with a small number of stones, see the win/lose table repeat with period 31, then apply it to n = 2012.`,
    source: {
      exam: 'Thai Nguyen entrance exam for specialised high schools, school year 2012–2013, Mathematics (paper for the informatics class)',
      item: 'Question 3, part b',
      note: 'Checked only against a retyped copy on VnDoc (with the department\'s "official paper" heading). The scanned paper has not been found yet.',
    },
  },
  thumb: () => stonesSvg(78, 78, triangle),
  mount: (root) => mountPileProblem(root, START),
};
