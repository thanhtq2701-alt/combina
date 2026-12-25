import { glue, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { difference, lastNumbers, oddCount } from '../puzzles/difference.js';
import { mountMerge } from '../ui/mergeView.js';

/** Bảng lúc mở trang: các số từ 1 đến 6, tức là n = 3 trong đề (tests/difference.test.js kiểm). */
export const START = 6;

/** @type {import('../ui/mergeView.js').MergeRule<number>} */
const rule = {
  first: (N) => Array.from({ length: N }, (_, i) => i + 1),
  combine: difference,
  text: String,
  face: String,
  prompt: () => glue(tr('Bấm hai số a, b để thay chúng bằng |a − b|.')),
  question: () => tr('Chơi nhiều lần: số cuối cùng có thể là những số nào?'),
  ask: (s) => tr('Máy đã xét hết mọi cách chọn. Từ đây, số cuối cùng có thể là: {list}.', { list: lastNumbers(s).join(', ') }),
  peek: {
    label: () => tr('Đánh dấu số lẻ'),
    small: (x) => (x % 2 ? tr('lẻ') : null),
    info: (boards) => tr('Có bao nhiêu số lẻ trên bảng, sau từng bước: {list}.', { list: boards.map(oddCount).join(', ') }),
  },
  goal: {
    all: lastNumbers,
    why: () => tr('Điểm tối đa: bạn đã gặp mọi số cuối cùng có thể có.'),
  },
};

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-lang-son-2026-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Thay hai số bằng hiệu của chúng',
  blurb: 'Xoá hai số, viết hiệu của chúng. Số cuối cùng có thể là những số nào?',
  source: {
    place: 'Lạng Sơn',
    exam: 'Kỳ thi chọn học sinh giỏi cấp tỉnh lớp 9 THCS, Sở GD&ĐT Lạng Sơn, năm học 2025–2026, môn Toán',
    item: 'Câu 5 (1 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/04/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2025-2026-so-gddt-lang-son.html',
    note: 'Đã đối chiếu với ảnh scan đề có dấu "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Cho n là số tự nhiên lẻ. Trên bảng có các số 1, 2, 3, …, 2n. Mỗi bước, ta chọn hai số a và b bất kì trên bảng, xoá cả hai rồi viết thêm số |a − b|. Cứ làm như vậy cho tới khi trên bảng chỉ còn một số.

Chứng minh rằng số còn lại cuối cùng luôn là số lẻ.

Ở phần chơi thử, bảng lúc đầu có các số từ 1 đến 6, tức là n = 3. Đổi sang bảng khác để xem khi nào kết luận còn đúng.`,
  solution: `
**Ý chính: xem tổng các số trên bảng là chẵn hay lẻ.** Gọi S là tổng các số trên bảng.

**Mỗi bước, S giảm một số chẵn.** Giả sử a ≥ b. Khi xoá a và b rồi viết a − b, tổng S giảm

(a + b) − (a − b) = 2b.

Số 2b là số chẵn, nên S không đổi tính chẵn lẻ: đang lẻ thì vẫn lẻ, đang chẵn thì vẫn chẵn.

**Lúc đầu:** S = 1 + 2 + … + 2n = 2n(2n + 1)/2 = n(2n + 1). Vì n lẻ và 2n + 1 cũng lẻ nên S lẻ.

**Lúc cuối:** mỗi bước bảng bớt đi một số, nên sau 2n − 1 bước chỉ còn một số. Khi đó S chính là số ấy. Vì S vẫn lẻ nên **số cuối cùng là số lẻ**, dù ta chọn theo thứ tự nào.

**Nếu n chẵn thì sao?** Khi đó n(2n + 1) là số chẵn, nên số cuối cùng luôn là số chẵn.

**Làm sao nghĩ ra tính chẵn lẻ?** Số cuối cùng thay đổi theo cách chọn, nên không thể tính ra một đáp số. Đề chỉ hỏi số đó chẵn hay lẻ, vì vậy ta thử xem mỗi bước làm gì với tính chẵn lẻ. Cách nhìn khác: đếm các số lẻ trên bảng. Thay hai số lẻ thì mất đi hai số lẻ; các trường hợp khác thì số các số lẻ giữ nguyên.

Trên trang: bấm "Đánh dấu số lẻ" để thấy số các số lẻ chỉ giữ nguyên hoặc giảm 2. Bấm "Máy xét hết" để máy thử mọi cách chọn. Với bảng từ 1 đến 6, số cuối cùng có thể là 1, 3 hoặc 5; với bảng từ 1 đến 10 thì có thể là 1, 3, 5, 7 hoặc 9.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Replace two numbers by their difference',
    blurb: 'Erase two numbers, write their difference. Which numbers can be the last one?',
    statement: `
Let n be an odd positive integer. The numbers 1, 2, 3, …, 2n are written on a board. At each step we pick any two numbers a and b on the board, erase both and write the number |a − b|. We repeat this until only one number is left.

Prove that the last number is always odd.

The playable version starts with the numbers 1 to 6, that is, n = 3. Try other boards to see when the conclusion still holds.`,
    solution: `
**Key idea: ask whether the sum of the numbers on the board is even or odd.** Let S be that sum.

**Every step lowers S by an even number.** Suppose a ≥ b. When a and b are erased and a − b is written, S goes down by

(a + b) − (a − b) = 2b.

The number 2b is even, so S keeps its parity: if it was odd it stays odd, and if it was even it stays even.

**At the start:** S = 1 + 2 + … + 2n = 2n(2n + 1)/2 = n(2n + 1). Both n and 2n + 1 are odd, so S is odd.

**At the end:** each step leaves one number fewer, so after 2n − 1 steps a single number is left, and S is that number. S is still odd, so **the last number is odd**, whatever order we choose.

**What if n is even?** Then n(2n + 1) is even, so the last number is always even.

**How could one think of parity?** The last number depends on our choices, so there is no single value to compute. The question only asks whether it is even or odd, so we look at what each step does to parity. Another way to see it is to count the odd numbers on the board. Replacing two odd numbers removes two of them; in every other case the count stays the same.

On this page: press "Mark odd numbers" to see that the count of odd numbers either stays the same or drops by 2. Press "Check every case" to let the computer try every choice. From the numbers 1 to 6 the last number can be 1, 3 or 5; from 1 to 10 it can be 1, 3, 5, 7 or 9.`,
    source: {
      exam: 'Lang Son provincial gifted-student contest for grade 9, school year 2025–2026, Mathematics',
      item: 'Question 5 (1 point)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () =>
    h(
      'div',
      { class: 'num-row' },
      h('span', { class: 'num-tile big' }, '6'),
      h('span', { class: 'num-tile big' }, '1'),
      h('span', { class: 'arrow' }, '→'),
      h('span', { class: 'num-tile big on' }, '5'),
    ),
  mount: (root) => mountMerge(root, { rule, N: START, sizes: [3, 4, 5, 6, 7, 8, 9, 10] }),
};
