import { marbleSvg, mountMarbles } from '../ui/marbleView.js';

/** Mở trang với đúng 8 hộp của đề; 4 và 6 hộp để tập trước (tests/marbles.test.js kiểm). */
export const START = { n: 8, sizes: [4, 6, 8] };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-ha-noi-2022-c2-2',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Tám hộp bi',
  blurb: 'Mỗi lần bỏ 1, 2, 3, 3 viên bi vào bốn hộp. Mấy lần thì tám hộp có số bi là tám số liên tiếp?',
  source: {
    place: 'Hà Nội',
    exam: 'Kỳ thi tuyển sinh vào lớp 10 năm 2022 (năm học 2022–2023), Trường THPT chuyên Khoa học Tự nhiên, Đại học Quốc gia Hà Nội, môn Toán (cho tất cả các thí sinh)',
    item: 'Câu II, ý 2 (cả câu 2 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2022/06/de-tuyen-sinh-vao-lop-10-nam-2022-truong-thpt-chuyen-khtn-ha-noi.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức") đăng ở trang trên. Đề do Trường Đại học Khoa học Tự nhiên ra, không phải của Sở GD&ĐT.',
  },
  statement: `
Có 8 hộp, lúc đầu hộp nào cũng rỗng. Mỗi lần thêm bi, ta chọn 4 hộp bất kì, rồi bỏ 1 viên vào một hộp, 2 viên vào một hộp khác, và 3 viên vào mỗi hộp trong hai hộp còn lại.

Cần thêm bi ít nhất bao nhiêu lần để số bi ở 8 hộp là 8 số tự nhiên liên tiếp?`,
  solution: `
**Trả lời: ít nhất 4 lần.**

**Ý chính: đếm tổng số bi.** Chọn hộp nào thì mỗi lần cũng thêm đúng 1 + 2 + 3 + 3 = 9 viên. Vậy sau t lần, 8 hộp có tất cả 9t viên.

Nếu số bi ở 8 hộp là a, a + 1, …, a + 7 thì tổng là 8a + 28. Vậy 9t = 8a + 28.

Viết lại thành t = 8 · (a − t + 3) + 4. Suy ra t chia 8 dư 4, nên **t phải ít nhất là 4**.

**Bốn lần là đủ.** Với t = 4 thì a = 1, tức là 8 hộp phải có từ 1 đến 8 viên. Gọi hộp số k là hộp cuối cùng có k viên, rồi làm như sau:

- Lần 1: hộp 7 nhận 1 viên, hộp 8 nhận 2 viên, hộp 5 và hộp 6 mỗi hộp nhận 3 viên.
- Lần 2: hộp 4 nhận 1 viên, hộp 5 nhận 2 viên, hộp 7 và hộp 8 mỗi hộp nhận 3 viên.
- Lần 3: hộp 1 nhận 1 viên, hộp 3 nhận 2 viên, hộp 6 và hộp 7 mỗi hộp nhận 3 viên.
- Lần 4: hộp 3 nhận 1 viên, hộp 2 nhận 2 viên, hộp 4 và hộp 8 mỗi hộp nhận 3 viên.

Cộng lại, hộp 1 có 1 viên, hộp 2 có 2 viên, hộp 3 có 2 + 1 viên, hộp 4 có 1 + 3 viên, hộp 5 có 3 + 2 viên, hộp 6 có 3 + 3 viên, hộp 7 có 1 + 3 + 3 viên, hộp 8 có 2 + 3 + 3 viên. Đó là đủ 8 số từ 1 đến 8.

**Làm sao nghĩ ra?** Cả 4 lần có bốn phần 1 viên, bốn phần 2 viên và tám phần 3 viên. Trước hết, tách các số từ 1 đến 8 thành những phần đó:

- 1 và 2 để nguyên, còn 3 = 1 + 2.
- 4 = 1 + 3, 5 = 2 + 3, 6 = 3 + 3.
- 7 = 1 + 3 + 3, 8 = 2 + 3 + 3.

Đếm lại thì vừa đủ. Sau đó chia các phần vào 4 lần sao cho không lần nào có hai phần cùng vào một hộp. Nên xếp hộp 7 và hộp 8 trước, vì mỗi hộp đó phải có mặt trong 3 lần.

**Còn những số lần nào khác?** Đó là 4, 12, 20, …, tức là mọi số chia 8 dư 4. Từ một cách làm đã xong, xếp 8 hộp thành vòng tròn rồi thêm 8 lần nữa: mỗi lần chọn 4 hộp liền nhau, bỏ lần lượt 1, 2, 3, 3 viên, và lần sau thì dịch đi một hộp. Mỗi hộp nhận thêm đúng 9 viên, nên 8 số vẫn liên tiếp.

Trên trang: bấm "Đếm tổng số bi" để so tổng đang có với các tổng có thể ở đích. Bấm "Nhờ máy chấm" bất cứ lúc nào: nếu không còn kịp theo cách nhanh nhất, máy khoanh lần sai đầu tiên. Bấm "Máy chỉ lần này" khi bí. Bài 4 hộp và 6 hộp dễ hơn, hợp để tập trước.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Eight boxes of marbles',
    blurb: 'Each time, put 1, 2, 3 and 3 marbles into four boxes. How many times until the eight boxes hold eight consecutive numbers?',
    statement: `
