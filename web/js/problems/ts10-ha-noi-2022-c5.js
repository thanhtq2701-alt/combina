import { mountDivisor, twoNumbers } from '../ui/divisorProblem.js';

/** Cặp số lúc mở trang (thế thắng cho người đi trước, tests/problems.test.js kiểm), và hai cặp số của đề. */
export const START = { pair: [12, 7], exam: [[2022, 2023], [2022, 1981]], max: 3000, table: 16 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-ha-noi-2022-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Bớt đi một ước',
  blurb: 'Mỗi lượt trừ một trong hai số đi một ước của chính nó. Ai không đi được nữa thì thua.',
  source: {
    place: 'Hà Nội',
    exam: 'Kỳ thi tuyển sinh lớp 10 THPT, Sở GD&ĐT Hà Nội, năm học 2022–2023, môn Toán (chuyên Tin)',
    item: 'Bài V (1,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2022/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-tin-nam-2022-2023-so-gddt-ha-noi.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề chính thức", ngày thi 20/6/2022) đăng ở trang trên.',
  },
  statement: `
Trên bảng có hai số tự nhiên m và n. An và Bình thay phiên nhau, An đi trước. Mỗi lượt, người chơi chọn một trong hai số, rồi thay nó bằng hiệu của nó với một ước bất kì của nó. Chẳng hạn, 12 có thể thành 11, 10, 9, 8, 6 hoặc 0. Hiệu không được âm, nên số 0 thì không bớt được nữa. Ai đến lượt mà không đi được thì thua.

1) Với m = 2022 và n = 2023, An phải chơi thế nào để thắng?

2) Với m = 2022 và n = 1981, An phải chơi thế nào để thắng?

**Câu hỏi thêm, không có trong đề:** với những cặp số nào thì người đi trước thua?`,
  solution: `
**Trả lời: ở cả hai ý, An trừ 2022 đi 1. Hai số trên bảng khi đó cùng lẻ, và An luôn đưa được Bình về lại thế như vậy.**

**Vì sao hai số cùng lẻ thì người đến lượt thua?** Giả sử đến lượt Bình và hai số trên bảng cùng lẻ.

- Ước của một số lẻ luôn là số lẻ. Bình trừ một số lẻ đi một số lẻ nên được một số chẵn, có thể là 0. Số kia vẫn lẻ.
- Nếu số chẵn đó khác 0, An trừ nó đi 1. Hai số lại cùng lẻ.
- Nếu số chẵn đó là 0, An trừ số lẻ còn lại đi chính nó. Cả hai số cùng bằng 0, Bình không đi được và thua.

Như vậy sau mỗi nước của Bình, An luôn có nước đi. Tổng hai số giảm sau mỗi lượt nên ván phải dừng, và người không đi được chỉ có thể là Bình.

**Áp dụng.** Ý 1: An đi để lại 2021 và 2023. Ý 2: An đi để lại 2021 và 1981. Cả hai lần Bình đều gặp hai số lẻ.

**Câu hỏi thêm: khi hai số cùng chẵn thì sao?** Viết mỗi số dương thành một luỹ thừa của 2 nhân với một số lẻ, ví dụ 12 = 4 × 3 và 20 = 4 × 5. Gọi luỹ thừa đó là *phần chẵn* của số, vậy phần chẵn của số lẻ là 1. **Với hai số dương, người đến lượt thua đúng khi hai phần chẵn bằng nhau.** Hai số cùng lẻ chỉ là trường hợp riêng.

*Khi hai phần chẵn bằng nhau, nước nào cũng làm mất sự bằng nhau.* Gọi phần chẵn chung là P, và số được chọn là P × u với u lẻ. Ước bị trừ đi có phần chẵn không vượt quá P.

- Nếu phần chẵn của ước nhỏ hơn P thì số mới có phần chẵn đúng bằng phần chẵn của ước đó, nên nhỏ hơn P.
- Nếu phần chẵn của ước bằng P thì ước là P × w với w lẻ, và số mới là P × (u − w). Vì u − w chẵn nên số mới bằng 0 hoặc có phần chẵn lớn hơn P.

*Khi hai phần chẵn khác nhau, luôn có một nước làm chúng bằng nhau.* Gọi Q là phần chẵn nhỏ hơn. Số có phần chẵn lớn hơn thì chia hết cho 2Q, nên trừ nó đi Q ta được một số dương có phần chẵn đúng bằng Q.

*Khi một số là 0 và số kia dương,* trừ số dương đi chính nó là thắng ngay.

Vậy ai gặp hai phần chẵn khác nhau, hoặc gặp đúng một số 0, thì luôn trả lại được cho đối thủ hai phần chẵn bằng nhau, hoặc hai số 0. Người đó luôn có nước đi nên thắng.

**Làm sao nghĩ ra?** Thử với số nhỏ: gặp 1 và 1 thì thua, gặp 1 và 2 thì thắng. Tiếp tục vài cặp nữa sẽ thấy hai số cùng lẻ luôn thua, rồi thấy 2 và 2, 2 và 6 cũng thua trong khi 2 và 4 lại thắng.

Trên trang: ván mở sẵn với 12 và 7. Mở phần "Đổi cài đặt" để chơi đúng hai cặp số của đề, hoặc tự nhập hai số tới 3000. Bấm "Gợi ý" để xem nước đúng ở thế đang chơi. Ở bảng thắng/thua, bấm "Hiện quy luật" để các hàng và cột xếp lại theo phần chẵn.`,
  en: {
    type: 'Game',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Subtract a divisor',
    blurb: 'Each turn, subtract from one of the two numbers a divisor of that number. Whoever cannot move loses.',
    statement: `
Two natural numbers m and n are written on the board. Two players take turns. On each turn a player chooses one of the two numbers and replaces it with the difference between it and any one of its divisors. For example, 12 can become 11, 10, 9, 8, 6 or 0. The difference may not be negative, so nothing more can be taken from 0. A player who cannot move on their turn loses.

1) For m = 2022 and n = 2023, how should the first player play to win?

2) For m = 2022 and n = 1981, how should the first player play to win?

**An extra question, not in the exam:** for which pairs of numbers does the first player lose?`,
    solution: `
**Answer: in both parts, the first player subtracts 1 from 2022. Both numbers are then odd, and the first player can always bring the second player back to such a position.**

**Why does the player who faces two odd numbers lose?** Suppose it is the second player's turn and both numbers are odd.

- Every divisor of an odd number is odd. The second player subtracts an odd number from an odd number, so the result is even, possibly 0. The other number is still odd.
- If that even number is not 0, the first player subtracts 1 from it. Both numbers are odd again.
- If that even number is 0, the first player subtracts the remaining odd number from itself. Both numbers are 0, so the second player cannot move and loses.

So the first player always has a reply. The sum of the two numbers goes down on every turn, so the game must stop, and the one who cannot move can only be the second player.

**Applying it.** Part 1: the first player leaves 2021 and 2023. Part 2: the first player leaves 2021 and 1981. Both times the second player faces two odd numbers.

**The extra question: what if both numbers are even?** Write each positive number as a power of 2 times an odd number, for example 12 = 4 × 3 and 20 = 4 × 5. Call that power of 2 the *even part* of the number, so the even part of an odd number is 1. **With two positive numbers, the player to move loses exactly when the two even parts are equal.** Two odd numbers are just a special case.

*When the even parts are equal, every move makes them different.* Call the common even part P, and let the chosen number be P × u with u odd. The even part of the divisor being subtracted is at most P.

- If the divisor's even part is smaller than P, the new number has exactly the same even part as the divisor, which is smaller than P.
- If the divisor's even part is P, the divisor is P × w with w odd, and the new number is P × (u − w). Since u − w is even, the new number is 0 or has an even part larger than P.

*When the even parts are different, some move makes them equal.* Let Q be the smaller even part. The number with the larger even part is divisible by 2Q, so subtracting Q from it leaves a positive number whose even part is exactly Q.

*When one number is 0 and the other is positive,* subtracting the positive number from itself wins at once.

So a player who faces two different even parts, or exactly one 0, can always hand back two equal even parts, or two 0s. That player always has a move, and so wins.

**How could you find this?** Try small numbers: facing 1 and 1 loses, facing 1 and 2 wins. After a few more pairs you see that two odd numbers always lose, and then that 2 and 2, or 2 and 6, also lose, while 2 and 4 wins.

On this page: the game opens with 12 and 7. Open "Change settings" to play the two pairs from the exam, or enter any two numbers up to 3000. Press "Hint" to see the right move in the current position. In the table of winning and losing positions, press "Show the pattern" to rearrange the rows and columns by even part.`,
    source: {
      exam: 'Hà Nội entrance exam for grade 10 of upper secondary school, school year 2022–2023, Mathematics (paper for the informatics class)',
      item: 'Problem V (1.0 point)',
      note: 'Checked against the scan of the paper (one page, marked "official paper", exam date 20 June 2022) shown on the page above.',
    },
  },
  thumb: () => twoNumbers([2022, 2023]),
  mount: (root) => mountDivisor(root, START),
};
