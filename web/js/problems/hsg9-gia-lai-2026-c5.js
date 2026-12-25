import { mountNumberSpread, numberGridSvg } from '../ui/numberSpreadView.js';

/** Bảng lúc mở trang: chỉ có đúng một ô một mình lan được khắp bảng (tests/numberSpread.test.js kiểm). */
export const START = [4, 2, 12, 1, 6, 5, 13, 10, 9, 11, 15, 14, 7, 3, 16, 8];

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-gia-lai-2026-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Lan màu',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Màu lan trên bảng 2026×2026',
  blurb: 'Màu lan theo số lớn, số nhỏ. Cần tô trước ít nhất mấy ô để cả bảng đỏ?',
  source: {
    place: 'Gia Lai',
    exam: 'Kỳ thi chọn học sinh giỏi cấp tỉnh THCS, Sở GD&ĐT tỉnh Gia Lai, năm học 2025–2026 (ngày thi 24/3/2026), môn Toán',
    item: 'Câu 5 (2,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/03/de-chon-hoc-sinh-gioi-tinh-toan-thcs-nam-2025-2026-so-gddt-gia-lai.html',
    note: 'Đã đối chiếu với ảnh scan đề có dòng "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Các số 1, 2, 3, …, 2026² được ghi vào các ô của bảng 2026×2026, mỗi ô một số, mỗi số một ô, theo thứ tự tuỳ ý. Lúc đầu ta chọn k ô và tô đỏ chúng. Sau đó, một ô chưa đỏ được tô đỏ nếu:

- trong hàng của nó đã có một ô đỏ ghi số nhỏ hơn;
- hoặc trong cột của nó đã có một ô đỏ ghi số lớn hơn.

Tìm số k nhỏ nhất sao cho: dù các số được ghi thế nào, ta cũng chọn được k ô để cuối cùng cả bảng đỏ.

Tờ đề viết "tô màu tùy ý k ô"; ở đây ta hiểu là được tự chọn k ô đó. Ở phần chơi thử, bảng nhỏ hơn, và mỗi bước tô luôn mọi ô có thể tô.`,
  solution: `
**Đáp số: k = 1.** Bảng có hơn bốn triệu ô, vậy mà chỉ cần tô trước một ô, nếu chọn đúng.

**Chọn ô nào?** Lấy số lớn nhất của mỗi cột, được 2026 số. Gọi m là số nhỏ nhất trong các số đó, rồi tô trước ô ghi m.

**Vì sao cả bảng đỏ?**

- **Bước 1.** m lớn nhất cột của nó, nên mọi ô trong cột đó đều được tô đỏ.
- **Bước 2.** Xét một cột khác, và gọi M là số lớn nhất của cột ấy. Theo cách chọn m thì M > m. Trong hàng của M có một ô thuộc cột của m; gọi số ở ô đó là b. Ô b đã đỏ, và b ≤ m < M, nên ô M được tô đỏ.
- **Bước 3.** M lớn nhất cột của nó, nên cả cột ấy được tô đỏ.

Cột nào cũng vậy, nên sau nhiều nhất 3 bước là cả bảng đỏ. Tô trước 0 ô thì không có gì để lan, nên **k nhỏ nhất bằng 1**.

**Làm sao nghĩ ra?** Trong một cột, màu đi từ số lớn xuống số nhỏ, nên muốn cả cột đỏ thì chỉ cần số lớn nhất của cột đỏ. Vậy chỉ còn phải lo 2026 số lớn nhất đó. Để sang cột khác, màu đi theo hàng, từ số nhỏ lên số lớn. Vì thế nên bắt đầu ở cột có số lớn nhất bé nhất.

**Có phải lúc nào cũng chỉ có một ô như vậy?** Không. Nếu m còn là số nhỏ nhất trong hàng của nó thì không ô nào làm đỏ được m, nên bắt buộc phải bắt đầu từ m. Ngược lại, nếu trong hàng của m có số a < m, thì a làm đỏ m, rồi m làm đỏ cả bảng. Khi đó bắt đầu từ a cũng được.

**Vì sao phải nói rõ là được chọn ô?** Nếu k ô tô trước là k ô bất kì thì đáp số khác hẳn. Có cách ghi số để ô m nhỏ nhất hàng và lớn nhất cột: ghi 1, 2, …, 2026 vào một cột, với 2026 ở hàng đầu. Khi đó, dù tô trước mọi ô còn lại, ô 2026 vẫn không bao giờ đỏ. Vậy phải tô trước cả 2026² ô.

Trên trang: chọn các ô tô trước rồi bấm "Chạy" để xem màu lan. Bảng "Khó" được dựng để chỉ có đúng một ô một mình lan được khắp bảng; bảng "Ngẫu nhiên" thường có nhiều ô như vậy. Bấm "Hiện số lớn nhất mỗi cột" để thấy ý chính, bấm "Máy vét cạn" để máy thử từng ô một.`,
  en: {
    type: 'Spreading',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Red spreading on a 2026×2026 grid',
    blurb: 'Red spreads by larger and smaller numbers. How few starting squares can turn the whole grid red?',
    statement: `
The numbers 1, 2, 3, …, 2026² are written in the squares of a 2026×2026 grid, one number per square, in any order. At the start we choose k squares and colour them red. After that, a square that is not yet red turns red if:

- its row already has a red square with a smaller number;
- or its column already has a red square with a larger number.

Find the smallest k such that, however the numbers are written, we can choose k squares that end up turning the whole grid red.

The exam paper says to colour "k squares arbitrarily"; here we read this as being free to choose those k squares. The playable grids are smaller, and each step colours every square that can be coloured.`,
    solution: `
**Answer: k = 1.** The grid has more than four million squares, yet a single starting square is enough if it is well chosen.

**Which square?** Take the largest number in each column, which gives 2026 numbers. Let m be the smallest of them, and start from the square containing m.

**Why does the whole grid turn red?**

- **Step 1.** m is the largest number in its column, so every square in that column turns red.
- **Step 2.** Take any other column and let M be its largest number. By the choice of m, M > m. The row of M has one square in the column of m; let b be the number there. That square is already red, and b ≤ m < M, so the square of M turns red.
- **Step 3.** M is the largest number in its column, so that whole column turns red.

This works for every column, so the whole grid is red after at most 3 steps. With no starting square nothing can spread, so **the smallest k is 1**.

**How could one think of this?** Inside a column, red moves from larger numbers down to smaller ones, so a column is done as soon as its largest number is red. That leaves only those 2026 largest numbers to worry about. To reach another column, red moves along a row, from smaller numbers up to larger ones. So it pays to start in the column whose largest number is as small as possible.

**Is there always just one such square?** No. If m is also the smallest number in its row, then no square can turn m red, so we must start from m. Otherwise some number a < m lies in the row of m. Then a turns m red, and m turns the whole grid red, so starting from a works too.

**Why say that we may choose the squares?** If the k starting squares could be any k squares, the answer would be completely different. The numbers can be written so that m is the smallest in its row and the largest in its column: write 1, 2, …, 2026 in one column, with 2026 in the top row. Then even if every other square is coloured at the start, the square of 2026 never turns red. So all 2026² squares would be needed.

On this page: choose the starting squares, then press "Run" to watch red spread. A "Hard" grid is built to have exactly one square that can turn the whole grid red on its own; a "Random" grid often has many. Press "Show column maxima" to outline the largest number in each column, which is the key idea, or "Check every case" to let the computer try each square on its own.`,
    source: {
      exam: 'Gia Lai provincial gifted-student contest for lower secondary, school year 2025–2026 (held 24 March 2026), Mathematics',
      item: 'Question 5 (2.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => numberGridSvg([7, 2, 9, 5, 4, 8, 6, 1, 3], [0], 1),
  mount: (root) => mountNumberSpread(root, { start: START }),
};