There are 8 boxes, all empty at first. Each time you add marbles, you choose any 4 boxes. You put 1 marble into one of them, 2 marbles into another, and 3 marbles into each of the other two.

What is the fewest number of times you must add marbles so that the numbers of marbles in the 8 boxes are 8 consecutive natural numbers? (Here 0 counts as a natural number.)`,
    solution: `
**Answer: 4 times.**

**Key idea: count all the marbles.** Whichever boxes you choose, each time adds exactly 1 + 2 + 3 + 3 = 9 marbles. So after t times the 8 boxes hold 9t marbles in total.

If the boxes hold a, a + 1, …, a + 7 marbles, the total is 8a + 28. So 9t = 8a + 28.

Rewrite this as t = 8 · (a − t + 3) + 4. So t leaves remainder 4 on division by 8, and **t must be at least 4**.

**Four times are enough.** For t = 4 we get a = 1, so the 8 boxes must hold 1 to 8 marbles. Call a box "box k" if it holds k marbles at the end, and do this:

- Time 1: box 7 gets 1 marble, box 8 gets 2, boxes 5 and 6 get 3 each.
- Time 2: box 4 gets 1 marble, box 5 gets 2, boxes 7 and 8 get 3 each.
- Time 3: box 1 gets 1 marble, box 3 gets 2, boxes 6 and 7 get 3 each.
- Time 4: box 3 gets 1 marble, box 2 gets 2, boxes 4 and 8 get 3 each.

Altogether, box 1 has 1, box 2 has 2, box 3 has 2 + 1, box 4 has 1 + 3, box 5 has 3 + 2, box 6 has 3 + 3, box 7 has 1 + 3 + 3, and box 8 has 2 + 3 + 3. These are all the numbers from 1 to 8.

**How could you find this?** Four times give you four portions of 1, four portions of 2 and eight portions of 3. First split the numbers from 1 to 8 into such portions:

- 1 and 2 stay as they are, and 3 = 1 + 2.
- 4 = 1 + 3, 5 = 2 + 3, 6 = 3 + 3.
- 7 = 1 + 3 + 3, 8 = 2 + 3 + 3.

This uses up the portions exactly. Then share them out over the 4 times so that no box gets two portions at the same time. Place boxes 7 and 8 first, because each of them must be chosen 3 times.

**Which other numbers of times work?** They are 4, 12, 20, …, that is, every number that leaves remainder 4 on division by 8. Start from a finished solution, put the 8 boxes in a circle and add marbles 8 more times: each time choose 4 boxes in a row, put in 1, 2, 3, 3 marbles in order, and next time shift by one box. Each box gets exactly 9 more marbles, so the 8 numbers are still consecutive.

On this page: press "Count all marbles" to compare your total with the totals that are possible at the goal. Press "Check my work" at any time: if the fastest way is already lost, the computer circles the first mistake in red. Press "Show me this step" when you are stuck. The puzzles with 4 and 6 boxes are easier and good for practice.`,
    source: {
      exam: 'Entrance exam for grade 10, 2022 (school year 2022–2023), High School for Gifted Students of the University of Science, Vietnam National University, Hà Nội, Mathematics (paper for all candidates)',
      item: 'Question II, part 2 (whole question: 2 points)',
      note: 'Checked against the scan of the paper (one page, marked "official paper") shown on the page above. The paper was set by the University of Science, not by a provincial Department of Education.',
    },
  },
  // Sau hai lần thêm bi: hai hộp vẫn còn rỗng.
  thumb: () => marbleSvg([3, 0, 1, 5, 2, 0, 4, 3], { tall: 2, perRow: 4 }),
  mount: (root) => mountMarbles(root, START),
};
