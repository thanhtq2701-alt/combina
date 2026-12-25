import { lampGrid, press } from '../puzzles/lamps.js';
import { lampSvg, mountLamps } from '../ui/lampView.js';

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-hue-2026-c6',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Lớp 9 · HSG cấp thành phố',
  title: '16 bóng đèn đổi ba màu',
  blurb: 'Bấm một ô thì cả hàng và cột của nó đổi màu. Đưa được cả bảng về màu vàng không?',
  source: {
    place: 'Huế',
    exam: 'Kỳ thi chọn học sinh giỏi thành phố trung học cơ sở, Sở GD&ĐT thành phố Huế, năm học 2025–2026, môn Toán',
    item: 'Câu 6 (2,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/03/de-chon-hoc-sinh-gioi-toan-thcs-nam-2025-2026-so-gddt-hue.html',
    note: 'Đã đối chiếu với ảnh scan đề ghi "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Mỗi ô của một bảng 4×4 có một bóng đèn. Đèn đổi màu theo vòng xanh → vàng → đỏ → xanh. Lúc đầu cả 16 đèn đều xanh. Mỗi bước, ta chọn một ô; khi đó đèn ở ô ấy và mọi đèn cùng hàng hoặc cùng cột với nó đều đổi màu một lần.

a) Có thể làm cho cả 16 đèn cùng màu vàng không? Nếu có, hãy chỉ ra cách làm.

b) Có thể làm cho riêng đèn ở góc trên bên trái màu vàng, còn 15 đèn kia màu xanh không? Vì sao?`,
  solution: `
Ghi xanh là 0, vàng là 1, đỏ là 2. Mỗi lần đổi màu là cộng thêm 1 rồi lấy số dư khi chia cho 3.

**a) Được, chỉ cần 4 bước: chọn một cột, rồi bấm mỗi ô của cột đó đúng một lần.**

- Đèn nằm trong cột đó: cả 4 lần bấm đều cùng cột với nó, nên nó đổi màu 4 lần. Vì 4 chia 3 dư 1 nên đèn từ xanh thành vàng.
- Đèn nằm ngoài cột đó: chỉ lần bấm ở cùng hàng mới tác động tới nó, nên nó đổi màu đúng 1 lần, cũng thành vàng.

**b) Không được. Xét tổng các số trên từng hàng, lấy số dư khi chia cho 3.**

Khi bấm một ô, hàng chứa ô đó có cả 4 đèn đổi màu, nên tổng tăng 4, tức là tăng 1 nếu chỉ tính số dư. Mỗi hàng khác có đúng 1 đèn đổi màu (đèn cùng cột với ô được bấm), nên tổng cũng tăng 1. Vậy sau mỗi bước, số dư của **cả bốn hàng cùng tăng 1**.

Lúc đầu bốn hàng đều có tổng bằng 0, nên ở mọi thời điểm bốn hàng luôn có số dư bằng nhau. Nếu chỉ có đèn góc trên bên trái màu vàng thì hàng đầu có tổng 1, còn ba hàng kia có tổng 0. Hai số dư này khác nhau, nên không thể có trạng thái đó.

Trên trang: bấm "Hiện số dư hàng, cột" để thấy các số ở rìa luôn bằng nhau. Bấm "Máy giải" để máy tìm cách bấm ít lần nhất. Máy đã xét hết các cách và xác nhận câu a không thể làm với ít hơn 4 lần bấm.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 9 · City gifted-student contest',
    title: '16 lamps in three colours',
    blurb: 'Pressing a square changes its whole row and column. Can the whole grid turn yellow?',
    statement: `
Each square of a 4×4 grid holds a lamp. A lamp changes colour in the cycle blue → yellow → red → blue. At the start all 16 lamps are blue. At each step we choose a square; the lamp in it and every lamp in the same row or the same column each change colour once.

a) Can all 16 lamps become yellow? If so, show how.

b) Can only the lamp in the top-left corner be yellow while the other 15 are blue? Why?`,
    solution: `
Write blue as 0, yellow as 1 and red as 2. Each colour change adds 1, and we keep the remainder on division by 3.

**a) Yes, and 4 steps are enough: choose a column and press each of its squares exactly once.**

- A lamp in that column: all 4 presses are in its column, so it changes 4 times. Since 4 leaves remainder 1 on division by 3, it goes from blue to yellow.
- A lamp outside that column: only the press in its own row reaches it, so it changes exactly once and also becomes yellow.

**b) No. Look at the sum of the numbers in each row, taking the remainder on division by 3.**

When a square is pressed, all 4 lamps in its row change, so that row's sum goes up by 4, which is 1 as far as remainders go. In every other row exactly 1 lamp changes (the one in the pressed column), so its sum also goes up by 1. So at each step the remainders of **all four rows go up by 1 together**.

At the start all four sums are 0, so the four rows always have equal remainders. If only the top-left lamp were yellow, the first row would have sum 1 and the other three would have sum 0. These remainders differ, so that state is impossible.

On this page: press "Show row and column remainders" to see that the numbers on the edges are always equal. Press "Ask the computer" to get the fewest presses. The computer has checked every way and confirms that part a cannot be done in fewer than 4 presses.`,
    source: {
      exam: 'Hue City gifted-student contest for lower secondary, school year 2025–2026, Mathematics',
      item: 'Question 6 (2.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => lampSvg(press(press(lampGrid(), 1, 1), 2, 3)),
  mount: mountLamps,
};
