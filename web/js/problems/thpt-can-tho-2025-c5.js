import { mountStrips, stripsSvg } from '../ui/stripView.js';

/** Số ô lúc mở trang: đủ ngắn để tự tìm hết các hàng. */
export const START = { n: 5 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'thpt-can-tho-2025-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Đếm',
  grade: 'THPT · Chọn đội tuyển HSG quốc gia',
  title: 'Tô 21 ô đen trắng',
  blurb: 'Không có 2 ô đen liền nhau, không quá 2 ô trắng liền nhau. Có bao nhiêu cách tô?',
  source: {
    place: 'Cần Thơ',
    exam: 'Kỳ thi chọn đội tuyển học sinh giỏi THPT dự thi cấp quốc gia, Sở GD&ĐT TP Cần Thơ, năm học 2025–2026 (khoá ngày 22/8/2025), môn Toán',
    item: 'Câu 5 (3,0 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2025/08/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2025-2026-so-gddt-can-tho.html',
    note: 'Đã đối chiếu với ảnh scan đề có dòng "Đề chính thức" trong file PDF của trang.',
  },
  statement: `
Có 21 ô vuông xếp thành một hàng. Mỗi ô được tô đen hoặc trắng, sao cho:

- không có 2 ô đen nào liền nhau;
- không có quá 2 ô trắng liền nhau.

Hỏi có bao nhiêu cách tô?

Ở phần chơi thử, hãy bắt đầu với hàng 5 ô: tìm cho đủ mọi cách tô, và tự quyết định khi nào là đủ.`,
  solution: `
**Đáp số: 616 cách.**

**Ý chính: chỉ cần đếm các hàng kết thúc bằng ô đen.** Gọi f(n) là số cách tô đúng luật một hàng n ô mà ô cuối là ô đen.

**Ba giá trị đầu.** f(1) = 1 (đen). f(2) = 1 (trắng đen). f(3) = 2 (đen trắng đen, và trắng trắng đen).

**Công thức truy hồi.** Xét một hàng n ô kết thúc bằng ô đen, với n ≥ 4. Ngay trước ô đen cuối phải là ô trắng. Trước ô cuối có ít nhất 3 ô, và 3 ô đó không thể cùng trắng, nên đi ngược từ ô cuối ta gặp một ô đen khác sau đúng 1 hoặc 2 ô trắng.

- Gặp sau 1 ô trắng: bỏ hai ô cuối, còn một hàng n − 2 ô kết thúc bằng ô đen.
- Gặp sau 2 ô trắng: bỏ ba ô cuối, còn một hàng n − 3 ô kết thúc bằng ô đen.

Ngược lại, từ mỗi hàng ngắn hơn như vậy, thêm "trắng đen" hoặc "trắng trắng đen" vào cuối thì được đúng một hàng n ô đúng luật. Vì thế, với n ≥ 4:

f(n) = f(n − 2) + f(n − 3).

Tính lần lượt từ f(1) đến f(21):

1, 1, 2, 2, 3, 4, 5, 7, 9, 12, 16, 21, 28, 37, 49, 65, 86, 114, 151, 200, 265.

**Đếm tất cả các hàng 21 ô.** Nhìn vào cuối hàng, có đúng ba trường hợp:

- ô cuối là ô đen: f(21) = 265 cách;
- cuối hàng có đúng 1 ô trắng: bỏ ô đó đi, còn hàng 20 ô kết thúc bằng ô đen, nên có f(20) = 200 cách;
- cuối hàng có đúng 2 ô trắng: bỏ hai ô đó đi, còn hàng 19 ô kết thúc bằng ô đen, nên có f(19) = 151 cách.

Vậy có 265 + 200 + 151 = **616** cách tô.

**Làm sao nghĩ ra?** Thử với hàng ngắn rồi xếp các hàng theo phần cuối. Khi đã biết hàng kết thúc thế nào, ta biết ngay được thêm gì vào sau. Với bài đếm hàng có luật cho các ô gần nhau, "nhìn vào phần cuối" thường là bước đầu tiên nên thử. Dãy số có công thức truy hồi như trên gọi là dãy Padovan.

Trên trang: với hàng 5 ô có 7 cách tô. Bấm "Xếp theo ô cuối" để thấy ba trường hợp: 3 + 2 + 2 = 7. Bấm "Máy đếm tới 21 ô" để xem bảng số từ 1 đến 21 ô.`,
  en: {
    type: 'Counting',
    grade: 'High school · National olympiad team selection',
    title: 'Colour 21 squares black and white',
    blurb: 'No 2 black squares in a row, and no more than 2 white ones. How many colourings are there?',
    statement: `
There are 21 squares in a row. Each square is coloured black or white so that:

- no 2 black squares are next to each other;
- there are never more than 2 white squares in a row.

How many colourings are there?

In the playable version, start with a row of 5 squares: find every colouring, and decide for yourself when the list is complete.`,
    solution: `
**Answer: 616 colourings.**

**Key idea: it is enough to count the rows that end in black.** Let f(n) be the number of allowed colourings of a row of n squares whose last square is black.

**The first three values.** f(1) = 1 (black). f(2) = 1 (white black). f(3) = 2 (black white black, and white white black).

**The recurrence.** Take a row of n squares ending in black, with n ≥ 4. The square just before the last one must be white. There are at least 3 squares before the last one, and those 3 cannot all be white. So, going back from the last square, we meet another black square after exactly 1 or 2 white squares.

- After 1 white square: remove the last two squares, and a row of n − 2 squares ending in black remains.
- After 2 white squares: remove the last three squares, and a row of n − 3 squares ending in black remains.

Conversely, adding "white black" or "white white black" to the end of such a shorter row gives exactly one allowed row of n squares. So, for n ≥ 4:

f(n) = f(n − 2) + f(n − 3).

The values from f(1) to f(21) are:

1, 1, 2, 2, 3, 4, 5, 7, 9, 12, 16, 21, 28, 37, 49, 65, 86, 114, 151, 200, 265.

**Counting all rows of 21 squares.** Looking at the end of the row, there are exactly three cases:

- the last square is black: f(21) = 265 ways;
- the row ends in exactly 1 white square: remove it, and a row of 20 squares ending in black remains, so there are f(20) = 200 ways;
- the row ends in exactly 2 white squares: remove them, and a row of 19 squares ending in black remains, so there are f(19) = 151 ways.

So there are 265 + 200 + 151 = **616** colourings.

**How could one think of this?** Try short rows and sort them by how they end. Once we know how a row ends, we know what may come next. When the rule only concerns squares close to each other, "look at the end" is usually the first thing to try. The sequence with this recurrence is called the Padovan sequence.

On this page: a row of 5 squares has 7 colourings. Press "Sort by the last squares" to see the three cases: 3 + 2 + 2 = 7. Press "Count up to 21 squares" to see the numbers for 1 to 21 squares.`,
    source: {
      exam: 'Can Tho City selection exam for the high-school team going to the national olympiad, school year 2025–2026 (held 22 August 2025), Mathematics',
      item: 'Question 5 (3.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => stripsSvg([[1, 0, 1, 0, 0, 1], [0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 1, 0]]),
  mount: (root) => mountStrips(root, START),
};
