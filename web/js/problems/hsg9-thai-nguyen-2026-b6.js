import { glue, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { combine, finals, firstNumbers, frac, invariant, orders, plusInverse, text } from '../puzzles/merge.js';
import { mountMerge } from '../ui/mergeView.js';

/** @typedef {import('../puzzles/merge.js').Frac} Frac */

/** Phân số viết tử trên, mẫu dưới; số nguyên viết thường. @param {Frac} x */
const fraction = (x) =>
  x.d === 1n ? h('span', {}, String(x.n)) : h('span', { class: 'frac', role: 'img', 'aria-label': text(x) }, h('span', {}, String(x.n)), h('span', {}, String(x.d)));

/** @type {import('../ui/mergeView.js').MergeRule<Frac>} */
const rule = {
  first: firstNumbers,
  combine,
  text,
  face: fraction,
  prompt: () => glue(tr('Bấm hai số để thay chúng bằng ab/(a + b + 1).')),
  question: () => tr('Thử nhiều thứ tự khác nhau: bạn có làm cho số cuối cùng khác đi được không?'),
  ask: (s) => tr('Từ đây có {k} thứ tự chọn cặp. Máy đã xét hết, và số cuối cùng luôn là {x}.', { k: orders(s.length), x: finals(s).join(', ') }),
  peek: {
    label: () => tr('Hiện 1 + 1/x'),
    small: (x) => text(plusInverse(x)),
    info: (boards) => tr('Số nhỏ bên dưới là 1 + 1/x. Tích của các số nhỏ này bằng {p}.', { p: text(invariant(boards[boards.length - 1])) }),
  },
};

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-thai-nguyen-2026-b6',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Thay hai số tới khi còn một số',
  blurb: 'Xoá a và b, viết ab/(a + b + 1). Thứ tự chọn có làm đổi số cuối cùng không?',
  source: {
    place: 'Thái Nguyên',
    exam: 'Thi chọn học sinh giỏi cấp tỉnh lớp 9, Sở GD&ĐT Thái Nguyên, năm học 2025–2026, môn Toán',
    item: 'Bài 6 (1,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/03/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2025-2026-so-gddt-thai-nguyen.html',
    note: 'Đã đối chiếu với ảnh scan đề có dấu "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Trên bảng có các số 1, 2, 3, …, 2025. Mỗi lần, An chọn hai số a và b bất kì trên bảng, xoá cả hai rồi viết thêm số ab/(a + b + 1). An làm như vậy cho tới khi trên bảng chỉ còn một số.

Số còn lại cuối cùng là số nào?

Ở phần chơi thử, bảng chỉ có vài số đầu tiên. Hãy tìm quy luật rồi áp vào 2025.`,
  solution: `
**Đáp số: 1/2025, dù An chọn theo thứ tự nào.**

**Ý chính: tìm một đại lượng không đổi.** Gọi c = ab/(a + b + 1) là số được viết thêm. Các số trên bảng luôn dương nên ta lấy nghịch đảo được:

1/c = (a + b + 1)/(ab) = 1/b + 1/a + 1/(ab).

Cộng 1 vào hai vế thì vế phải tách được thành tích:

**1 + 1/c = (1 + 1/a)(1 + 1/b).**

Vậy với mỗi số x trên bảng, ta xét số 1 + 1/x. Khi thay a và b bằng c, hai thừa số (1 + 1/a) và (1 + 1/b) được thay bằng đúng tích của chúng. Vì thế **tích P của tất cả các số 1 + 1/x trên bảng không đổi** sau mỗi lần thay.

**Lúc đầu:** 1 + 1/k = (k + 1)/k, nên

P = 2/1 · 3/2 · 4/3 · … · 2026/2025 = 2026,

vì tử của mỗi phân số triệt tiêu với mẫu của phân số đứng sau.

**Lúc cuối:** trên bảng còn một số x, nên P = 1 + 1/x. Từ 1 + 1/x = 2026 suy ra 1/x = 2025, tức là x = 1/2025.

Cách làm này cho thấy nếu bảng lúc đầu có các số từ 1 đến n thì số cuối cùng luôn là 1/n.

**Làm sao nghĩ ra 1 + 1/x?** Phép thay có tích ab ở tử và tổng ở mẫu, nên lấy nghịch đảo sẽ được một tổng gọn hơn: 1/a + 1/b + 1/(ab). Biểu thức này chỉ thiếu 1 là thành tích (1 + 1/a)(1 + 1/b).

Trên trang: bấm "Hiện 1 + 1/x" để thấy tích không đổi sau mỗi bước. Bấm "Máy xét hết" để máy thử mọi thứ tự.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Replace two numbers until one is left',
    blurb: 'Erase a and b, write ab/(a + b + 1). Does the order change the last number?',
    statement: `
The numbers 1, 2, 3, …, 2025 are written on a board. Each time, An picks any two numbers a and b on the board, erases both and writes the number ab/(a + b + 1). An repeats this until only one number is left.

What is the last number?

The playable version uses only the first few numbers. Find the pattern, then apply it to 2025.`,
    solution: `
**Answer: 1/2025, whatever order An chooses.**

**Key idea: find a quantity that never changes.** Let c = ab/(a + b + 1) be the number that is written. The numbers on the board are always positive, so we may take reciprocals:

1/c = (a + b + 1)/(ab) = 1/b + 1/a + 1/(ab).

Add 1 to both sides, and the right-hand side becomes a product:

**1 + 1/c = (1 + 1/a)(1 + 1/b).**

So for each number x on the board, look at 1 + 1/x. When a and b are replaced by c, the two factors (1 + 1/a) and (1 + 1/b) are replaced by exactly their product. Therefore **the product P of all the numbers 1 + 1/x on the board stays the same** at every step.

**At the start:** 1 + 1/k = (k + 1)/k, so

P = 2/1 · 3/2 · 4/3 · … · 2026/2025 = 2026,

because each numerator cancels with the denominator of the next fraction.

**At the end:** one number x is left, so P = 1 + 1/x. From 1 + 1/x = 2026 we get 1/x = 2025, that is, x = 1/2025.

The same argument shows that if the board starts with the numbers 1 to n, the last number is always 1/n.

**How could you think of 1 + 1/x?** The rule has the product ab on top and a sum below, so taking reciprocals gives a simpler sum: 1/a + 1/b + 1/(ab). This is only 1 short of the product (1 + 1/a)(1 + 1/b).

On this page: press "Show 1 + 1/x" to see that the product never changes. Press "Check every case" to let the computer try every order.`,
    source: {
      exam: 'Thai Nguyen provincial gifted-student contest for grade 9, school year 2025–2026, Mathematics',
      item: 'Problem 6 (1.0 point)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  // Thẻ bài là một đường link, nên hình không được chứa nút bấm. 3 và 4 thay bằng 12/8 = 3/2.
  thumb: () =>
    h(
      'div',
      { class: 'num-row' },
      h('span', { class: 'num-tile big' }, '3'),
      h('span', { class: 'num-tile big' }, '4'),
      h('span', { class: 'arrow' }, '→'),
      h('span', { class: 'num-tile big on' }, fraction(frac(3n, 2n))),
    ),
  mount: (root) => mountMerge(root, { rule, N: 5, sizes: [3, 4, 5, 6, 7, 8] }),
};
