import { mountCoprime, plainSvg } from '../ui/coprimeView.js';

/** Cỡ bảng lúc mở trang: bảng trống nên luôn có cách đạt mức tốt nhất (tests/coprime.test.js kiểm). */
export const START = { size: 4 };

/** Hình trên thẻ bài: một bảng 4×4 đúng luật nhưng chưa phải tốt nhất. */
export const PIECE = [1, 4, 1, 3, 5, 3, 7, 1, 1, 8, 1, 2, 7, 3, 5, 1];

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-lang-son-2025-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Điền số',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Hàng xóm nguyên tố cùng nhau',
  blurb: 'Hai ô chạm nhau phải là hai số nguyên tố cùng nhau. Số nào sẽ phải lặp lại nhiều lần?',
  source: {
    place: 'Lạng Sơn',
    exam: 'Kỳ thi chọn học sinh giỏi cấp tỉnh lớp 9, Sở GD&ĐT Lạng Sơn, năm học 2024–2025, môn Toán',
    item: 'Câu 5 (2,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2025/03/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2024-2025-so-gddt-lang-son.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề thi chính thức") đăng ở trang trên.',
  },
  statement: `
Mỗi ô của bảng 8×8 được ghi một số nguyên từ 1 đến 8. Hai ô chạm nhau, tức là chung cạnh hoặc chung đỉnh, luôn ghi hai số nguyên tố cùng nhau.

Chứng minh rằng có một số xuất hiện ít nhất 11 lần.

**Câu hỏi thêm, không có trong đề:** 11 đã là con số tốt nhất chưa, hay luôn có số xuất hiện nhiều lần hơn thế?

Ở phần chơi thử, bảng nhỏ hơn nhưng vẫn dùng các số từ 1 đến 8. Hãy điền kín bảng sao cho số lặp nhiều nhất lặp càng ít lần càng tốt.

Nhắc lại: hai số nguyên tố cùng nhau là hai số không cùng chia hết cho số nào lớn hơn 1. Số 1 nguyên tố cùng nhau với mọi số, kể cả với chính nó; còn 5 và 5 thì không, vì cùng chia hết cho 5.`,
  solution: `
**Ta chứng minh luôn điều mạnh hơn: có một số xuất hiện ít nhất 12 lần.** Có 12 lần thì đương nhiên có 11 lần, nên câu hỏi trong đề cũng xong.

**Ý chính: các số chẵn không được đứng gần nhau.** Hai số chẵn luôn cùng chia hết cho 2, nên không bao giờ ở hai ô chạm nhau.

- **Chia bảng thành 16 khối 2×2.** Hai ô bất kì trong một khối đều chạm nhau, nên mỗi khối có nhiều nhất một số chẵn. Cả bảng có nhiều nhất 16 số chẵn.
- **Đếm số lẻ.** Còn lại ít nhất 64 − 16 = 48 ô ghi số lẻ. Từ 1 đến 8 chỉ có bốn số lẻ là 1, 3, 5, 7.
- **Kết luận.** Nếu cả bốn số lẻ đều xuất hiện nhiều nhất 11 lần thì chỉ có nhiều nhất 4 · 11 = 44 ô ghi số lẻ, không đủ 48. Vậy có một số lẻ xuất hiện ít nhất 12 lần.

**12 là tốt nhất.** Viết xen kẽ hai hàng dưới đây, mỗi hàng bốn lần:

- Hàng 1, 3, 5, 7: 25458721
- Hàng 2, 4, 6, 8: 17373531

Bảng này đúng luật. Mỗi số 1, 3, 5, 7 xuất hiện đúng 12 lần, còn các số chẵn xuất hiện ít hơn. Vậy không thể thay 12 bằng một số lớn hơn. Bấm "Xem bảng 8×8" để thấy cả bảng.

**Làm sao nghĩ ra?** Hỏi xem số nào khó xếp nhất. Số chẵn chiếm một nửa các số được dùng, mà lại không chịu đứng cạnh nhau, nên chỉ chiếm được một phần tư số ô. Phần còn lại dồn cho bốn số lẻ. Khối 2×2 là hình lớn nhất mà ô nào cũng chạm nhau, nên chia theo khối 2×2 là vừa khéo.

**Bảng nhỏ hơn.** Lập luận giống hệt, khối ở mép có thể bị thiếu ô.

- Bảng 4×4: nhiều nhất 4 số chẵn, còn ít nhất 12 ô lẻ, nên có số lặp ít nhất 3 lần.
- Bảng 5×5: nhiều nhất 9 số chẵn, còn ít nhất 16 ô lẻ, nên có số lặp ít nhất 4 lần.
- Bảng 6×6: nhiều nhất 9 số chẵn, còn ít nhất 27 ô lẻ, nên có số lặp ít nhất 7 lần.

Máy đã tìm được bảng đạt đúng các mức này.

Trên trang: bấm "Chia khối 2×2" để thấy các khối và các ô chẵn. Bấm "Máy xem giúp" để biết số nào điền sai đường đầu tiên, bấm "Máy điền tiếp" để máy điền nốt. Ở bảng 6×6 có vài thế rất hiếm phải xét quá lâu; khi đó máy nói là chưa chắc chứ không đoán.`,
  en: {
    type: 'Number filling',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Coprime neighbours',
    blurb: 'Squares that touch must hold coprime numbers. Which number is forced to repeat many times?',
    statement: `
Each square of an 8×8 grid holds a whole number from 1 to 8. Whenever two squares touch, along a side or at a corner, their numbers are coprime.

Prove that some number appears at least 11 times.

**An extra question, not in the exam:** is 11 the best possible, or does some number always appear more often than that?

The playable grids are smaller, but still use the numbers from 1 to 8. Fill the whole grid so that the most repeated number appears as few times as possible.

A reminder: two numbers are coprime when no number greater than 1 divides them both. The number 1 is coprime to every number, itself included, but 5 and 5 are not coprime, because 5 divides them both.`,
    solution: `
**We prove something stronger: some number appears at least 12 times.** If it appears 12 times, it certainly appears 11 times, so this also answers the exam question.

**Key idea: even numbers cannot be close together.** Two even numbers are both divisible by 2, so they can never be in squares that touch.

- **Cut the grid into 16 blocks of 2×2.** Any two squares in a block touch, so each block holds at most one even number. The whole grid holds at most 16 even numbers.
- **Count the odd numbers.** That leaves at least 64 − 16 = 48 squares with odd numbers. From 1 to 8 there are only four odd numbers: 1, 3, 5 and 7.
- **Conclusion.** If each of the four odd numbers appeared at most 11 times, they would fill at most 4 · 11 = 44 squares, which is fewer than 48. So some odd number appears at least 12 times.

**12 is the best possible.** Alternate the two rows below, using each of them four times:

- Rows 1, 3, 5, 7: 25458721
- Rows 2, 4, 6, 8: 17373531

This grid obeys the rule. Each of the numbers 1, 3, 5 and 7 appears exactly 12 times, and the even numbers appear less often. So 12 cannot be replaced by anything larger. Press "Show an 8×8 grid" to see the whole grid.

**How could one think of this?** Ask which numbers are the hardest to place. Half of the available numbers are even, yet they refuse to stand next to each other, so they can fill only a quarter of the squares. Everything else is left to four odd numbers. A 2×2 block is the largest shape in which all squares touch one another, so cutting the grid into 2×2 blocks is exactly right.

**Smaller grids.** The argument is the same, except that blocks at the edge may be incomplete.

- 4×4 grid: at most 4 even numbers, so at least 12 odd squares, and some number appears at least 3 times.
- 5×5 grid: at most 9 even numbers, so at least 16 odd squares, and some number appears at least 4 times.
- 6×6 grid: at most 9 even numbers, so at least 27 odd squares, and some number appears at least 7 times.

The computer has found grids that reach exactly these values.

On this page: press "Cut into 2×2 blocks" to see the blocks and the even squares. Press "Check my work" to see which number was the first to go wrong, or "Let the computer continue" to have the rest filled in. On the 6×6 grid, a few very rare positions take too long to settle; the computer then says that it is not sure, rather than guess.`,
    source: {
      exam: 'Lang Son provincial gifted-student contest for grade 9, school year 2024–2025, Mathematics',
      item: 'Question 5 (2.0 points)',
      note: 'Checked against the scan of the one-page paper, marked "official paper", published on the page linked above.',
    },
  },
  thumb: () => plainSvg(PIECE),
  mount: (root) => mountCoprime(root, START),
};
