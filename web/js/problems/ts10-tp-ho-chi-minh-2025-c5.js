import { miss, seaOf } from '../puzzles/submarine.js';
import { mountSubmarine, seaMap } from '../ui/submarineView.js';

/** Bảng lúc mở trang: 2 × 5, mỗi lượt hỏi 3 ô, nhanh nhất là 4 lượt (tests/submarine.test.js kiểm); hai câu của đề là bảng 2 × 9. */
export const START = { m: 5, k: 3, most: { m: 9, k: 4 }, exam: [{ name: 'a', m: 9, k: 4 }, { name: 'b', m: 9, k: 2 }] };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-tp-ho-chi-minh-2025-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Truy tìm tàu ngầm',
  blurb: 'Tàu ngầm trốn trên bảng và mỗi lượt đi một ô. Chỉ được hỏi vài ô mỗi lượt, làm sao chắc chắn bắt được?',
  source: {
    place: 'TP Hồ Chí Minh',
    exam: 'Kỳ thi tuyển sinh lớp 10 năm 2025 (năm học 2025–2026), Trường Phổ thông Năng khiếu, Đại học Quốc gia TP Hồ Chí Minh, môn Toán (chuyên)',
    item: 'Câu 5 (1,5 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2025/05/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2025-truong-ptnk-tp-hcm.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức") đăng ở trang trên. Đề do Đại học Quốc gia ra, không phải của Sở GD&ĐT.',
  },
  statement: `
Cho bảng ô vuông 2×9 và một số nguyên dương k không quá 18. Hai ô có chung một cạnh gọi là *kề nhau*. An và Bình chơi trò tìm tàu ngầm.

Trước khi chơi, An chọn một ô cho tàu và giữ bí mật. Mỗi lượt diễn ra như sau:

- An chuyển tàu sang một ô kề với ô nó đang ở, và không cho Bình biết.
- Bình chọn k ô rồi hỏi An xem tàu có ở một trong các ô đó không. Nếu có thì Bình thắng. Nếu không thì sang lượt tiếp theo.

a) Với k = 4, chứng minh rằng Bình có cách chắc chắn thắng sau không quá 8 lượt.

b) Với k = 2, chứng minh rằng Bình có cách chắc chắn thắng sau không quá 16 lượt.

**Câu hỏi thêm, không có trong đề:** trong mỗi câu, Bình cần ít nhất bao nhiêu lượt để chắc chắn thắng?`,
  solution: `
**Trả lời câu hỏi thêm: với k = 4 cần ít nhất 6 lượt, ít hơn con số 8 của đề. Với k = 2 cần đúng 16 lượt.**

**Ý chính: tô bảng như bàn cờ.** Hai ô kề nhau luôn khác màu, nên cứ mỗi lượt tàu lại đổi màu ô. Nếu biết màu ô của tàu lúc đầu thì ở lượt nào cũng biết tàu đang ở màu nào. Mỗi cột chỉ có một ô đen và một ô trắng, nên khi đã biết màu, chỉ còn phải tìm cột. Sau mỗi lượt, tàu vẫn ở cột cũ hoặc sang cột bên cạnh.

Bình không biết màu lúc đầu, nên thử lần lượt cả hai. Bình đoán một màu lúc đầu, rồi quét bảng từ trái sang phải, lượt nào cũng chỉ hỏi những ô có màu ứng với điều đã đoán. Đánh số các cột từ 1 đến 9.

**a) Với k = 4, mỗi lần quét mất 3 lượt.** Giả sử Bình đoán đúng màu.

- Lượt thứ nhất hỏi các cột 1 đến 4. Nếu trượt, tàu ở cột 5 trở đi. Tàu đi một bước, nên khi tới lượt sau nó ở cột 4 trở đi.
- Lượt thứ hai hỏi các cột 4 đến 7. Nếu trượt, tàu ở cột 8 hoặc 9. Tới lượt sau nó ở cột 7 trở đi.
- Lượt thứ ba hỏi các cột 7 đến 9, thêm một ô tùy ý cho đủ 4. Chắc chắn trúng.

Nếu cả 3 lượt đều trượt thì Bình đã đoán sai, tức là màu lúc đầu là màu kia. Bình quét lại 3 lượt với màu đó và chắc chắn trúng. Tất cả là 6 lượt, không quá 8.

**b) Với k = 2, mỗi lần quét mất 8 lượt.** Ở lượt thứ t của lần quét, Bình hỏi cột t và cột t + 1. Nếu đoán đúng màu thì trước lượt đó tàu ở cột t trở đi. Hỏi trượt thì tàu ở cột t + 2 trở đi, nên tới lượt sau nó ở cột t + 1 trở đi. Tới lượt thứ 8, tàu chỉ có thể ở cột 8 hoặc 9, và Bình hỏi đúng hai cột đó. Quét hai lần, mỗi lần một màu, hết 16 lượt.

**Vì sao không thể chắc chắn nhanh hơn?** Xét riêng từng khả năng về màu lúc đầu. Với mỗi khả năng, đếm số cột mà tàu còn có thể ở.

- Lúc đầu là 9 cột, và Bình phải làm nó về 0. Mỗi ô được hỏi chỉ thuộc về một khả năng, và làm số cột của khả năng đó giảm nhiều nhất 1.
- Nếu hỏi xong mà còn từ 1 đến 8 cột, thì sau khi tàu đi, số cột tăng ít nhất 1. Lí do là mọi cột cũ vẫn có thể (tàu đi dọc), và có thêm ít nhất một cột nằm ngay cạnh chúng.

Với mỗi khả năng, xét khoảng lượt từ lần cuối số cột còn đủ 9 cho tới lượt nó về 0. Nếu khoảng đó dài L lượt thì số cột đã tăng ít nhất L − 1, nên Bình đã phải hỏi ít nhất 9 + (L − 1) = L + 8 ô cho khả năng này.

Hai khả năng có hai khoảng, dài L và M lượt. Gọi T là số lượt nằm trong ít nhất một khoảng, vậy T ≤ L + M. Trong T lượt đó Bình hỏi nhiều nhất k · T ô, nên k · T ≥ (L + 8) + (M + 8) ≥ T + 16. Suy ra (k − 1) · T ≥ 16.

- Với k = 4: T ≥ 16/3, nên cần ít nhất 6 lượt.
- Với k = 2: T ≥ 16, nên cần ít nhất 16 lượt.
- Với k = 1 thì không số T nào thỏa mãn: hỏi mỗi lượt một ô thì không bao giờ chắc chắn bắt được tàu.

**Làm sao nghĩ ra?** Thử trên bảng ngắn và theo dõi những ô tàu còn có thể ở. Hỏi lung tung thì chỗ trốn lại lan ra ngay. Hỏi các ô xen kẽ theo màu thì một nửa số ô được dọn dần từ một phía, và không lan ngược lại được.

Trên trang: ván mở sẵn với bảng 2×5, mỗi lượt hỏi 3 ô. Bấm "Tô bàn cờ" để thấy hai màu, hoặc "Máy chỉ lượt này" khi bí. Hai nút của đề đưa về bảng 2×9. Bấm "Hiện số lượt ít nhất" để xem kết quả máy tính cho mọi bảng từ 3 đến 9 cột.`,
  en: {
    type: 'Game',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Hunt the submarine',
    blurb: 'A submarine hides on a grid and moves one square per turn. You may ask about only a few squares each turn. How can you be sure to catch it?',
    statement: `
There is a 2×9 grid and a positive integer k that is at most 18. Two squares that share a side are called *adjacent*. Two players, a hider and a seeker, play a submarine hunt.

Before the game, the hider secretly chooses a square for the submarine. Each turn goes like this:

- The hider moves the submarine to a square adjacent to the one it is on, without telling the seeker.
- The seeker chooses k squares and asks whether the submarine is on one of them. If it is, the seeker wins. If not, the next turn begins.

a) For k = 4, prove that the seeker can be sure to win within 8 turns.

b) For k = 2, prove that the seeker can be sure to win within 16 turns.

**An extra question, not in the exam:** in each part, what is the fewest number of turns in which the seeker can be sure to win?`,
    solution: `
**Answer to the extra question: for k = 4 the fewest is 6 turns, better than the 8 in the exam. For k = 2 it is exactly 16 turns.**

**Key idea: colour the grid like a chessboard.** Adjacent squares always have different colours, so the submarine changes colour on every turn. If you know the colour it started on, you know its colour on every turn. Each column has just one black and one white square, so once the colour is known, only the column is left to find. On each turn the submarine stays in its column or moves to a neighbouring one.

The seeker does not know the starting colour, so the seeker tries both, one after the other: guess a starting colour, then sweep the grid from left to right, asking on each turn only about squares of the colour that fits the guess. Number the columns from 1 to 9.

**a) For k = 4, one sweep takes 3 turns.** Suppose the guess is right.

- First turn: ask about columns 1 to 4. After a miss, the submarine is in column 5 or beyond. It moves one step, so on the next turn it is in column 4 or beyond.
- Second turn: ask about columns 4 to 7. After a miss, it is in column 8 or 9. On the next turn it is in column 7 or beyond.
- Third turn: ask about columns 7 to 9, plus any one square to make 4. This is sure to hit.

If all 3 turns miss, the guess was wrong, so the submarine started on the other colour. The seeker sweeps again for 3 turns with that colour and is sure to hit. That is 6 turns in total, which is within 8.

**b) For k = 2, one sweep takes 8 turns.** On turn t of the sweep, the seeker asks about columns t and t + 1. If the guess is right, the submarine is in column t or beyond before that question. After a miss it is in column t + 2 or beyond, so on the next turn it is in column t + 1 or beyond. On turn 8 it can only be in column 8 or 9, and those are the two columns asked about. Two sweeps, one for each colour, take 16 turns.

**Why can nothing be guaranteed faster?** Look at the two possible starting colours separately. For each one, count the columns where the submarine may still be.

- The count starts at 9, and the seeker must bring it to 0. Each square asked about belongs to only one of the two possibilities, and lowers its count by at most 1.
- If 1 to 8 columns are left after a question, the count goes up by at least 1 when the submarine moves. Every old column is still possible (the submarine may move up or down), and at least one column right next to them is added.

For each possibility, take the stretch of turns from the last time its count was 9 until the turn when it reaches 0. If that stretch has L turns, the count went up by at least L − 1 in total, so the seeker had to ask about at least 9 + (L − 1) = L + 8 squares for this possibility.

The two possibilities give two stretches, of L and M turns. Let T be the number of turns that lie in at least one of them, so T ≤ L + M. In those T turns the seeker asks about at most k · T squares, so k · T ≥ (L + 8) + (M + 8) ≥ T + 16. Therefore (k − 1) · T ≥ 16.

- For k = 4: T ≥ 16/3, so at least 6 turns are needed.
- For k = 2: T ≥ 16, so at least 16 turns are needed.
- For k = 1 no T works: asking about one square per turn can never guarantee a catch.

**How could you find this?** Try a short grid and keep track of the squares where the submarine may still be. If you ask at random, the hiding places spread right back. If you ask about squares of alternating colours, half of the squares are cleared steadily from one side, and they cannot spread back.

On this page: the game opens on a 2×5 grid with 3 squares per turn. Press "Chessboard colours" to see the two colours, or "Show me this turn" when you are stuck. The two exam buttons set up the 2×9 grid. Press "Show the fewest turns" to see the computer's results for every grid with 3 to 9 columns.`,
    source: {
      exam: 'Entrance exam for grade 10, 2025 (school year 2025–2026), High School for the Gifted, Vietnam National University, TP Hồ Chí Minh (Ho Chi Minh City), Mathematics (specialised paper)',
      item: 'Question 5 (1.5 points)',
      note: 'Checked against the scan of the paper (one page, marked "official paper") shown on the page above. The paper was set by the national university, not by a provincial Department of Education.',
    },
  },
  // Sau một lượt hỏi trượt ở bảng 2 × 5: gần như chỗ nào cũng trốn được trở lại.
  thumb: () => seaMap(5, miss(5, [31, 31], seaOf([{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 0, c: 1 }])), { picked: seaOf([{ r: 1, c: 1 }, { r: 0, c: 3 }]) }),
  mount: (root) => mountSubmarine(root, START),
};
