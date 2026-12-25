import { mapSvg, mountTerrain } from '../ui/terrainView.js';

/** Câu đố lúc mở trang: bốn góc 1, 3, 3, 5 trên bảng 4×4 (tests/terrain.test.js kiểm là đạt được mức tốt nhất). */
export const START = /** @type {const} */ ({ size: 4, level: 'medium' });

/** Hình trên thẻ bài: một mảnh bảng đúng luật, 8 cột. */
export const PIECE = { cols: 8, g: [1, 2, 2, 3, 4, 4, 3, 2, 1, 2, 3, 4, 5, 5, 4, 3, 2, 3, 4, 5, 5, 4, 3, 2, 2, 3, 3, 4, 4, 3, 2, 1, 1, 2, 2, 3, 3, 2, 1, 1] };

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-bac-ninh-2026-c5-2',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Điền số',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Số lặp lại trên bảng 20×20',
  blurb: 'Hai ô kề nhau hơn kém không quá 1. Làm sao để không số nào lặp lại quá nhiều?',
  source: {
    place: 'Bắc Ninh',
    exam: 'Kỳ thi chọn học sinh giỏi cấp tỉnh, Sở GD&ĐT tỉnh Bắc Ninh, năm học 2025–2026, môn Toán lớp 9',
    item: 'Phần II, Câu 5, ý 2 (0,5 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/01/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2025-2026-so-gddt-bac-ninh.html',
    note: 'Đã đối chiếu với ảnh scan đề có dòng "Đề thi chính thức" (mã đề 194) trong file PDF của trang. Tờ đề chỉ ghi Câu 5 được 1,0 điểm; điểm riêng của ý 2 lấy theo hướng dẫn chấm trong cùng file.',
  },
  statement: `
Mỗi ô của bảng 20×20 được ghi một số nguyên tuỳ ý, chỉ cần hai số ở hai ô chung cạnh luôn hơn kém nhau không quá 1 (bằng nhau cũng được).

Chứng minh rằng dù ghi thế nào, cũng có một số xuất hiện ít nhất 11 lần.

**Câu hỏi thêm, không có trong đề:** 11 đã là con số tốt nhất chưa, hay luôn có số xuất hiện nhiều lần hơn thế?

Ở phần chơi thử, bảng nhỏ hơn và có thể cho sẵn bốn góc. Hãy điền kín bảng sao cho số lặp nhiều nhất lặp càng ít lần càng tốt.`,
  solution: `
**Phần đề hỏi: ít nhất 11 lần**

- **Cả bảng có nhiều nhất 39 số khác nhau.** Từ một ô tới một ô khác đi hết nhiều nhất 19 + 19 = 38 bước, mỗi bước sang một ô chung cạnh. Mỗi bước, số thay đổi không quá 1, nên số lớn nhất hơn số nhỏ nhất không quá 38.
- **Đếm ô.** Nếu số nào cũng xuất hiện nhiều nhất 10 lần thì bảng có nhiều nhất 39 · 10 = 390 ô. Nhưng bảng có 400 ô, nên có số xuất hiện ít nhất 11 lần.

**11 đã tốt nhất chưa?** Chưa. Thật ra luôn có một số xuất hiện **ít nhất 20 lần**. Cách trên chỉ đếm xem có bao nhiêu số khác nhau, mà bỏ qua chỗ đứng của chúng.

**Ý chính: không bỏ qua số nào được.** Đi dọc một hàng hay một cột, mỗi bước số thay đổi không quá 1. Vì vậy đi từ số a tới số c thì gặp mọi số nguyên nằm giữa a và c, giống như leo đồi thì phải qua mọi độ cao ở giữa.

**Chọn số nào?** Lấy số lớn nhất của mỗi hàng, được 20 số. Gọi b là số nhỏ nhất trong 20 số đó, và P là một hàng có số lớn nhất bằng b.

- **Nếu hàng nào cũng có b** thì b xuất hiện ít nhất 20 lần.
- **Nếu có hàng Q không có b** thì số lớn nhất của Q phải lớn hơn b, do cách chọn b. Khi đó mọi số của Q đều lớn hơn b, vì nếu có số nhỏ hơn b thì đi dọc hàng Q phải gặp b. Còn ở hàng P, không số nào lớn hơn b. Vậy ở cột nào, đi từ hàng P tới hàng Q cũng gặp b. Cả 20 cột đều có b, nên b lại xuất hiện ít nhất 20 lần.

**20 là tốt nhất.** Ghi toàn số 1 vào hàng đầu, toàn số 2 vào hàng thứ hai, cứ thế cho tới toàn số 20 vào hàng cuối. Bảng này đúng luật, và số nào cũng xuất hiện đúng 20 lần. Vậy không thể thay 20 bằng một số lớn hơn.

**Làm sao nghĩ ra?** Thử bảng nhỏ trước. Máy vét cạn các bảng từ 2×2 tới 5×5: trên bảng n×n, số lặp nhiều nhất luôn lặp ít nhất n lần. Con số n gợi ý rằng có một số nằm ở mọi hàng, hoặc ở mọi cột. Biết cần tìm gì rồi thì chỉ còn việc chọn đúng số đó. Lập luận trên dùng được cho mọi bảng n×n, chỉ cần thay 20 bằng n.

Trên trang: các câu đố "Dễ", "Vừa", "Khó" cho sẵn bốn góc, còn "Tự do" là bảng trống như trong đề. Câu "Khó" cỡ 5×5 có 18.231.464 cách điền đúng luật, mà chỉ một cách đạt mức tốt nhất. Bấm "Máy xem giúp" để biết số nào điền sai đường đầu tiên, bấm "Máy điền tiếp" để máy điền nốt. Khi bảng đã kín và đúng luật, bấm "Số nào phải lặp?" để thấy số b; bấm "Xem bảng 20×20" để thấy số b trên một bảng to như trong đề. Trên bảng n×n, trang chỉ dùng các số từ 1 đến 2n − 1 mà không thiếu trường hợp nào: số lớn nhất hơn số nhỏ nhất không quá 2n − 2, nên cộng thêm cùng một số vào mọi ô là đưa được về khoảng đó.`,
  en: {
    type: 'Number filling',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Repeated numbers on a 20×20 grid',
    blurb: 'Neighbouring squares differ by at most 1. Can you keep every number from repeating too often?',
    statement: `
An integer is written in each square of a 20×20 grid. Any integers may be used, as long as the numbers in two squares that share a side never differ by more than 1 (they may be equal).

Prove that, however the grid is filled, some number appears at least 11 times.

**An extra question, not in the exam:** is 11 the best possible, or does some number always appear more often than that?

The playable grids are smaller, and the four corners may be given. Fill the whole grid so that the most repeated number appears as few times as possible.`,
    solution: `
**What the exam asks: at least 11 times**

- **The grid has at most 39 different numbers.** Any square can be reached from any other in at most 19 + 19 = 38 steps, each to a square that shares a side. Each step changes the number by at most 1, so the largest number exceeds the smallest by at most 38.
- **Count the squares.** If every number appeared at most 10 times, the grid would have at most 39 · 10 = 390 squares. But it has 400, so some number appears at least 11 times.

**Is 11 the best possible?** No. In fact some number always appears **at least 20 times**. The count above only looks at how many different numbers there are, and ignores where they stand.

**Key idea: no number can be skipped.** Walking along a row or a column, the number changes by at most 1 at each step. So on the way from a number a to a number c you meet every integer between them, just as climbing a hill takes you through every height on the way.

**Which number?** Take the largest number in each row, which gives 20 numbers. Let b be the smallest of these 20, and let P be a row whose largest number is b.

- **If every row contains b,** then b appears at least 20 times.
- **If some row Q does not contain b,** then the largest number in Q must be greater than b, by the choice of b. So every number in Q is greater than b: if one were smaller, walking along Q would meet b. In row P, no number is greater than b. So in every column, walking from row P to row Q meets b. All 20 columns contain b, and again b appears at least 20 times.

**20 is the best possible.** Fill the first row with 1s, the second row with 2s, and so on, down to 20s in the last row. This grid obeys the rule, and every number in it appears exactly 20 times. So 20 cannot be replaced by anything larger.

**How could one think of this?** Start with small grids. The computer checked every grid from 2×2 to 5×5: on an n×n grid, the most repeated number always appears at least n times. That n suggests that some number sits in every row, or in every column. Once you know what to look for, it only remains to pick the right number. The same argument works for every n×n grid: just replace 20 with n.

On this page: the "Easy", "Medium" and "Hard" puzzles give you the four corners, while "Free" is an empty grid as in the exam. The 5×5 "Hard" puzzle has 18,231,464 legal fillings, and only one of them is best possible. Press "Check my work" to see which number was the first to go wrong, or "Let the computer continue" to have the rest filled in. Once the grid is full and legal, press "Which number must repeat?" to see the number b, or "Show a 20×20 grid" to see b on a grid as large as the one in the exam. On an n×n grid the page only uses the numbers from 1 to 2n − 1, and no case is missed: the largest number exceeds the smallest by at most 2n − 2, so adding the same number to every square brings any grid into that range.`,
    source: {
      exam: 'Bac Ninh provincial gifted-student contest for grade 9, school year 2025–2026, Mathematics',
      item: 'Part II, Question 5, part 2 (0.5 points)',
      note: 'Checked against the scan of the paper marked "official paper" (paper code 194) in the page\'s PDF. The paper itself only gives 1.0 point for the whole of Question 5; the 0.5 for part 2 comes from the marking guide in the same file.',
    },
  },
  thumb: () => mapSvg(PIECE.g, PIECE.cols),
  mount: (root) => mountTerrain(root, START),
};
