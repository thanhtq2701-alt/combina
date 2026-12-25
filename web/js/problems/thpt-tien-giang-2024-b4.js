import { mountDigits, patchSvg } from '../ui/digitView.js';

/** Cỡ bảng lúc mở trang: bảng trống nên luôn có cách đạt mức tốt nhất (tests/digits.test.js kiểm). */
export const START = { size: 5 };

/** Hình trên thẻ bài: mỗi chữ số đủ 10 ô nhưng hàng nào, cột nào cũng có cả mười chữ số, để không lộ đáp án câu a. */
export const MIXED = Array.from({ length: 100 }, (_, i) => ((3 * Math.floor(i / 10) + (i % 10)) % 10) + 1);

/** @type {import('./index.js').Problem} */
export default {
  id: 'thpt-tien-giang-2024-b4',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Điền số',
  grade: 'THPT · Chọn đội tuyển HSG quốc gia',
  title: 'Mười chữ số trên bảng 10×10',
  blurb: 'Mỗi chữ số viết đúng 10 lần. Hàng và cột có thể chứa ít chữ số khác nhau tới mức nào?',
  source: {
    place: 'Tiền Giang',
    exam: 'Kỳ thi lập đội tuyển học sinh giỏi dự thi cấp quốc gia THPT, Sở GD&ĐT Tiền Giang, năm học 2024–2025 (ngày thi 17/9/2024), môn Toán',
    item: 'Bài 4 (5,0 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2024/09/de-lap-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2024-2025-so-gddt-tien-giang.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức") đăng ở trang trên.',
  },
  statement: `
Người ta viết các chữ số từ 0 đến 9 vào bảng 10×10, mỗi ô một chữ số, sao cho mỗi chữ số xuất hiện đúng 10 lần. Thứ tự viết tuỳ ý.

a) Có thể viết sao cho hàng nào, cột nào cũng có không quá bốn chữ số khác nhau không?

b) Chứng minh rằng dù viết thế nào, cũng có một hàng hoặc một cột có ít nhất bốn chữ số khác nhau.

Ở phần chơi thử, bảng nhỏ hơn: trên bảng n×n, viết mỗi số từ 1 đến n đúng n lần.`,
  solution: `
**Trả lời câu a: có.** Bấm "Xem bảng 10×10" để xem một cách viết. Các hàng của bảng đó, từ trên xuống:

- Hàng 1 và 2: 5555500077
- Hàng 3: 6688000077
- Hàng 4 và 5: 6688222277
- Hàng 6: 6688229999
- Hàng 7: 6688339999
- Hàng 8: 4443339911
- Hàng 9: 4443331111
- Hàng 10: 4444331111

Mỗi chữ số có đúng 10 ô, và hàng nào, cột nào cũng có ba hoặc bốn chữ số khác nhau.

**Câu b. Ý chính: đếm theo từng chữ số, đừng đếm theo từng hàng.** Với mỗi chữ số, xem nó nằm trên bao nhiêu hàng và bao nhiêu cột.

**Mỗi chữ số chiếm ít nhất 7 hàng và cột.** Giả sử một chữ số nằm trên r hàng và c cột. Mười ô của nó đều là chỗ giao của r hàng và c cột đó, nên r · c ≥ 10. Nếu r + c ≤ 6 thì r · c nhiều nhất là 3 · 3 = 9, không đủ. Vậy r + c ≥ 7.

**Đếm bằng hai cách.** Cộng r + c của cả mười chữ số, được tổng S.

- Theo từng chữ số: S ≥ 10 · 7 = 70.
- Theo từng hàng, từng cột: một hàng có bao nhiêu chữ số khác nhau thì được đếm bấy nhiêu lần, cột cũng vậy. Nên S cũng là tổng của số chữ số khác nhau ở 10 hàng và 10 cột.

Nếu hàng nào, cột nào cũng chỉ có nhiều nhất ba chữ số khác nhau thì S ≤ 20 · 3 = 60, trái với S ≥ 70. Vậy phải có một hàng hoặc một cột có ít nhất bốn chữ số khác nhau.

**Hai câu ghép lại:** bốn là con số tốt nhất. Câu b nói không thể ít hơn, câu a nói làm được bằng bốn.

**Làm sao nghĩ ra bảng ở câu a?** Câu b chỉ đường: muốn hàng và cột ít chữ số khác nhau thì mỗi chữ số phải gom lại, vừa trong khung 2×5, hoặc khung 3×4 bỏ hai ô (đặt ngang hay dọc đều được). Bảng ở trên xếp mười mảng như vậy cạnh nhau, và S đúng bằng 70.

**Bảng nhỏ hơn.** Lập luận trên dùng được cho mọi cỡ.

- Bảng 4×4: mỗi số có r + c ≥ 4, tổng ít nhất 16 trên 8 hàng và cột, nên tốt nhất là 2.
- Bảng 5×5: r + c ≥ 5, tổng ít nhất 25 trên 10 hàng và cột, nên tốt nhất là 3.
- Bảng 6×6: r + c ≥ 5, tổng ít nhất 30 trên 12 hàng và cột, nên tốt nhất là 3.
- Bảng 7×7: r + c ≥ 6, tổng ít nhất 42 trên 14 hàng và cột, nên tốt nhất là 3. Ở đây không dư chút nào: muốn đạt mức 3 thì hàng nào, cột nào cũng phải có đúng ba số khác nhau.

Trên trang: con số ở cuối mỗi hàng, mỗi cột cho biết ở đó có mấy số khác nhau. Bấm "Đếm hàng và cột của từng số" để thấy hai cách đếm ra cùng một tổng. Bấm "Máy xem giúp" để biết số nào điền sai đường đầu tiên, bấm "Máy điền tiếp" để máy điền nốt.`,
  en: {
    type: 'Number filling',
    grade: 'High school · National olympiad team selection',
    title: 'Ten digits on a 10×10 grid',
    blurb: 'Each digit is written exactly 10 times. How few different digits can the rows and columns contain?',
    statement: `
The digits from 0 to 9 are written in a 10×10 grid, one digit in each square, so that every digit appears exactly 10 times. They may be placed in any order.

a) Can this be done so that no row and no column contains more than four different digits?

b) Prove that, however the digits are placed, some row or some column contains at least four different digits.

The playable grids are smaller: on an n×n grid, write each number from 1 to n exactly n times.`,
    solution: `
**Answer to part a: yes.** Press "Show a 10×10 grid" to see one way. Its rows, from top to bottom:

- Rows 1 and 2: 5555500077
- Row 3: 6688000077
- Rows 4 and 5: 6688222277
- Row 6: 6688229999
- Row 7: 6688339999
- Row 8: 4443339911
- Row 9: 4443331111
- Row 10: 4444331111

Each digit fills exactly 10 squares, and every row and every column contains three or four different digits.

**Part b. Key idea: count digit by digit, not row by row.** For each digit, look at how many rows and how many columns it appears in.

**Each digit takes up at least 7 rows and columns.** Suppose a digit appears in r rows and c columns. Its ten squares all lie where those r rows and c columns cross, so r · c ≥ 10. If r + c ≤ 6, then r · c is at most 3 · 3 = 9, which is not enough. So r + c ≥ 7.

**Count in two ways.** Add up r + c over all ten digits, and call the total S.

- Digit by digit: S ≥ 10 · 7 = 70.
- Line by line: a row is counted once for each different digit in it, and so is a column. So S is also the sum of the numbers of different digits in the 10 rows and the 10 columns.

If every row and every column had at most three different digits, then S ≤ 20 · 3 = 60, which contradicts S ≥ 70. So some row or some column contains at least four different digits.

**The two parts together:** four is the best possible. Part b says that fewer is impossible, and part a says that four can be reached.

**How could one find the grid in part a?** Part b shows the way: to keep rows and columns simple, each digit must stay close together, inside a 2×5 frame, or inside a 3×4 frame with two squares left out (either way round). The grid above fits ten such patches side by side, and its S is exactly 70.

**Smaller grids.** The same argument works for every size.

- 4×4 grid: each number has r + c ≥ 4, a total of at least 16 over 8 rows and columns, so the best is 2.
- 5×5 grid: r + c ≥ 5, a total of at least 25 over 10 rows and columns, so the best is 3.
- 6×6 grid: r + c ≥ 5, a total of at least 30 over 12 rows and columns, so the best is 3.
- 7×7 grid: r + c ≥ 6, a total of at least 42 over 14 rows and columns, so the best is 3. There is no slack at all here: to reach 3, every row and every column must contain exactly three different numbers.

On this page: the number at the end of each row and column tells you how many different numbers it contains. Press "Count rows and columns for each number" to see the two ways of counting give the same total. Press "Check my work" to see which number was the first to go wrong, or "Let the computer continue" to have the rest filled in.`,
    source: {
      exam: 'Tien Giang Province selection exam for the high-school team going to the national olympiad, school year 2024–2025 (held 17 September 2024), Mathematics',
      item: 'Problem 4 (5.0 points)',
      note: 'Checked against the scan of the one-page paper, marked "official paper", published on the page linked above.',
    },
  },
  thumb: () => patchSvg(MIXED),
  mount: (root) => mountDigits(root, START),
};
