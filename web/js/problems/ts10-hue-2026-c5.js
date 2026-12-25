import { mountNotebooks, stacksView } from '../ui/notebookProblem.js';

/** Các chồng lúc mở trang, ứng với 2, 4, 6 chồng (đều là thế thắng cho người đi trước, tests/problems.test.js kiểm), và hai chồng của ý a. */
export const START = { count: '4', piles: { 2: [6, 3], 4: [6, 5, 4, 3], 6: [6, 5, 4, 3, 2, 1] }, exam: [5, 5], max: 9 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-hue-2026-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Các chồng vở',
  blurb: 'Mỗi lượt bỏ đi vài chồng vở, rồi tách bấy nhiêu chồng khác làm đôi. Ai không đi được nữa thì thua.',
  source: {
    place: 'Huế',
    exam: 'Kỳ thi tuyển sinh lớp 10 chuyên, Sở GD&ĐT thành phố Huế, năm học 2026–2027, môn thi chuyên Toán',
    item: 'Câu 5 (1,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/05/de-tuyen-sinh-lop-10-chuyen-mon-toan-nam-2026-2027-so-gddt-hue.html',
    note: 'Đã đối chiếu với ảnh trang đề có tên Sở và dòng "Đề thi chính thức" đăng ở trang trên.',
  },
  statement: `
Trên bàn có 2n chồng vở (n nguyên dương), chồng nào cũng có ít nhất một quyển. An và Bình thay phiên nhau, An đi trước. Đến lượt mình, người chơi chọn một số nguyên k từ 1 đến n rồi làm lần lượt hai việc:

- Bỏ hẳn k chồng vở khỏi bàn.
- Chọn k chồng trong số còn lại, tách mỗi chồng thành hai chồng mới, chồng nào cũng có ít nhất một quyển.

Ai đến lượt mà không làm được cả hai việc thì thua.

a) Với n = 1 và mỗi chồng có 5 quyển, chứng minh rằng Bình luôn có cách chắc thắng.

b) Chứng minh rằng nếu lúc đầu có ít nhất một chồng có số vở chẵn thì An luôn có cách chắc thắng.`,
  solution: `
**Ý chính: để lại cho đối thủ toàn chồng lẻ.** Mỗi lượt bỏ đi k chồng rồi tách thêm được k chồng, nên trên bàn lúc nào cũng có đúng 2n chồng. Gọi chồng có số vở lẻ là *chồng lẻ*, chồng có số vở chẵn là *chồng chẵn*.

**Khi mọi chồng đều lẻ, đi kiểu gì cũng để lại ít nhất một chồng chẵn.** Người đến lượt phải tách ít nhất một chồng. Chồng đó lẻ, mà một số lẻ chỉ viết được thành tổng của một số chẵn và một số lẻ. Vậy trên bàn có thêm một chồng chẵn.

**Khi có ít nhất một chồng chẵn, luôn có cách để lại toàn chồng lẻ.** Gọi e là số chồng chẵn, với 1 ≤ e ≤ 2n.

- Nếu e chẵn: chọn k = e/2. Bỏ k chồng chẵn, rồi tách k chồng chẵn còn lại.
- Nếu e lẻ: chọn k = (e + 1)/2. Bỏ k − 1 chồng chẵn và một chồng lẻ, rồi tách k chồng chẵn còn lại. Có chồng lẻ để bỏ, vì e lẻ còn 2n chẵn nên e < 2n.

Cả hai trường hợp đều có 1 ≤ k ≤ n. Mỗi chồng chẵn được tách thành 1 quyển và phần còn lại, cả hai phần đều lẻ. Chồng chẵn nào cũng đã bị bỏ hoặc bị tách, nên trên bàn chỉ còn chồng lẻ.

**Ván phải dừng, và người luôn gặp chồng chẵn thì thắng.** Mỗi lượt có ít nhất một chồng bị bỏ đi, nên tổng số vở giảm dần và ván không kéo dài mãi. Người gặp ít nhất một chồng chẵn luôn đi được theo cách trên, và sau đó đối thủ gặp toàn chồng lẻ. Đối thủ đi xong thì lại có chồng chẵn. Cứ thế, người không đi được chỉ có thể là đối thủ.

**a)** Hai chồng 5 quyển đều lẻ, và An đi trước. An đi xong thì có chồng chẵn, nên Bình có cách chắc thắng. Cụ thể, An phải bỏ một chồng và tách chồng kia thành 1 + 4 hoặc 2 + 3.

- Bình bỏ chồng lẻ, rồi tách chồng 4 thành 1 + 3, hoặc chồng 2 thành 1 + 1.
- Nếu còn 1 và 1 thì An không tách được chồng nào nên thua.
- Nếu còn 1 và 3 thì An chỉ có một cách: bỏ chồng 1, tách 3 thành 1 + 2. Bình bỏ chồng 1, tách 2 thành 1 + 1, và An thua.

**b)** An đi trước và gặp ít nhất một chồng chẵn, nên An có cách chắc thắng.

Hai ý ghép lại cho câu trả lời đầy đủ: An thua đúng khi lúc đầu mọi chồng đều có số vở lẻ.

**Làm sao nghĩ ra?** Thử với hai chồng thật nhỏ. Gặp 1 và 1 thì thua ngay. Gặp 1 và 2 thì thắng, vì đưa được đối thủ về 1 và 1. Gặp 1 và 3 thì chỉ có cách để lại 1 và 2, nên thua. Các thế thua 1 và 1, 1 và 3, 3 và 3 đều gồm hai số lẻ.

Trên trang: ván mở sẵn với bốn chồng. Với mỗi chồng, bấm "Bỏ" hoặc "Tách", rồi bấm "Đi nước này". Mở phần "Đổi cài đặt" để chơi với hai chồng 5 quyển của ý a, hoặc tự xếp 2, 4 hay 6 chồng. Ở bảng thắng/thua, bấm "Hiện quy luật" để xếp lại các hàng và cột.`,
  en: {
    type: 'Game',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Piles of notebooks',
    blurb: 'Each turn, remove some piles of notebooks, then split the same number of other piles in two. Whoever cannot move loses.',
    statement: `
There are 2n piles of notebooks on a table (n is a positive integer), and every pile has at least one notebook. Two players take turns. On each turn the player chooses an integer k from 1 to n and does two things in order:

- Remove k piles from the table completely.
- Choose k of the remaining piles and split each of them into two new piles, each with at least one notebook.

A player who cannot do both things on their turn loses.

a) For n = 1 and 5 notebooks in each pile, prove that the second player can always force a win.

b) Prove that if at least one pile has an even number of notebooks at the start, the first player can always force a win.`,
    solution: `
**Key idea: leave your opponent with odd piles only.** Each turn removes k piles and then gains k piles by splitting, so there are always exactly 2n piles on the table. Call a pile *odd* or *even* according to its number of notebooks.

**When every pile is odd, any move leaves at least one even pile.** The player to move must split at least one pile. That pile is odd, and an odd number can only be written as an even number plus an odd number. So an even pile appears.

**When at least one pile is even, some move leaves only odd piles.** Let e be the number of even piles, with 1 ≤ e ≤ 2n.

- If e is even: choose k = e/2. Remove k even piles, then split the other k even piles.
- If e is odd: choose k = (e + 1)/2. Remove k − 1 even piles and one odd pile, then split the other k even piles. There is an odd pile to remove, because e is odd and 2n is even, so e < 2n.

In both cases 1 ≤ k ≤ n. Split each of those even piles into 1 notebook and the rest, so both parts are odd. Every even pile has been removed or split, so only odd piles are left.

**The game must stop, and the player who always faces an even pile wins.** Every turn removes at least one pile, so the total number of notebooks keeps going down and the game cannot last forever. A player who faces at least one even pile can always move as above, and the opponent then faces only odd piles. After the opponent's move there is an even pile again. So the one who eventually cannot move can only be the opponent.

**a)** Both piles of 5 are odd, and the first player moves first. After that move there is an even pile, so the second player can force a win. In detail, the first player has to remove one pile and split the other into 1 + 4 or 2 + 3.

- The second player removes the odd pile, then splits the 4 into 1 + 3, or the 2 into 1 + 1.
- If 1 and 1 are left, the first player cannot split anything and loses.
- If 1 and 3 are left, the first player has only one move: remove the 1 and split 3 into 1 + 2. The second player removes the 1 and splits 2 into 1 + 1, and the first player loses.

**b)** The first player starts and faces at least one even pile, so the first player can force a win.

Together the two parts give the full answer: the first player loses exactly when every pile is odd at the start.

**How could you find this?** Try two very small piles. Facing 1 and 1 loses at once. Facing 1 and 2 wins, because you can hand back 1 and 1. Facing 1 and 3, the only move leaves 1 and 2, so it loses. The losing positions 1 and 1, 1 and 3, 3 and 3 are all pairs of odd numbers.

On this page: the game opens with four piles. For each pile, press "Remove" or "Split", then press "Play this move". Open "Change settings" to play part a with two piles of 5, or to set up 2, 4 or 6 piles of your own. In the table of winning and losing positions, press "Show the pattern" to rearrange the rows and columns.`,
    source: {
      exam: 'Hue entrance exam for specialised grade 10 classes, school year 2026–2027, Mathematics (specialised paper)',
      item: 'Question 5 (1.0 point)',
      note: 'Checked against the image of the paper, with the name of the Department of Education and the line "official paper", shown on the page above.',
    },
  },
  thumb: () => stacksView([6, 5, 4, 3]),
  mount: (root) => mountNotebooks(root, START),
};
