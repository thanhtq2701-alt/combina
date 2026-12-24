import { longest } from '../puzzles/squares.js';
import { mountSquares, numbersSvg } from '../ui/squareView.js';

/** Số màu lúc mở trang: ý b của đề (tests/squares.test.js kiểm). */
export const START = { k: 3 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'thpt-lam-dong-2026-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Tô màu',
  grade: 'THPT · Chọn đội tuyển HSG quốc gia',
  title: 'Tô màu các số, tránh hiệu chính phương',
  blurb: 'Hai số cùng màu không được hơn kém nhau 1, 4, 9, 16… Với ba màu, tô được tới số mấy?',
  source: {
    place: 'Lâm Đồng',
    exam: 'Kỳ thi chọn học sinh vào đội tuyển bồi dưỡng dự thi học sinh giỏi quốc gia, Sở GD&ĐT Lâm Đồng, năm học 2026–2027 (thi ngày 15/9/2026), môn Toán',
    item: 'Câu 5 (4,0 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2026/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2026-2027-so-gddt-lam-dong.html',
    note: 'Đã đối chiếu với ảnh scan đề có dòng "Đề chính thức" trong file PDF của trang.',
  },
  statement: `
Minh tô các số 1, 2, 3, …, n bằng đúng k màu (k ≤ n), mỗi số một màu. Tìm số n nhỏ nhất sao cho dù Minh tô thế nào, luôn có hai số cùng màu hơn kém nhau một số chính phương, khi:

a) k = 2;

b) k = 3.

Ở phần chơi thử, hãy tô các số từ 1 trở đi, càng xa càng tốt, mà chưa có hai số nào như vậy.`,
  solution: `
**Đáp số: a) n = 5; b) n = 29.**

Gọi một cách tô là tốt nếu không có hai số cùng màu nào hơn kém nhau một số chính phương. Ta cần tìm n nhỏ nhất mà không còn cách tô tốt nào.

**a) Hai màu.** Hai số liên tiếp hơn kém nhau 1 nên phải khác màu. Vì chỉ có hai màu, các màu buộc phải xen kẽ. Tô 1, 3 một màu và 2, 4 màu kia thì tốt, và bỏ bớt các số cuối vẫn tốt, nên n = 2, 3, 4 chưa đủ. Với n = 5, xen kẽ làm 1 và 5 cùng màu, mà 5 − 1 = 4 là số chính phương. Vậy n nhỏ nhất là 5.

**b) Ba màu: 28 vẫn tô được.** Chia các số từ 1 đến 28 thành ba nhóm:

- đỏ: 1, 4, 6, 9, 12, 14, 19, 24, 27;
- vàng: 2, 5, 7, 10, 15, 17, 20, 22, 25, 28;
- xanh: 3, 8, 11, 13, 16, 18, 21, 23, 26.

Trong mỗi nhóm không có hai số nào hơn kém nhau 1, 4, 9, 16 hay 25. Ba số 1, 2, 3 đã đủ ba màu, nên chỉ giữ các số từ 1 đến n, với n từ 3 đến 28, vẫn được một cách tô tốt dùng đúng ba màu.

**b) Ba màu: 29 thì không thể.** Giả sử có cách tô tốt cho các số từ 1 đến 29.

**Ý chính: 9 + 16 = 25, cả ba đều là số chính phương.** Lấy x là 1, 2, 3 hoặc 4, khi đó x + 25 không vượt quá 29.

- Ba số x, x + 9, x + 25 đôi một hơn kém nhau 9, 16, 25 nên có ba màu khác nhau.
- Ba số x, x + 16, x + 25 đôi một hơn kém nhau 16, 9, 25 nên cũng có ba màu khác nhau.

Vậy x + 9 và x + 16 đều mang màu còn lại, khác màu của x và của x + 25. Chúng cùng màu. Cho x = 1, 2, 3, 4, ta được bốn cặp cùng màu:

10 và 17; 11 và 18; 12 và 19; 13 và 20.

Bây giờ xem các số 10, 11, 13:

- 10 và 11 khác màu, vì hơn kém nhau 1.
- 13 và 17 khác màu, vì hơn kém nhau 4. Mà 17 cùng màu với 10, nên 13 và 10 khác màu.
- 11 và 20 khác màu, vì hơn kém nhau 9. Mà 20 cùng màu với 13, nên 11 và 13 khác màu.

Vậy 10, 11, 13 có đủ ba màu. Số 12 đứng cạnh cả 11 và 13 nên khác màu hai số đó, do đó 12 cùng màu với 10. Nhưng 19 cùng màu với 12, nên 19 cùng màu với 10. Điều này vô lí, vì 19 − 10 = 9 là số chính phương.

Vậy n nhỏ nhất là 29.

**Làm sao nghĩ ra 9 + 16 = 25?** Có ba màu, nên muốn ép được màu của một số thì cần ba số đôi một khác màu. Ba số như vậy hơn kém nhau p, q và p + q, cả ba đều là số chính phương. Bộ nhỏ nhất là 9, 16, 25. Vì vậy phải tới 26 số trở lên thì ràng buộc này mới xuất hiện.

Trên trang: bấm "Máy xem giúp" để máy chỉ ra số tô sai đường đầu tiên. Bấm "Máy tô tiếp" để xem một cách tô tới 28. Máy đã thử hết mọi cách: nếu coi hai cách chỉ khác tên màu là một thì có đúng 7 cách tô tới 28.`,
  en: {
    type: 'Colouring',
    grade: 'High school · National olympiad team selection',
    title: 'Colour the numbers, avoid square differences',
    blurb: 'Two numbers of one colour may not differ by 1, 4, 9, 16… How far can three colours go?',
    statement: `
Minh colours the numbers 1, 2, 3, …, n with exactly k colours (k ≤ n), one colour for each number. Find the smallest n such that, however Minh does it, some two numbers of the same colour differ by a perfect square, when:

a) k = 2;

b) k = 3.

In the playable version, colour the numbers from 1 upwards, as far as you can, without such a pair.`,
    solution: `
**Answer: a) n = 5; b) n = 29.**

Call a colouring good if no two numbers of the same colour differ by a perfect square. We want the smallest n for which no good colouring exists.

**a) Two colours.** Consecutive numbers differ by 1, so they have different colours. With only two colours, the colours must alternate. Giving 1 and 3 one colour and 2 and 4 the other is good, and it stays good when the last numbers are dropped, so n = 2, 3, 4 are not enough. For n = 5, alternating puts 1 and 5 in the same colour, and 5 − 1 = 4 is a perfect square. So the smallest n is 5.

**b) Three colours: 28 is still possible.** Split the numbers 1 to 28 into three groups:

- red: 1, 4, 6, 9, 12, 14, 19, 24, 27;
- yellow: 2, 5, 7, 10, 15, 17, 20, 22, 25, 28;
- blue: 3, 8, 11, 13, 16, 18, 21, 23, 26.

Within each group no two numbers differ by 1, 4, 9, 16 or 25. The numbers 1, 2, 3 already use all three colours, so keeping only the numbers 1 to n, for any n from 3 to 28, still gives a good colouring with exactly three colours.

**b) Three colours: 29 is impossible.** Suppose there is a good colouring of the numbers 1 to 29.

**Key idea: 9 + 16 = 25, and all three are perfect squares.** Let x be 1, 2, 3 or 4, so that x + 25 is at most 29.

- The numbers x, x + 9, x + 25 differ by 9, 16 and 25, so they have three different colours.
- The numbers x, x + 16, x + 25 differ by 16, 9 and 25, so they also have three different colours.

So x + 9 and x + 16 both have the remaining colour, the one that neither x nor x + 25 has. They share a colour. Taking x = 1, 2, 3, 4 gives four pairs of the same colour:

10 and 17; 11 and 18; 12 and 19; 13 and 20.

Now look at 10, 11 and 13:

- 10 and 11 have different colours, because they differ by 1.
- 13 and 17 have different colours, because they differ by 4. Since 17 has the colour of 10, the numbers 13 and 10 have different colours.
- 11 and 20 have different colours, because they differ by 9. Since 20 has the colour of 13, the numbers 11 and 13 have different colours.

So 10, 11 and 13 use all three colours. The number 12 is next to both 11 and 13, so its colour differs from theirs, and it must have the colour of 10. But 19 has the colour of 12, so 19 has the colour of 10. This is impossible, because 19 − 10 = 9 is a perfect square.

So the smallest n is 29.

**How could one think of 9 + 16 = 25?** With three colours, forcing the colour of a number takes three numbers that all have different colours. Such numbers differ by p, q and p + q, all perfect squares. The smallest choice is 9, 16, 25. That is why this constraint only appears once there are at least 26 numbers.

On this page: press "Check my colouring" to have the computer point out the first number that went wrong. Press "Let the computer continue" to see a colouring up to 28. The computer has tried every way: if two colourings that differ only in the names of the colours count as one, there are exactly 7 colourings up to 28.`,
    source: {
      exam: 'Lâm Đồng selection exam for the provincial team preparing for the national olympiad, school year 2026–2027 (held 15 September 2026), Mathematics',
      item: 'Question 5 (4.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => numbersSvg(longest([], 3).slice(0, 18)),
  mount: (root) => mountSquares(root, START),
};
