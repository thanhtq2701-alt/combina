import { spreadSvg, mountSpread } from '../ui/spreadView.js';

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-can-tho-2026-c7',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Lan màu',
  grade: 'Lớp 9 · HSG cấp thành phố',
  title: 'Màu đỏ lan trên bảng 3×3',
  blurb: 'Tô đỏ hai ô, màu lan sang ô kề cạnh. Ít nhất mấy bước thì đỏ cả bảng?',
  source: {
    place: 'Cần Thơ',
    exam: 'Kỳ thi chọn học sinh giỏi các môn văn hoá THCS cấp thành phố, Sở GD&ĐT TP Cần Thơ, năm học 2025–2026 (khoá ngày 03/3/2026), môn Toán',
    item: 'Câu 7 (1,0 điểm)',
    checked: 'ban-scan',
    url: 'https://www.mathvn.com/2026/08/e-thi-hoc-sinh-gioi-mon-toan-lop-9-so_0750630681.html',
    note: 'Đã đối chiếu với ảnh scan đề chính thức trong file PDF mà trang dẫn tới.',
  },
  statement: `
Cho bảng 3×3. Lúc đầu, An chọn hai ô tuỳ ý và tô đỏ hai ô đó. Ở mỗi bước tiếp theo, An tô đỏ mọi ô có chung cạnh với ít nhất một ô đã đỏ.

Gọi k là số bước cần để toàn bộ bảng thành đỏ (không tính lần tô hai ô lúc đầu). Tìm giá trị nhỏ nhất của k.`,
  solution: `
**k nhỏ nhất bằng 2.**

**Không thể chỉ 1 bước.** Sau 1 bước, mỗi ô ban đầu làm đỏ chính nó và các ô chung cạnh với nó. Ô góc làm đỏ được 3 ô, ô giữa cạnh được 4 ô, ô trung tâm được 5 ô.

- Nếu không chọn ô trung tâm: nhiều nhất 4 + 4 = 8 < 9 ô đỏ.
- Nếu chọn ô trung tâm: ô này làm đỏ chính nó và bốn ô giữa cạnh, còn lại đúng bốn ô góc. Ô thứ hai chỉ làm đỏ được nhiều nhất 2 ô góc (một ô giữa cạnh kề 2 góc, một ô góc chỉ chứa chính nó), nên còn ô góc chưa đỏ.

**Làm được trong 2 bước.** Chọn ô trung tâm và một ô bất kì. Sau bước 1, ô trung tâm và bốn ô giữa cạnh đã đỏ. Mỗi ô góc có chung cạnh với một ô giữa cạnh, nên sau bước 2 cả bảng đỏ.

Trên trang: chọn ô, bấm "Chạy" để xem màu lan; bấm "Máy vét cạn" để máy thử cả 36 cách chọn hai ô. Thử thêm bảng lớn hơn hoặc nhiều ô ban đầu hơn.`,
  en: {
    type: 'Spreading',
    grade: 'Grade 9 · City gifted-student contest',
    title: 'Red spreading on a 3×3 grid',
    blurb: 'Colour two squares red; red spreads to side neighbours. What is the fewest steps to fill the grid?',
    statement: `
Take a 3×3 grid. At the start, An picks any two squares and colours them red. At each following step, An colours red every square that shares a side with at least one red square.

Let k be the number of steps needed for the whole grid to turn red (not counting the first colouring of two squares). Find the smallest possible value of k.`,
    solution: `
**The smallest k is 2.**

**One step is not enough.** After 1 step, each starting square has coloured itself and its side neighbours. A corner square covers 3 squares, an edge-middle square covers 4, and the centre covers 5.

- Without the centre: at most 4 + 4 = 8 < 9 squares are red.
- With the centre: it covers itself and the four edge-middle squares, leaving exactly the four corners. The second square covers at most 2 corners (an edge-middle square touches 2 corners, a corner square covers only itself), so some corner stays white.

**Two steps are enough.** Pick the centre and any other square. After step 1 the centre and the four edge-middle squares are red. Every corner shares a side with an edge-middle square, so after step 2 the whole grid is red.

On this page: pick squares and press "Run" to watch red spread; press "Check every case" to let the computer try all 36 ways to pick two squares. Try bigger grids or more starting squares too.`,
    source: {
      exam: 'Can Tho City gifted-student contest for lower secondary, school year 2025–2026 (held 3 March 2026), Mathematics',
      item: 'Question 7 (1.0 point)',
      note: "Checked against the scan of the official paper in the PDF linked from the page.",
    },
  },
  thumb: () => spreadSvg(3, [{ r: 1, c: 1 }, { r: 0, c: 0 }], 1),
  mount: (root) => mountSpread(root, { size: 3, seeds: 2 }),
};
