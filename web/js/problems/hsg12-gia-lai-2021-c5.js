import { building } from '../puzzles/rooms.js';
import { mountRooms, roomSvg } from '../ui/roomView.js';

/** Tòa nhà lúc mở trang: chỉ một cách chọn phòng làm sáng hết, 4 lần bấm (tests/rooms.test.js kiểm). */
export const START = /** @type {const} */ ({ n: 6, wires: [[0, 1], [0, 5], [1, 2], [2, 3], [2, 4], [2, 5]] });

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg12-gia-lai-2021-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Lớp 12 · HSG cấp tỉnh',
  title: 'Bật sáng cả tòa nhà',
  blurb: 'Bấm công tắc một phòng thì đèn ở các phòng nối với nó cũng đổi. Có luôn bật sáng hết được không?',
  source: {
    place: 'Gia Lai',
    exam: 'Kỳ thi chọn học sinh giỏi lớp 12 cấp tỉnh (bảng A), Sở GD&ĐT Gia Lai, năm học 2021–2022, môn Toán',
    item: 'Câu 5 (3,0 điểm)',
    checked: 'ban-scan',
    url: 'https://toanmath.com/2021/12/de-thi-chon-hoc-sinh-gioi-toan-12-cap-tinh-nam-2021-2022-so-gddt-gia-lai.html',
    note: 'Đã đối chiếu với ảnh scan tờ đề (một trang, có dòng "Đề thi chính thức", ngày thi 22/12/2021) đăng ở trang trên.',
  },
  statement: `
Một tòa nhà có một số phòng. Mỗi phòng có một bóng đèn và một công tắc, và công tắc ấy được nối với một số phòng khác. Bấm công tắc ở một phòng thì đèn của phòng đó và của mọi phòng nối với nó đều đổi: đang tắt thì sáng, đang sáng thì tắt. Lúc đầu tất cả các đèn đều tắt.

Chứng minh rằng luôn có cách bấm một số hữu hạn lần để tất cả các đèn cùng sáng.

**Cách hiểu đề:** ở đây dây nối có hai chiều, tức là bấm phòng A làm đổi đèn phòng B thì bấm phòng B cũng làm đổi đèn phòng A. Đề không nói rõ điều này, nhưng cần có nó: với dây một chiều, khẳng định có thể sai (xem cuối lời giải).`,
  solution: `
**Hai nhận xét.** Bấm một công tắc hai lần thì như chưa bấm, và thứ tự bấm không quan trọng. Vì vậy mỗi cách bấm chỉ là chọn ra những phòng cần bấm. Làm nối tiếp nhiều cách bấm thì một đèn đổi trạng thái đúng khi tổng số lần nó bị đổi là số lẻ.

Ta chứng minh bằng quy nạp theo số phòng n. Với n = 1, bấm một lần là xong. Giả sử tòa nhà nào có n − 1 phòng cũng bật sáng hết được. Xét một tòa nhà có n phòng.

**Bước 1: tạm bỏ đi một phòng.** Bỏ phòng i cùng các dây của nó thì còn n − 1 phòng, nên có một cách bấm trong n − 1 phòng ấy làm chúng sáng hết. Gọi cách bấm này là S(i). Làm S(i) trong tòa nhà đầy đủ thì mọi phòng khác phòng i đều sáng. Nếu có một phòng i mà phòng i cũng sáng theo thì xong. Còn không thì **với mọi i, cách bấm S(i) làm đổi đèn ở mọi phòng, chỉ trừ đúng phòng i**.

**Bước 2a: n chẵn.** Làm lần lượt cả n cách bấm S(1), S(2), …, S(n). Mỗi đèn bị đổi trong n − 1 cách, chỉ trừ cách mang tên nó. Vì n − 1 lẻ nên cuối cùng mọi đèn đều sáng.

**Bước 2b: n lẻ.** Trước hết, **có một phòng nối với một số chẵn phòng khác**. Thật vậy, cộng số dây ở từng phòng thì mỗi dây được đếm hai lần, nên tổng là số chẵn. Nếu phòng nào cũng có số dây lẻ thì tổng của n số lẻ, với n lẻ, lại là số lẻ: vô lí.

Bấm phòng đó. Phòng đó và các phòng nối với nó sáng lên, tất cả là một số lẻ phòng. Vậy còn lại m phòng tối, với m chẵn. Giờ làm lần lượt S(j) với mỗi phòng tối j:

- Mỗi phòng đang sáng bị đổi trong cả m cách. Vì m chẵn nên nó vẫn sáng.
- Mỗi phòng đang tối bị đổi trong m − 1 cách, chỉ trừ cách mang tên nó. Vì m − 1 lẻ nên nó sáng lên.

Vậy mọi đèn đều sáng, và khẳng định đúng với mọi số phòng.

**Vì sao cần dây hai chiều?** Lấy ba phòng nối vòng tròn bằng dây một chiều: công tắc 1 đổi đèn 1 và 2, công tắc 2 đổi đèn 2 và 3, công tắc 3 đổi đèn 3 và 1. Mỗi lần bấm đổi đúng hai đèn, nên số đèn sáng luôn là số chẵn và không bao giờ bằng 3. Lời giải trên hỏng ở bước 2b: với dây một chiều, một dây không còn được đếm hai lần.

Trên trang: chọn "Nối phòng" để tự vẽ một tòa nhà, rồi bấm "Máy giải" để máy tìm cách bấm ít lần nhất. Bấm "Thử dây một chiều" để gặp ba phòng nối vòng tròn. Máy đã xét mọi cách nối hai chiều với tối đa 6 phòng, tất cả 33 867 cách, và cách nào cũng bật sáng hết được.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 12 · Provincial gifted-student contest',
    title: 'Light up the whole building',
    blurb: 'Pressing the switch in one room also changes the lamps in the rooms linked to it. Can every lamp always be lit?',
    statement: `
