import { h } from '../lib/dom.js';
import { stonesSvg, triangle } from '../ui/boards.js';
import { mountPileProblem } from '../ui/pileProblem.js';

/** Ván lúc mở trang: thế thắng cho người đi trước (tests/problems.test.js kiểm). */
export const START = { S: [4, 5, 7], n: 26, nMax: 3000 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-hai-phong-2017',
  kind: 'de-thi',
  status: 'nhap',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: 'Mỗi lượt lấy 4, 5 hoặc 7 viên',
  blurb: 'Đến lượt mà không lấy được thì thua. Khi nào người đi sau thắng?',
  source: {
    place: 'Hải Phòng',
    exam: 'Tuyển sinh lớp 10 THPT chuyên, Sở GD&ĐT Hải Phòng, năm học 2017–2018, môn Toán chuyên',
    item: 'Ý b của bài trò chơi (chưa rõ số bài)',
    checked: 'ban-danh-may',
    url: 'https://thi.tuyensinh247.com/de-thi-vao-lop-10-mon-toan-chuyen-tinh-hai-phong-2017-c29a33858.html',
    note: 'Trang chỉ đăng lại ý b), không có ý a) và số bài. Cần tìm bản scan để ghi đúng số bài.',
  },
  statement: `
Có n viên sỏi. A và B thay phiên nhau, A đi trước. Mỗi lượt, người chơi phải lấy đi đúng 4, 5 hoặc 7 viên. Ai đến lượt mà không lấy được nữa thì thua.

Chứng minh rằng nếu n chia cho 11 dư 0, 1, 2 hoặc 3 thì B có cách chắc thắng.`,
  solution: `
Gọi các số chia 11 dư 0, 1, 2, 3 là số "xấu". Chiến thuật của B: **sau mỗi lượt của mình, luôn để lại một số xấu.**

**Từ số xấu, đi kiểu gì cũng ra số không xấu.** Nếu còn ít hơn 4 viên thì không đi được, và người đến lượt thua. Nếu không, số còn lại có dạng 11k + l với 0 ≤ l ≤ 3. Lấy 4, 5 hay 7 viên thì số dư mới là l + 7, l + 6 hay l + 4 (tính theo mod 11), tức là nằm trong khoảng 4 đến 10. Đó không phải số xấu.

**Từ số không xấu, luôn có cách đưa về số xấu.** Số đó có dạng 11k + l với 4 ≤ l ≤ 10, và có ít nhất l viên:

- l = 4 hoặc 5: lấy l viên, dư 0.
- l = 6: lấy 4 viên, dư 2.
- l = 7: lấy 7 viên, dư 0.
- l = 8: lấy 5 viên, dư 3.
- l = 9: lấy 7 viên, dư 2.
- l = 10: lấy 7 viên, dư 3.

Số viên lấy đi không vượt quá l nên luôn lấy được. Ban đầu n là số xấu, nên A đi xong thì còn số không xấu, và B đưa về số xấu. Số sỏi giảm dần nên trò chơi phải kết thúc. Người không đi được luôn đứng trước một số xấu, mà số xấu chỉ đến lượt A. Vậy B thắng.

Trên trang: bảng thắng/thua cho thấy chu kì 11, và máy chứng minh chu kì đó.`,
  en: {
    type: 'Game',
    grade: 'Grade 10 gifted-school entrance',
    title: 'Take 4, 5 or 7 stones',
    blurb: 'If you cannot move on your turn, you lose. When does the second player win?',
    statement: `
There are n stones. A and B take turns, A first. On each turn a player must remove exactly 4, 5 or 7 stones. A player who cannot move on their turn loses.

Prove that if n leaves remainder 0, 1, 2 or 3 when divided by 11, then B can force a win.`,
    solution: `
Call the numbers with remainder 0, 1, 2 or 3 modulo 11 "bad". B's strategy: **after each of B's turns, always leave a bad number.**

**From a bad number, every move leads to a number that is not bad.** If fewer than 4 stones are left, no move is possible and the player to move loses. Otherwise the number left is 11k + l with 0 ≤ l ≤ 3. Taking 4, 5 or 7 stones gives remainder l + 7, l + 6 or l + 4 (mod 11), which lies between 4 and 10. That is not bad.

**From a number that is not bad, you can always reach a bad number.** It has the form 11k + l with 4 ≤ l ≤ 10, and there are at least l stones:

- l = 4 or 5: take l stones, remainder 0.
- l = 6: take 4 stones, remainder 2.
- l = 7: take 7 stones, remainder 0.
- l = 8: take 5 stones, remainder 3.
- l = 9: take 7 stones, remainder 2.
- l = 10: take 7 stones, remainder 3.

The number taken never exceeds l, so the move is always possible. At the start n is bad, so after A moves the number is not bad, and B brings it back to a bad number. The number of stones keeps decreasing, so the game must end. The player who cannot move always faces a bad number, and bad numbers only ever come up on A's turn. So B wins.

On this page: the win/lose table shows period 11, and the computer proves that period.`,
    source: {
      exam: 'Hai Phong entrance exam for specialised high schools, school year 2017–2018, Mathematics (specialised paper)',
      item: 'Part b of the game problem (question number unknown)',
      note: 'The page only reposts part b), without part a) or the question number. The scanned paper is needed to give the correct number.',
    },
  },
  // Ba nhóm sỏi: 4, 5 và 7 viên, là ba số được lấy mỗi lượt.
  thumb: () => h('div', { class: 'thumb-groups' }, ...[4, 5, 7].map((n) => stonesSvg(n, n, triangle))),
  mount: (root) => mountPileProblem(root, START),
};
