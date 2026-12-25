import { findRects, largestFirst } from '../puzzles/rectangle.js';
import { gridSvg, mountRectPuzzle } from '../ui/rectView.js';

/** Bảng 7×7 cố định cho hình minh hoạ (giả ngẫu nhiên, luôn giống nhau). */
function sampleGrid() {
  let seed = 12;
  const rand = () => (seed = (seed * 48271) % 2147483647) % 3;
  return Array.from({ length: 7 }, () => Array.from({ length: 7 }, rand));
}

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-thanh-hoa-2025-c10',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Tô màu',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Bảng 12×12 tô ba màu',
  blurb: 'Tô sao cho không hình chữ nhật nào có bốn góc cùng màu. Bảng lớn tới đâu thì còn làm được?',
  source: {
    place: 'Thanh Hóa',
    exam: 'Kỳ thi chọn học sinh giỏi cấp tỉnh, Sở GD&ĐT Thanh Hóa, năm học 2025–2026, môn Toán – THCS',
    item: 'Câu 10 (1,5 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2025/12/de-chon-hoc-sinh-gioi-cap-tinh-toan-thcs-nam-2025-2026-so-gddt-thanh-hoa.html',
    note: 'Đã đối chiếu với ảnh scan đề chính thức (có dấu "Đề chính thức") trong file PDF của trang.',
  },
  statement: `
Một bảng 12×12 gồm 144 ô vuông nhỏ. Mỗi ô được tô bằng đúng một trong ba màu đỏ, vàng, xanh, tô thế nào cũng được.

Chứng minh rằng luôn có bốn ô cùng màu nằm ở bốn góc của một hình chữ nhật (hình chữ nhật có cạnh chạy theo hàng và cột của bảng).

Thử tô để tránh hình chữ nhật cùng màu: trên bảng nhỏ thì làm được, nhưng đến 12×12 thì không.`,
  solution: `
**Ý chính: đếm các cặp ô cùng màu nằm cùng một cột.**

Bảng có 144 ô và ba màu, nên có một màu, giả sử là đỏ, tô ít nhất 144 : 3 = 48 ô.

Gọi a₁, a₂, …, a₁₂ là số ô đỏ ở từng cột, thì a₁ + a₂ + … + a₁₂ ≥ 48. Cột thứ j có aⱼ(aⱼ − 1)/2 cặp ô đỏ, và mỗi cặp nằm trên một cặp hàng nào đó.

Tổng số cặp ô đỏ cùng cột nhỏ nhất khi các aⱼ chia đều nhất có thể. Thật vậy, nếu có hai cột với aᵢ ≥ aⱼ + 2, chuyển một ô từ cột i sang cột j làm tổng số cặp giảm đi aᵢ − aⱼ − 1 > 0. Vì vậy tổng số cặp ít nhất là 12 · (4 · 3 : 2) = 72.

Bảng chỉ có 12 · 11 : 2 = 66 cặp hàng. Có 72 > 66 cặp ô đỏ cùng cột, nên theo nguyên lí Dirichlet, có hai cặp nằm trên cùng một cặp hàng. Hai cặp này ở hai cột khác nhau, vì trong một cột mỗi cặp hàng ứng với đúng một cặp ô. Bốn ô đỏ đó là bốn góc của một hình chữ nhật.

Trên trang: lập luận này còn ép được cả bảng 11×11 (một màu có ít nhất 41 ô, cho ít nhất 57 cặp, trong khi chỉ có 55 cặp hàng), nhưng không đủ cho 10×10. Ở bảng 10×10 thì đúng là vẫn tô tránh được: bấm "Máy tô tránh" để xem một cách. Bảng nào lớn hơn cũng chứa một bảng 11×11, nên 10×10 là bảng vuông lớn nhất còn tránh được hình chữ nhật cùng màu.`,
  en: {
    type: 'Colouring',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'A 12×12 grid in three colours',
    blurb: 'Colour the grid so that no rectangle has four corners of one colour. How large a grid can you manage?',
    statement: `
A 12×12 grid has 144 small squares. Each square is coloured with exactly one of three colours, red, yellow or blue, in any way you like.

Prove that there are always four squares of the same colour at the four corners of a rectangle (a rectangle whose sides run along the rows and columns of the grid).

Try to colour the grid so that no such rectangle appears: on small grids you can, but not on 12×12.`,
    solution: `
**Key idea: count pairs of same-colour squares in the same column.**

The grid has 144 squares and three colours, so some colour, say red, covers at least 144 : 3 = 48 squares.

Let a₁, a₂, …, a₁₂ be the numbers of red squares in each column, so a₁ + a₂ + … + a₁₂ ≥ 48. Column j contains aⱼ(aⱼ − 1)/2 pairs of red squares, and each pair sits on some pair of rows.

The total number of red pairs in columns is smallest when the aⱼ are as equal as possible. Indeed, if two columns have aᵢ ≥ aⱼ + 2, moving one square from column i to column j lowers the number of pairs by aᵢ − aⱼ − 1 > 0. So there are at least 12 · (4 · 3 : 2) = 72 pairs.

The grid has only 12 · 11 : 2 = 66 pairs of rows. With 72 > 66 red pairs in columns, by the pigeonhole principle two pairs lie on the same pair of rows. They are in different columns, because within one column each pair of rows gives exactly one pair of squares. Those four red squares are the corners of a rectangle.

On this page: the same argument also forces an 11×11 grid (some colour has at least 41 squares, giving at least 57 pairs, while there are only 55 pairs of rows), but it is not enough for 10×10. On a 10×10 grid such a rectangle really can be avoided: press "Let the computer colour it" to see one way. Every larger grid contains an 11×11 grid, so 10×10 is the largest square grid that can avoid a one-colour rectangle.`,
    source: {
      exam: 'Thanh Hoa provincial gifted-student contest for lower secondary, school year 2025–2026, Mathematics',
      item: 'Question 10 (1.5 points)',
      note: 'Checked against the scan of the official paper (marked "official paper") in the page\'s PDF.',
    },
  },
  thumb: () => {
    const g = sampleGrid();
    return gridSvg(g, largestFirst(findRects(g))[0]);
  },
  mount: (root) => mountRectPuzzle(root, { size: 6 }),
};
