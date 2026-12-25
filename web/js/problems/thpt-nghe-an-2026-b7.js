import { legal } from '../puzzles/pieces.js';
import { mountPieces, pieceSvg } from '../ui/pieceView.js';

/** Bàn lúc mở trang: 5 × 5, đủ nhỏ để tự nghĩ ra; 7 × 7 và 8 × 8 là hai bàn của đề (tests/pieces.test.js kiểm). */
export const START = { n: 5, sizes: [3, 5, 7, 8] };

/** @type {import('./index.js').Problem} */
export default {
  id: 'thpt-nghe-an-2026-b7',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'THPT · Chọn đội tuyển HSG quốc gia',
  title: '32 quân cờ và luật chẵn',
  blurb: 'Chỉ được đặt quân vào ô mà cùng hàng, cùng cột có tổng cộng một số chẵn quân. Có khi nào bị kẹt không?',
  source: {
    place: 'Nghệ An',
    exam: 'Kỳ thi chọn đội tuyển dự thi học sinh giỏi quốc gia THPT, Trường Đại học Vinh (Nghệ An), năm học 2026–2027 (ngày thi thứ hai), môn Toán',
    item: 'Bài 7 (7,0 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2026/09/de-chon-dt-thi-hsg-qg-toan-thpt-nam-2026-2027-truong-chuyen-dh-vinh-nghe-an.html',
    note: 'Đã đối chiếu với ảnh trang đề ngày thi thứ hai (có dòng "Đề chính thức") trong file PDF của trang trên. Đề do Trường Đại học Vinh ra, không phải của Sở GD&ĐT.',
  },
  statement: `
An có 32 quân cờ và một bàn cờ n×n, lúc đầu chưa có quân nào. Một ô gọi là *hợp lệ* nếu nó còn trống, và tổng số quân đang có ở các ô khác cùng hàng hoặc cùng cột với nó là số chẵn. Mỗi bước, An đặt một quân vào một ô hợp lệ.

a) Bàn 8×8 được tô trắng đen như bàn cờ vua. Chứng minh rằng An có thể đặt 32 quân vào đúng 32 ô trắng.

b) Vẫn với bàn 8×8, chứng minh rằng dù mỗi bước An chọn ô hợp lệ nào, An cũng luôn đặt được hết 32 quân.

c) Với bàn 7×7, nếu mỗi bước An chọn một ô hợp lệ tùy ý thì có chắc luôn đặt được hết 32 quân không?`,
  solution: `
**Trả lời câu c: không. Ở bàn 7×7, An có thể bị kẹt khi mới đặt 25 quân.**

Gọi một hàng (hay cột) là *lẻ* nếu đang có một số lẻ quân, và là *chẵn* nếu có một số chẵn quân.

**Ý chính: số hàng lẻ luôn bằng số cột lẻ.** Ô được đặt quân là ô hợp lệ, nên hàng và cột của nó cùng chẵn hoặc cùng lẻ. Đặt quân xong, cả hai cùng đổi: từ chẵn thành lẻ, hoặc từ lẻ thành chẵn. Vậy số hàng lẻ và số cột lẻ cùng tăng 1 hoặc cùng giảm 1. Lúc đầu cả hai bằng 0, nên chúng luôn bằng nhau.

**Khi bị kẹt thì phải có bao nhiêu quân?** Giả sử không còn ô hợp lệ, và đang có đúng a hàng lẻ, a cột lẻ. Ô nằm ở hàng lẻ và cột lẻ có tổng chẵn, nên nếu trống thì nó hợp lệ. Vậy cả a² ô như thế đều đã có quân. Tương tự, (n − a)² ô nằm ở hàng chẵn và cột chẵn cũng đều đã có quân. Do đó số quân ít nhất là a² + (n − a)².

**b) Bàn 8×8.** Ta có a² + (8 − a)² = 2(a − 4)² + 32, nên lúc bị kẹt đã có ít nhất 32 quân. Nói cách khác, khi chưa đặt đủ 32 quân thì luôn còn ô hợp lệ. An luôn đặt được hết.

**Cách lấp kín một khối vuông.** Chọn k hàng và k cột bất kì, chưa có quân nào. Các ô chung của chúng tạo thành một khối k×k. Ta lấp kín khối này trong k vòng. Mỗi vòng đặt k quân theo một đường chéo, sao cho mỗi hàng và mỗi cột nhận thêm đúng một quân. Đường chéo của vòng sau dịch sang phải một cột so với vòng trước, cột cuối thì nối tiếp cột đầu.

Trước vòng thứ t, mỗi hàng và mỗi cột của khối đều có t − 1 quân. Khi đặt một quân trong vòng đó, hàng và cột của nó đều chưa nhận quân nào của vòng, nên tổng là 2(t − 1), một số chẵn. Vậy ô nào cũng hợp lệ lúc được đặt.

**a) Kín 32 ô trắng.** Ô trắng ở các hàng 1, 3, 5, 7 nằm ở các cột 1, 3, 5, 7, tạo thành một khối 4×4. Ô trắng ở các hàng 2, 4, 6, 8 tạo thành một khối 4×4 khác. Hai khối không chung hàng, không chung cột, nên không ảnh hưởng nhau. Lấp kín từng khối theo cách trên là xong.

**c) Bàn 7×7.** Lấy khối 3×3 gồm các ô chung của 3 hàng đầu và 3 cột đầu, và khối 4×4 gồm các ô chung của 4 hàng còn lại và 4 cột còn lại. Lấp kín cả hai, hết 9 + 16 = 25 quân. Mỗi ô còn trống lúc này nằm ở một hàng có 3 quân và một cột có 4 quân, hoặc ngược lại. Tổng là 7, số lẻ, nên không còn ô hợp lệ. An bị kẹt khi còn 7 quân trong tay.

Không thể kẹt sớm hơn: a² + (7 − a)² nhỏ nhất là 25, khi a = 3 hoặc a = 4. Với bàn n×n mà n lẻ, lập luận y như vậy cho mức sớm nhất là (n² + 1)/2 quân.

**Làm sao nghĩ ra?** Mỗi bước chỉ thay đổi tính chẵn lẻ của một hàng và một cột, nên hãy theo dõi đúng điều đó thay vì từng quân cờ. Rồi thử tự làm mình kẹt trên bàn 3×3: chỉ cần 5 quân, và hình lúc kẹt cho thấy ngay hai khối vuông.

Trên trang: bàn 3×3, 5×5 và 7×7 là câu c, hãy làm cho mình kẹt sớm nhất. Bàn 8×8 là câu a, chỉ đặt vào ô trắng. Bấm "Đếm quân từng hàng, từng cột" để thấy số hàng lẻ và số cột lẻ luôn bằng nhau. Bấm "Nhờ máy chấm" thì máy khoanh quân sai đầu tiên, còn "Máy chỉ một ô" giúp bạn khi bí.`,
  en: {
    type: 'Transformation',
    grade: 'High school · National olympiad team selection',
    title: '32 pieces and the even rule',
    blurb: 'A piece may go only on a square whose row and column hold an even number of pieces in total. Can you ever get stuck?',
    statement: `
You have 32 pieces and an empty n×n chessboard. A square is *legal* if it is empty and the total number of pieces on the other squares of its row and its column is even. At each step you put one piece on a legal square.

a) An 8×8 board is coloured like a standard chessboard. Prove that you can put the 32 pieces on exactly the 32 white squares.

b) Still on the 8×8 board, prove that whichever legal square you choose at each step, you can always place all 32 pieces.

c) On a 7×7 board, if you choose any legal square at each step, are you still certain to place all 32 pieces?`,
    solution: `
**Answer to part c: no. On a 7×7 board you can get stuck after only 25 pieces.**

Call a row (or column) *odd* if it holds an odd number of pieces at the moment, and *even* otherwise.

**Key idea: the number of odd rows always equals the number of odd columns.** A piece goes on a legal square, so its row and its column are both even or both odd. After the move both of them switch, from even to odd or from odd to even. So the number of odd rows and the number of odd columns both go up by 1 or both go down by 1. At the start both are 0, so they are always equal.

**How many pieces are there when you are stuck?** Suppose no legal square is left, and exactly a rows and a columns are odd. A square in an odd row and an odd column has an even total, so it would be legal if it were empty. So all a² such squares hold pieces. In the same way, all (n − a)² squares in an even row and an even column hold pieces. So there are at least a² + (n − a)² pieces.

**b) The 8×8 board.** We have a² + (8 − a)² = 2(a − 4)² + 32, so when you are stuck there are already at least 32 pieces. In other words, while fewer than 32 pieces are placed there is always a legal square. You can always place them all.

**How to fill a square block.** Choose any k rows and k columns that hold no pieces. The squares they share form a k×k block. Fill it in k rounds. Each round puts k pieces along a diagonal, so that every row and every column gets exactly one more piece. In the next round the diagonal moves one column to the right, and the last column is followed by the first.

Before round t, every row and every column of the block holds t − 1 pieces. When a piece is placed in that round, its row and its column have not yet received a piece of the round, so the total is 2(t − 1), an even number. So every square is legal at the moment it is used.

**a) Filling the 32 white squares.** The white squares in rows 1, 3, 5, 7 lie in columns 1, 3, 5, 7 and form a 4×4 block. The white squares in rows 2, 4, 6, 8 form another 4×4 block. The two blocks share no row and no column, so they do not affect each other. Fill each of them as above.

**c) The 7×7 board.** Take the 3×3 block shared by the first 3 rows and the first 3 columns, and the 4×4 block shared by the other 4 rows and the other 4 columns. Fill both, using 9 + 16 = 25 pieces. Every empty square now lies in a row with 3 pieces and a column with 4, or the other way round. The total is 7, which is odd, so no legal square is left. You are stuck with 7 pieces still in your hand.

You cannot get stuck sooner: a² + (7 − a)² is smallest when a = 3 or a = 4, and then it is 25. On an n×n board with n odd, the same argument gives (n² + 1)/2 pieces as the earliest point.

**How could you find this?** Each step changes the parity of just one row and one column, so keep track of that instead of the single pieces. Then try to get yourself stuck on a 3×3 board: 5 pieces are enough, and the final picture shows the two square blocks at once.

On this page: the 3×3, 5×5 and 7×7 boards are about part c, so try to get stuck as early as you can. The 8×8 board is part a, where pieces go only on white squares. Press "Count pieces by row and column" to see that the numbers of odd rows and odd columns stay equal. Press "Check my work" and the computer circles the first wrong piece, or press "Show me one square" when you need help.`,
    source: {
      exam: 'Selection exam for the high-school team going to the national olympiad, Vinh University (Nghe An), school year 2026–2027 (second day), Mathematics',
      item: 'Problem 7 (7 points)',
      note: 'Checked against the page for the second day (marked "official paper") in the PDF on the page above. The paper was set by Vinh University, not by a provincial Department of Education.',
    },
  },
  // Vài quân đầu tiên trên bàn 5 × 5, chưa thấy hai khối vuông.
  thumb: () => pieceSvg([7, 11, 23, 4, 15], 5, { moves: legal([7, 11, 23, 4, 15], 5) }),
  mount: (root) => mountPieces(root, START),
};
