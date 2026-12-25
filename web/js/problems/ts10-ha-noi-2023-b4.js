import { FIGURE_1 } from '../puzzles/hexagons.js';
import { hexSvg, mountHexagons } from '../ui/hexView.js';

/** Đích lúc mở trang: bảy ô trắng, tới được sau ít nhất 4 lần bấm. Hình 2 của đề thì không tới được (tests/hexagons.test.js kiểm). */
export const START = /** @type {const} */ ({ goal: 'white' });

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-ha-noi-2023-b4',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Bảy lục giác đổi màu',
  blurb: 'Bấm một lục giác thì nó và các ô chung cạnh đổi màu. Hình nào tới được, hình nào không bao giờ?',
  source: {
    place: 'Hà Nội',
    exam: 'Đề thi tuyển sinh lớp 10 Trường THPT chuyên Đại học Sư phạm năm 2023 (năm học 2023–2024), Trường Đại học Sư phạm Hà Nội, môn Toán (dùng riêng cho thí sinh thi vào lớp chuyên Toán và chuyên Tin học)',
    item: 'Bài 4 (1,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2023/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2023-truong-thpt-chuyen-dhsp-ha-noi.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức") đăng ở trang trên. Đề do Trường Đại học Sư phạm Hà Nội ra, không phải của Sở GD&ĐT.',
  },
  statement: `
Bảy lục giác đều được xếp thành một bông hoa: một ô ở giữa và sáu ô xung quanh. Mỗi ô có màu trắng hoặc đen.

- **Hình 1:** các ô đen là ô trên, ô dưới bên trái và ô dưới bên phải. Bốn ô còn lại trắng.
- **Hình 2:** các ô đen là ô trên bên trái và ô dưới. Năm ô còn lại trắng.

Mỗi lần, ta chọn một lục giác rồi đổi màu ô đó và tất cả các ô có chung cạnh với nó: trắng thành đen, đen thành trắng.

Bắt đầu từ Hình 1. Chứng minh rằng dù làm bao nhiêu lần, ta cũng không thể nhận được Hình 2.`,
  solution: `
**Ý chính: ghép sáu ô xung quanh thành ba cặp đối diện nhau qua ô giữa.** Gọi A là cặp ô trên và ô dưới, B là cặp ô trên bên phải và ô dưới bên trái, C là cặp ô dưới bên phải và ô trên bên trái. Ta theo dõi số ô đen trong mỗi cặp là chẵn hay lẻ.

**Mỗi lần bấm, ba cặp thay đổi giống nhau.**

- **Bấm một ô xung quanh.** Trong sáu ô xung quanh có đúng ba ô đổi màu: ô được bấm và hai ô sát bên nó. Ba ô liền nhau này nằm ở ba cặp khác nhau, nên mỗi cặp có đúng một ô đổi màu. Vậy số ô đen của cả ba cặp cùng đổi giữa chẵn và lẻ.
- **Bấm ô giữa.** Cả sáu ô xung quanh đổi màu, tức là mỗi cặp đổi cả hai ô. Số ô đen của mỗi cặp tăng 2, giảm 2 hoặc giữ nguyên, nên cả ba cặp đều không đổi chẵn lẻ.

Vì thế, nếu lúc đầu ba cặp cùng chẵn hoặc cùng lẻ thì mãi mãi vẫn như vậy.

**So hai hình.**

- Hình 1: số ô đen ở các cặp A, B, C là 1, 1, 1. Cả ba cùng lẻ.
- Hình 2: số ô đen ở các cặp A, B, C là 1, 0, 1. Cặp B chẵn, hai cặp kia lẻ.

Vậy từ Hình 1 không bao giờ tới được Hình 2.

**Làm sao nghĩ ra?** Khi phải chứng minh "không bao giờ được", hãy tìm một thứ không thay đổi sau mỗi lần làm. Bấm thử một ô xung quanh, ta thấy luôn có ba ô liền nhau trên vòng đổi màu. Hai ô đối diện không bao giờ nằm chung trong ba ô ấy, nên ghép cặp đối diện là việc tự nhiên.

**Thêm một chút.** Điều ngược lại cũng đúng: hình nào có ba cặp cùng chẵn hoặc cùng lẻ thì tới được từ Hình 1. Máy đã thử hết: trong 128 cách tô bảy ô có đúng 32 hình như vậy, và hình nào cũng tới được sau nhiều nhất 4 lần bấm.

Trên trang: làm cho cả bảy ô trắng, rồi cả bảy ô đen. Sau đó chọn "Hình 2 của đề", hoặc "Tự tô" để tự đặt đích. Bấm "Ba cặp đối diện" nếu cần gợi ý. Bấm "Nhờ máy chấm" để máy tìm lần bấm thừa đầu tiên, hoặc cho biết đích ấy không tới được.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Seven hexagons changing colour',
    blurb: 'Pressing a hexagon changes its colour and that of every hexagon sharing a side. Which pictures can never be reached?',
    statement: `
