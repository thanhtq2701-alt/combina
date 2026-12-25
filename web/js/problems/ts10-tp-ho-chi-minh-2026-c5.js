import { magicSvg, mountMagic } from '../ui/magicView.js';

/** Tổng lúc mở trang là 15, đúng câu a của đề; các tổng khác để thử câu b và câu c (tests/magic.test.js kiểm). */
export const START = { n: 15, least: 12, most: 27 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-tp-ho-chi-minh-2026-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Điền số',
  grade: 'Vào lớp 10 chuyên',
  title: 'Ma phương 3×3',
  blurb: 'Điền chín số khác nhau để mọi hàng, cột và đường chéo có cùng một tổng. Những tổng nào làm được?',
  source: {
    place: 'TP Hồ Chí Minh',
    exam: 'Kỳ thi tuyển sinh lớp 10 năm 2026 (năm học 2026–2027), Trường Phổ thông Năng khiếu, Đại học Quốc gia TP Hồ Chí Minh, môn Toán (chuyên)',
    item: 'Câu 5 (2 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2026-truong-ptnk-tp-hcm.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức") đăng ở trang trên. Đề do Đại học Quốc gia ra, không phải của Sở GD&ĐT.',
  },
  statement: `
Cho bảng ô vuông 3×3, có 3 hàng, 3 cột và 2 đường chéo. Số nguyên dương n gọi là *số tốt* nếu có thể điền 9 số nguyên dương khác nhau vào bảng, mỗi ô một số, sao cho mỗi hàng, mỗi cột và mỗi đường chéo đều có tổng bằng n.

a) Hãy điền các số từ 1 đến 9 vào bảng sao cho mọi hàng, mọi cột và cả hai đường chéo có tổng bằng nhau.

b) Chứng minh rằng nếu n ≥ 15 và n chia hết cho 3 thì n là số tốt.

c) Chứng minh rằng nếu n là số tốt thì n ≥ 15 và n chia hết cho 3.`,
  solution: `
**Trả lời: n là số tốt đúng khi n ≥ 15 và n chia hết cho 3.**

**a) Một bảng với các số từ 1 đến 9.** Mỗi hàng, cột và đường chéo có tổng 15.

- Hàng 1: 2, 7, 6.
- Hàng 2: 9, 5, 1.
- Hàng 3: 4, 3, 8.

**b) Từ một bảng, ra mọi bảng khác.** Cộng thêm cùng một số k vào cả 9 ô. Các số vẫn khác nhau, còn mỗi hàng, cột và đường chéo có 3 ô nên tổng tăng đúng 3k.

Nếu n ≥ 15 và n chia hết cho 3 thì k = (n − 15)/3 là số nguyên không âm. Cộng k vào mọi ô của bảng ở câu a, ta được một bảng có tổng 15 + 3k = n. Vậy n là số tốt.

**c) Hai điều kiện đó là bắt buộc.** Giả sử có một bảng với tổng n.

**Vì sao n chia hết cho 3?** Xét bốn đường đi qua ô giữa: hàng 2, cột 2 và hai đường chéo. Cộng bốn tổng đó lại được 4n. Trong phép cộng này, ô giữa được tính 4 lần, còn mỗi ô khác được tính đúng 1 lần. Tổng cả bảng là 3n, vì bảng có 3 hàng. Gọi số ở ô giữa là e thì 4n = 3n + 3e. Suy ra n = 3e, nên n chia hết cho 3.

**Vì sao n ≥ 15?** Tổng của 9 số nguyên dương khác nhau ít nhất là 1 + 2 + … + 9 = 45. Mà tổng cả bảng là 3n, nên 3n ≥ 45, tức là n ≥ 15.

**Làm sao nghĩ ra?** Ô giữa đặc biệt vì nó nằm trên bốn đường, nhiều hơn mọi ô khác. Hãy tìm nó trước. Với tổng 15, ô giữa phải là 5, rồi hai ô đối nhau qua ô giữa luôn có tổng 10. Chỉ còn vài cách ghép 1 với 9, 2 với 8, 3 với 7, 4 với 6.

**Thêm một chút.** Hai ô đối nhau qua ô giữa luôn có tổng 2n/3, nên mọi số trong bảng đều nhỏ hơn 2n/3. Vì vậy trên trang chỉ có các số tới mức đó. Với tổng 15 có đúng 8 bảng, và chúng là cùng một bảng được xoay hoặc lật.

Trên trang: điền bảng với tổng 15, rồi bấm "Cộng 1 vào mọi ô" để thấy câu b. Thử các tổng khác, kể cả 12 và 16, để thấy câu c. Bấm "Bốn đường qua ô giữa" nếu cần gợi ý. Bấm "Nhờ máy chấm" thì máy khoanh số sai đầu tiên, còn "Máy chỉ một ô" giúp bạn khi bí.`,
  en: {
    type: 'Number filling',
    grade: 'Grade 10 gifted-school entrance',
    title: 'The 3×3 magic square',
    blurb: 'Fill in nine different numbers so that every row, column and diagonal has the same sum. Which sums are possible?',
    statement: `
A 3×3 grid has 3 rows, 3 columns and 2 diagonals. A positive integer n is called *good* if you can write 9 different positive integers in the grid, one in each square, so that every row, every column and both diagonals have the sum n.

a) Write the numbers from 1 to 9 in the grid so that every row, every column and both diagonals have equal sums.

b) Prove that if n ≥ 15 and n is divisible by 3, then n is good.

c) Prove that if n is good, then n ≥ 15 and n is divisible by 3.`,
    solution: `
**Answer: n is good exactly when n ≥ 15 and n is divisible by 3.**

**a) A square with the numbers from 1 to 9.** Every row, column and diagonal has the sum 15.

- Row 1: 2, 7, 6.
- Row 2: 9, 5, 1.
- Row 3: 4, 3, 8.

**b) One square gives all the others.** Add the same number k to all 9 squares. The numbers are still different, and every row, column and diagonal has 3 squares, so its sum goes up by exactly 3k.

If n ≥ 15 and n is divisible by 3, then k = (n − 15)/3 is a whole number and is not negative. Add k to every square of the grid in part a: the sums become 15 + 3k = n. So n is good.

**c) Both conditions are necessary.** Suppose there is a grid with the sum n.

**Why is n divisible by 3?** Look at the four lines through the middle square: row 2, column 2 and the two diagonals. Their sums add up to 4n. In this total the middle square is counted 4 times and every other square exactly once. The whole grid adds up to 3n, because it has 3 rows. If the middle number is e, then 4n = 3n + 3e. So n = 3e, and n is divisible by 3.

**Why is n ≥ 15?** Nine different positive integers add up to at least 1 + 2 + … + 9 = 45. The whole grid adds up to 3n, so 3n ≥ 45, which means n ≥ 15.

**How could you find this?** The middle square is special: it lies on four lines, more than any other square. So find it first. For the sum 15 it must be 5, and then two squares opposite each other across the middle always add up to 10. Only a few ways are left to place the pairs 1 and 9, 2 and 8, 3 and 7, 4 and 6.

**A little more.** Two squares opposite each other across the middle always add up to 2n/3, so every number in the grid is less than 2n/3. That is why this page offers only numbers up to that limit. For the sum 15 there are exactly 8 grids, and they are all the same grid turned or reflected.

On this page: fill the grid for the sum 15, then press "Add 1 to every square" to see part b. Try other sums, including 12 and 16, to see part c. Press "Four lines through the middle" for a clue. Press "Check my work" and the computer circles the first wrong number, or press "Show me one square" when you are stuck.`,
    source: {
      exam: 'Entrance exam for grade 10, 2026 (school year 2026–2027), High School for the Gifted, Vietnam National University, TP Hồ Chí Minh (Ho Chi Minh City), Mathematics (specialised paper)',
      item: 'Question 5 (2 points)',
      note: 'Checked against the scan of the paper (one page, marked "official paper") shown on the page above. The paper was set by the national university, not by a provincial Department of Education.',
    },
  },
  // Mới điền vài số, chưa có ô giữa.
  thumb: () => magicSvg([0, 9, 0, 3, 0, 0, 8, 0, 6], 0),
  mount: (root) => mountMagic(root, START),
};
