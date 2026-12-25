import { coinSvg, mountCoins } from '../ui/coinView.js';

/** Lúc mở trang thì lật hết được; `like` là bản thu nhỏ của đề, không lật hết được (tests/problems.test.js kiểm). */
export const START = { n: 10, m: 4, like: { n: 9, m: 4 } };

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-lai-chau-2025-c5b',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Lật 10 trong 2025 đồng xu',
  blurb: 'Mỗi lượt lật đúng 10 đồng. Có lúc nào tất cả cùng sấp không?',
  source: {
    place: 'Lai Châu',
    exam: 'Kỳ thi chọn học sinh giỏi cấp tỉnh, Sở GD&ĐT Lai Châu, năm học 2024–2025 (thi ngày 15/4/2025), môn Toán lớp 9',
    item: 'Câu 5, ý b (cả câu 2,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2025/04/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2024-2025-so-gddt-lai-chau.html',
    note: 'Đã đối chiếu với ảnh scan đề có dấu "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Trên bàn có 2025 đồng xu, tất cả đang ngửa. Mỗi lượt phải lật đúng 10 đồng xu, chọn đồng nào cũng được.

Sau 2026 lượt, có thể tất cả 2025 đồng xu đều sấp không? Vì sao?

Ở phần chơi thử, số đồng xu được thu nhỏ. Hãy đổi hai con số để xem khi nào làm được, khi nào không.`,
  solution: `
**Không thể. Đếm tổng số lần lật theo hai cách.**

**Đếm theo lượt.** Mỗi lượt lật 10 đồng, nên sau 2026 lượt có tất cả 2026 · 10 = 20260 lần lật. Đây là số chẵn.

**Đếm theo đồng xu.** Một đồng đang ngửa muốn thành sấp thì phải được lật một số lẻ lần. Nếu cả 2025 đồng đều sấp thì tổng số lần lật là tổng của 2025 số lẻ. Tổng của một lượng lẻ các số lẻ là số lẻ.

Một số không thể vừa chẵn vừa lẻ, nên không thể có lúc tất cả đều sấp.

**Số 2026 không quan trọng.** Mỗi lượt lật 10 đồng thì sau bao nhiêu lượt tổng số lần lật cũng chẵn, nên dù chơi bao lâu cũng không được.

Trên trang: đặt số đồng xu lẻ và số đồng lật mỗi lượt chẵn, rồi bấm "Máy giải". Máy xét hết mọi số đồng sấp có thể có và xác nhận là không được. Đổi một trong hai số thì tính chẵn lẻ không còn cản nữa, và máy chỉ ra cách nhanh nhất.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Flip 10 of 2025 coins',
    blurb: 'Each turn flips exactly 10 coins. Can they all show tails at some point?',
    statement: `
There are 2025 coins on a table, all showing heads. On each turn exactly 10 coins must be flipped; any coins may be chosen.

After 2026 turns, can all 2025 coins show tails? Why?

The playable version uses fewer coins. Change the two numbers to see when it can be done and when it cannot.`,
    solution: `
**It is impossible. Count the total number of flips in two ways.**

**Count by turns.** Each turn flips 10 coins, so 2026 turns make 2026 · 10 = 20260 flips. This is even.

**Count by coins.** A coin showing heads must be flipped an odd number of times to end up showing tails. If all 2025 coins show tails, the total number of flips is a sum of 2025 odd numbers. A sum of an odd count of odd numbers is odd.

A number cannot be both even and odd, so the coins can never all show tails.

**The number 2026 does not matter.** With 10 flips per turn the total is even after any number of turns, so playing longer does not help.

On this page: choose an odd number of coins and an even number of flips per turn, then press "Ask the computer". The computer checks every possible number of tails and confirms it cannot be done. Change either number and parity no longer stands in the way; the computer then shows the fastest way.`,
    source: {
      exam: 'Lai Chau provincial gifted-student contest for grade 9, school year 2024–2025 (held 15 April 2025), Mathematics',
      item: 'Question 5, part b (2.0 points for the whole question)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => coinSvg([false, true, false, false, true, true, false, true, false, false, true, false], { picked: new Set([1, 6]), perRow: 4 }),
  mount: (root) => mountCoins(root, START),
};