A building has some rooms. Each room has a lamp and a switch, and the switch is linked to some of the other rooms. Pressing the switch in a room changes the lamp in that room and in every room linked to it: a lamp that is off turns on, and a lamp that is on turns off. At the start all the lamps are off.

Prove that it is always possible to press switches a finite number of times so that all the lamps are on together.

**How we read the problem:** here links work both ways, so if pressing room A changes the lamp in room B, then pressing room B changes the lamp in room A. The exam does not say this, but it is needed: with one-way links the claim can be false (see the end of the solution).`,
    solution: `
**Two remarks.** Pressing a switch twice is the same as not pressing it, and the order of the presses does not matter. So a way of pressing is just a choice of rooms to press. When several ways are carried out one after another, a lamp ends up changed exactly when the total number of times it was switched is odd.

We use induction on the number of rooms n. For n = 1, one press is enough. Suppose every building with n − 1 rooms can be fully lit, and take a building with n rooms.

**Step 1: set one room aside.** Remove room i together with its links. That leaves n − 1 rooms, so some way of pressing inside those n − 1 rooms lights them all. Call it S(i). Carried out in the full building, S(i) lights every room other than room i. If for some i room i also lights up, we are done. Otherwise, **for every i, S(i) changes the lamp in every room except exactly room i**.

**Step 2a: n is even.** Carry out all n ways S(1), S(2), …, S(n) in turn. Each lamp is changed by n − 1 of them, all except the one that carries its own number. Since n − 1 is odd, every lamp ends up on.

**Step 2b: n is odd.** First, **some room is linked to an even number of other rooms**. Indeed, if we add up the number of links at each room, every link is counted twice, so the total is even. If every room had an odd number of links, the total would be a sum of n odd numbers with n odd, which is odd: a contradiction.

Press that room. It lights up together with the rooms linked to it, an odd number of rooms in all. So m rooms are still dark, and m is even. Now carry out S(j) for each dark room j:

- Each room already lit is changed by all m of them. Since m is even, it stays lit.
- Each dark room is changed by m − 1 of them, all except the one that carries its own number. Since m − 1 is odd, it lights up.

So every lamp is on, and the claim holds for any number of rooms.

**Why must links work both ways?** Take three rooms linked in a circle by one-way links: switch 1 changes lamps 1 and 2, switch 2 changes lamps 2 and 3, switch 3 changes lamps 3 and 1. Each press changes exactly two lamps, so the number of lit lamps is always even and can never be 3. The proof above breaks at step 2b: a one-way link is no longer counted twice.

On this page: choose "Link rooms" to draw your own building, then press "Ask the computer" to get the fewest presses. Press "Try one-way links" to meet the three rooms in a circle. The computer has checked every two-way building with up to 6 rooms, 33,867 in all, and every one of them can be fully lit.`,
    source: {
      exam: 'Gia Lai provincial gifted-student contest for grade 12 (Group A), school year 2021–2022, Mathematics',
      item: 'Question 5 (3.0 points)',
      note: 'Checked against the scan of the paper (one page, marked "official paper", sat on 22 December 2021) shown on that page.',
    },
  },
  thumb: () => roomSvg(building(START.n, START.wires), { lit: 0b100011 }),
  mount: (root) => mountRooms(root, START),
};
