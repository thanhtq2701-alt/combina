import { findRects } from '../puzzles/rectangle.js';
import { gridSvg, mountRectPuzzle } from '../ui/rectView.js';

/** Bảng 12×12 cố định cho hình minh hoạ (giả ngẫu nhiên, luôn giống nhau). */
function sampleGrid() {
  let seed = 12;
  const rand = () => (seed = (seed * 48271) % 2147483647) % 3;
  return Array.from({ length: 12 }, () => Array.from({ length: 12 }, rand));
}

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-thanh-hoa-2025-c10',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Tô màu',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Bảng 12×12 tô ba màu',
  blurb: 'Luôn có bốn ô cùng màu ở bốn góc một hình chữ nhật.',
  source: {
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

Trên trang: lập luận này còn ép được cả bảng 11×11 (một màu có ít nhất 41 ô, cho ít nhất 57 cặp, trong khi chỉ có 55 cặp hàng), nhưng không đủ cho 10×10. Máy tìm được cách tô tránh hình chữ nhật cùng màu cho các bảng nhỏ.`,
  thumb: () => {
    const g = sampleGrid();
    return gridSvg(g, { rect: findRects(g, 1)[0] });
  },
  mount: (root) => mountRectPuzzle(root, { size: 12 }),
};
