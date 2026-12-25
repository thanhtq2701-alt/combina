import { ballPuzzle } from '../puzzles/balls.js';
import { ballSvg, mountBalls } from '../ui/ballView.js';

/** Số bi lúc mở trang: tới đích được, nhưng đi bừa thì hay kẹt (tests/balls.test.js kiểm). */
export const START = { m: 2, n: 4 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'thpt-ha-tinh-2022-b4',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'THPT · Chọn đội tuyển HSG quốc gia',
  title: 'Đổi chỗ bi đen, bi trắng',
  blurb: 'Mỗi bước, một bi đen sang phải và một bi trắng sang trái. Khi nào đổi chỗ được hai màu?',
  source: {
    place: 'Hà Tĩnh',
    exam: 'Kỳ thi chọn đội tuyển dự thi học sinh giỏi quốc gia THPT, Sở GD&ĐT Hà Tĩnh, năm học 2022–2023 (ngày thi thứ nhất 22/9/2022), môn Toán',
    item: 'Bài 4 (5 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2022/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-nam-2022-2023-so-gddt-ha-tinh.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề thi chính thức") đăng ở trang trên.',
  },
  statement: `
Cho hai số nguyên dương m và n. Có m + n hộp xếp thành hàng, đánh số từ 1 đến m + n. Lúc đầu, m hộp đầu tiên mỗi hộp có một bi đen, n hộp còn lại mỗi hộp có một bi trắng.

Mỗi bước, ta chọn một bi đen ở hộp i và một bi trắng ở hộp j sao cho i − j là số chẵn, rồi chuyển bi đen sang hộp i + 1 và bi trắng sang hộp j − 1. Mỗi hộp chứa được bao nhiêu bi cũng được.

Cặp (m; n) gọi là *tốt* nếu sau một số bước, n hộp đầu tiên mỗi hộp có một bi trắng và m hộp còn lại mỗi hộp có một bi đen. Nếu không thể như vậy thì cặp (m; n) gọi là *xấu*.

a) Chứng minh rằng (1; 2021) là cặp xấu.

b) Có bao nhiêu cặp tốt với m + n = 2022? Với m + n = 2023?`,
  solution: `
**Trả lời: cặp (m; n) tốt đúng khi m hoặc n là số chẵn. Vì vậy (1; 2021) là cặp xấu, có 1010 cặp tốt với m + n = 2022 và 2022 cặp tốt với m + n = 2023.**

**Khi m và n cùng lẻ thì không được.** Chỉ nhìn các hộp số lẻ. Gọi D là số bi đen trừ số bi trắng ở các hộp đó. Vì i − j chẵn nên i và j cùng lẻ hoặc cùng chẵn.

- Nếu i và j cùng lẻ, một bi đen và một bi trắng cùng rời các hộp lẻ. Cả hai số cùng giảm 1.
- Nếu i và j cùng chẵn, một bi đen và một bi trắng cùng vào các hộp lẻ. Cả hai số cùng tăng 1.

Vậy **D không bao giờ đổi**. Giờ so sánh lúc đầu với đích, khi m và n cùng lẻ:

- Lúc đầu, ở các hộp lẻ có (m + 1)/2 bi đen và (n − 1)/2 bi trắng, nên D = (m − n)/2 + 1.
- Ở đích, ở các hộp lẻ có (m − 1)/2 bi đen và (n + 1)/2 bi trắng, nên D = (m − n)/2 − 1.

Hai giá trị khác nhau, nên không tới đích được. Riêng câu a: lúc đầu D = −1009, còn ở đích D phải bằng −1011.

**Khi n chẵn thì được, và đây là một cách đi.** Chia n bi trắng thành các cặp đứng liền nhau, rồi làm với từng cặp, từ trái sang phải. Với mỗi cặp, lần lượt cho từng bi đen đi hai bước; trong hai bước đó, mỗi bi trắng của cặp đi một bước.

Cách đi này luôn đúng luật. Trước lượt của mỗi bi đen, hai bi trắng của cặp ở hai hộp liền nhau, nên một viên ở hộp chẵn, một viên ở hộp lẻ.

- Bước thứ nhất: chọn viên trắng có số hộp cùng tính chẵn lẻ với bi đen.
- Bước thứ hai: bi đen đã sang hộp bên cạnh nên tính chẵn lẻ đổi, và khớp với viên trắng còn lại.

Sau hai bước, cả hai viên trắng cùng lùi sang trái một hộp nên vẫn liền nhau, sẵn sàng cho bi đen tiếp theo. Xong một cặp thì mỗi viên trắng của cặp đã đi m bước, tức là tới đúng chỗ. Xong cả n/2 cặp thì mỗi bi đen đã đi n bước, cũng tới đúng chỗ.

**Khi m chẵn cũng được.** Đọc dãy hộp từ phải sang trái và đổi tên hai màu, ta về lại trường hợp vừa xét.

**Đếm cho câu b.**

- m + n = 2022: m và n cùng chẵn hoặc cùng lẻ. Cặp tốt là khi m chẵn, tức m = 2, 4, …, 2020: có 1010 cặp.
- m + n = 2023: luôn có đúng một số chẵn, nên cả 2022 cặp đều tốt.

Trên trang: bấm "Đếm bi ở hộp số lẻ" để thấy hiệu D đứng yên trong khi bi di chuyển. Bi không lùi lại được, nên đi vội là kẹt; khi đó máy khoanh đỏ bước sai đầu tiên. Bấm "Máy chỉ bước tiếp" nếu cần giúp. Thử 3 bi đen và 3 bi trắng để gặp một cặp xấu.`,
  en: {
    type: 'Transformation',
    grade: 'High school · National olympiad team selection',
    title: 'Swap the black and white balls',
    blurb: 'Each step moves a black ball right and a white ball left. When can the two colours trade places?',
    statement: `
Let m and n be positive integers. There are m + n boxes in a row, numbered from 1 to m + n. At the start, each of the first m boxes holds one black ball and each of the other n boxes holds one white ball.

At each step we choose a black ball in box i and a white ball in box j such that i − j is even, then move the black ball to box i + 1 and the white ball to box j − 1. A box can hold any number of balls.

The pair (m, n) is called *good* if some sequence of steps ends with one white ball in each of the first n boxes and one black ball in each of the other m boxes. If this is impossible, the pair (m, n) is called *bad*.

a) Prove that (1, 2021) is a bad pair.

b) How many good pairs have m + n = 2022? And m + n = 2023?`,
    solution: `
**Answer: the pair (m, n) is good exactly when m or n is even. So (1, 2021) is bad, there are 1010 good pairs with m + n = 2022, and 2022 good pairs with m + n = 2023.**

**When m and n are both odd, it is impossible.** Look only at the odd-numbered boxes. Let D be the number of black balls minus the number of white balls in them. Since i − j is even, i and j are both odd or both even.

- If i and j are both odd, one black and one white ball leave the odd boxes. Both counts go down by 1.
- If i and j are both even, one black and one white ball enter the odd boxes. Both counts go up by 1.

So **D never changes**. Now compare the start with the goal when m and n are both odd:

- At the start, the odd boxes hold (m + 1)/2 black and (n − 1)/2 white balls, so D = (m − n)/2 + 1.
- At the goal, the odd boxes hold (m − 1)/2 black and (n + 1)/2 white balls, so D = (m − n)/2 − 1.

The two values differ, so the goal cannot be reached. For part a: D = −1009 at the start, but it would have to be −1011 at the goal.

**When n is even, it can be done, and here is a way.** Split the n white balls into neighbouring pairs and handle the pairs one at a time, from left to right. For each pair, let every black ball in turn make two steps; during those two steps, each white ball of the pair makes one step.

These steps always follow the rules. Before each black ball's turn, the two white balls of the pair are in neighbouring boxes, so one is in an even box and the other in an odd box.

- First step: choose the white ball whose box number has the same parity as the black ball's.
- Second step: the black ball is now one box further, so its parity has changed and matches the other white ball.

After the two steps both white balls have moved one box left, so they are still neighbours, ready for the next black ball. When a pair is finished, each of its white balls has made m steps and is in its place. When all n/2 pairs are finished, each black ball has made n steps and is in its place too.

**When m is even, it can also be done.** Read the row of boxes from right to left and swap the names of the colours: this is the case we have just solved.

**Counting for part b.**

- m + n = 2022: m and n are both even or both odd. The good pairs have m even, so m = 2, 4, …, 2020: 1010 pairs.
- m + n = 2023: exactly one of the two is always even, so all 2022 pairs are good.

On this page: press "Count balls in odd boxes" to see that D stays the same while the balls move. Balls never move back, so a hasty step can leave you stuck; the computer then circles the first wrong step in red. Press "Show me the next step" if you need help. Try 3 black and 3 white balls to meet a bad pair.`,
    source: {
      exam: 'Ha Tinh Province selection exam for the high-school team going to the national olympiad, school year 2022–2023 (first day, 22 September 2022), Mathematics',
      item: 'Problem 4 (5 points)',
      note: 'Checked against the scan of the paper (one page, marked "official paper") shown on the page above.',
    },
  },
  thumb: () => ballSvg({ black: [2, 3], white: [2, 3, 5, 6] }, ballPuzzle(2, 4).goal),
  mount: (root) => mountBalls(root, START),
};