Seven regular hexagons form a flower: one in the middle and six around it. Each hexagon is white or black.

- **Figure 1:** the black hexagons are the top, the lower left and the lower right. The other four are white.
- **Figure 2:** the black hexagons are the upper left and the bottom. The other five are white.

At each step we choose one hexagon and change the colour of it and of every hexagon that shares a side with it: white becomes black, and black becomes white.

Start from Figure 1. Prove that, however many steps we take, we can never get Figure 2.`,
    solution: `
**Key idea: match the six outer hexagons into three pairs, opposite each other across the middle.** Let A be the top and the bottom, B the upper right and the lower left, and C the lower right and the upper left. We watch whether the number of black hexagons in each pair is even or odd.

**Each press treats the three pairs alike.**

- **Press an outer hexagon.** Exactly three of the six outer hexagons change: the one pressed and its two neighbours on the ring. These three in a row belong to three different pairs, so each pair has exactly one hexagon that changes. All three counts switch between even and odd together.
- **Press the middle hexagon.** All six outer hexagons change, so both hexagons of each pair change. Each count goes up by 2, down by 2 or stays the same, so none of the three switches between even and odd.

So if the three counts start all even or all odd, they stay that way forever.

**Compare the two figures.**

- Figure 1: the pairs A, B, C hold 1, 1, 1 black hexagons. All three are odd.
- Figure 2: the pairs A, B, C hold 1, 0, 1 black hexagons. B is even and the other two are odd.

So Figure 2 can never be reached from Figure 1.

**How could you find this?** To prove that something can never happen, look for a thing that no step changes. Try pressing an outer hexagon: three hexagons in a row on the ring always change. Two opposite hexagons are never both among those three, so matching opposite hexagons is a natural thing to try.

**A little more.** The converse is also true: every picture whose three pairs are all even or all odd can be reached from Figure 1. The computer has tried everything: of the 128 ways to colour the seven hexagons, exactly 32 are of this kind, and each can be reached in at most 4 presses.

On this page: turn all seven hexagons white, then all seven black. After that choose "Figure 2 of the exam", or "Paint your own" to set your own goal. Press "Three opposite pairs" for a clue. Press "Check my work" and the computer finds the first wasted press, or tells you that the goal cannot be reached.`,
    source: {
      exam: 'Entrance exam for grade 10, 2023 (school year 2023–2024), High School for Gifted Students of Hà Nội National University of Education, Mathematics (paper for the specialised mathematics and informatics classes)',
      item: 'Problem 4 (1.0 point)',
      note: 'Checked against the scan of the paper (one page, marked "official paper") shown on the page above. The paper was set by the university, not by a provincial Department of Education.',
    },
  },
  thumb: () => hexSvg(FIGURE_1, { scale: 0.6 }),
  mount: (root) => mountHexagons(root, START),
};
