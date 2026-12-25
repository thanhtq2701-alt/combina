import { gridOf } from '../puzzles/blacks.js';
import { blackSvg, mountBlacks } from '../ui/blackView.js';

/** Cỡ bảng lúc mở trang: lẻ như 2023 của đề, và đủ nhỏ để tự thử (tests/blacks.test.js kiểm). */
export const START = { n: 5, sizes: [3, 4, 5, 6, 7] };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-ha-noi-2024-c4',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Tô màu',
  grade: 'Vào lớp 10 chuyên',
  title: 'Ô đen cần ba ô trắng',
  blurb: 'Ô đen nào cũng phải kề ít nhất ba ô trắng. Tô đen được nhiều nhất bao nhiêu ô?',
  source: {
    place: 'Hà Nội',
    exam: 'Kỳ thi tuyển sinh vào lớp 10 năm 2024 (năm học 2024–2025), Trường THPT chuyên Khoa học Tự nhiên, Đại học Quốc gia Hà Nội, môn Toán (cho tất cả các thí sinh)',
    item: 'Câu IV (1 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2024/06/de-tuyen-sinh-lop-10-mon-toan-chung-nam-2024-truong-chuyen-khtn-ha-noi.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức") đăng ở trang trên. Đề do Trường Đại học Khoa học Tự nhiên ra, không phải của Sở GD&ĐT.',
  },
  statement: `
Cho bảng ô vuông 2023×2023. Hai ô có chung một cạnh gọi là *kề nhau*. Mỗi ô được tô đen hoặc trắng, sao cho ô đen nào cũng kề với ít nhất 3 ô trắng.

Hỏi có thể có nhiều nhất bao nhiêu ô đen?`,
  solution: `
**Trả lời: 2046264 ô, tức là (2023² − 1)/2.**

**Ba nhận xét từ luật.** Một ô ở giữa bảng có 4 ô kề, ô ở cạnh có 3, ô ở góc chỉ có 2. Vì vậy:

- Bốn ô góc phải trắng.
- Một ô đen ở cạnh bảng phải có cả 3 ô kề đều trắng. Vậy trên một cạnh không có hai ô đen liền nhau.
- Ô đen nào cũng kề nhiều nhất một ô đen khác.

**Ý chính: khối 2×2 nào cũng có nhiều nhất 2 ô đen.** Nếu một khối có 3 ô đen thì trong đó có một ô kề với cả hai ô kia. Ô ấy kề hai ô đen, trái với nhận xét thứ ba.

**Không thể nhiều hơn.** Bỏ hàng cuối và cột cuối, còn lại bảng 2022×2022, chia vừa đủ thành 1011 · 1011 = 1022121 khối 2×2. Phần này có nhiều nhất 2 · 1022121 = 2044242 ô đen.

Ở hàng cuối, hai ô góc phải trắng. Còn 2021 ô ở giữa, trong đó không có hai ô đen liền nhau, nên có nhiều nhất 1011 ô đen. Cột cuối cũng vậy. Hai phần này thêm nhiều nhất 2022 ô.

Tất cả có nhiều nhất 2044242 + 2022 = 2046264 ô đen.

**Làm được đúng mức đó.** Tô xen kẽ như bàn cờ, sao cho bốn ô góc màu trắng. Khi đó mọi ô kề với ô đen đều trắng. Ô đen không nằm ở góc nên có ít nhất 3 ô kề, vậy là đúng luật. Trong 2023² ô, số ô trắng nhiều hơn số ô đen đúng 1, nên có (2023² − 1)/2 = 2046264 ô đen.

Cách làm này đúng cho mọi bảng n×n với n lẻ và n ≥ 3: nhiều nhất là (n² − 1)/2 ô đen. Chẳng hạn bảng 5×5 có nhiều nhất 12 ô.

**Làm sao nghĩ ra?** Tô xen kẽ là cách thử tự nhiên đầu tiên, nhưng có hai kiểu. Nếu góc màu đen thì cả bốn góc phạm luật, và phải xoá chúng đi. Nếu góc màu trắng thì vừa đẹp. Sau đó, muốn chứng minh không thể hơn, ta tìm một mảnh nhỏ mà mảnh nào cũng chỉ chứa được một nửa số ô đen: đó là khối 2×2.

Trên trang: tô trên bảng từ 3×3 đến 7×7. Bấm "Chia khối 2×2" để thấy cách chia trong lời giải. Bấm "Nhờ máy chấm" lúc nào cũng được: máy khoanh ô đen đầu tiên làm mất cách đạt mức nhiều nhất. Bấm "Máy chỉ một ô" khi bí. Với bảng cỡ chẵn, máy xét hết mọi cách tô và cho biết nhiều nhất là 6 ô ở bảng 4×4, 16 ô ở bảng 6×6.`,
  en: {
    type: 'Colouring',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Three white neighbours',
    blurb: 'Every black square must touch at least three white ones along its sides. How many squares can be black?',
    statement: `
There is a 2023×2023 grid. Two squares that share a side are called *adjacent*. Each square is coloured black or white so that every black square is adjacent to at least 3 white squares.

What is the greatest possible number of black squares?`,
    solution: `
**Answer: 2046264 squares, which is (2023² − 1)/2.**

**Three things that follow from the rule.** A square inside the grid has 4 adjacent squares, one on the edge has 3, and a corner has only 2. Therefore:

- The four corners must be white.
- A black square on the edge needs all 3 of its adjacent squares to be white. So no two black squares are next to each other along an edge.
- Every black square is adjacent to at most one other black square.

**Key idea: every 2×2 block has at most 2 black squares.** If a block had 3 black squares, one of them would be adjacent to both of the others. That square would be adjacent to two black squares, which the third point rules out.

**No more is possible.** Leave out the last row and the last column. What remains is a 2022×2022 grid, which splits exactly into 1011 · 1011 = 1022121 blocks of size 2×2. This part has at most 2 · 1022121 = 2044242 black squares.

In the last row, the two corners must be white. Among the other 2021 squares no two adjacent ones are black, so at most 1011 of them are black. The same holds for the last column. These two parts add at most 2022 squares.

Altogether there are at most 2044242 + 2022 = 2046264 black squares.

**This number can be reached.** Colour the grid like a chessboard with white corners. Then every square adjacent to a black square is white. A black square is never a corner, so it has at least 3 adjacent squares, and the rule holds. Among the 2023² squares there is exactly one more white square than black, so there are (2023² − 1)/2 = 2046264 black squares.

The same argument works for every n×n grid with n odd and n ≥ 3: the maximum is (n² − 1)/2 black squares. For example, it is 12 on a 5×5 grid.

**How could you find this?** A chessboard pattern is the natural first try, but there are two of them. With black corners, all four corners break the rule and must be erased. With white corners, everything fits. Then, to prove that nothing beats it, look for a small piece that can only ever be half black: the 2×2 block.

On this page: colour grids from 3×3 to 7×7. Press "Cut into 2×2 blocks" to see the cutting used in the solution. Press "Check my work" at any time: the computer circles the first black square that spoils the best result. Press "Show me one square" when you are stuck. For even sizes the computer checked every colouring: the maximum is 6 squares on a 4×4 grid and 16 on a 6×6 grid.`,
    source: {
      exam: 'Entrance exam for grade 10, 2024 (school year 2024–2025), High School for Gifted Students of the University of Science, Vietnam National University, Hà Nội, Mathematics (paper for all candidates)',
      item: 'Question IV (1 point)',
      note: 'Checked against the scan of the paper (one page, marked "official paper") shown on the page above. The paper was set by the University of Science, not by a provincial Department of Education.',
    },
  },
  // Đúng luật nhưng chưa phải cách tô nhiều nhất, và không lộ kiểu tô xen kẽ.
  thumb: () => blackSvg(gridOf([1, 5, 8, 11, 12, 19, 21], 5), 5),
  mount: (root) => mountBlacks(root, START),
};
