import { split } from '../games/split.js';
import { clear, field, h, numberInput } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';
import { scroller } from '../ui/keys.js';
import { wlCell, wlLegend } from '../ui/pileTable.js';
import { mountPlay } from '../ui/play.js';
import { numberRow, splitBoard } from '../ui/splitBoard.js';

/** Số viết trên bảng lúc mở trang: thế thắng cho người đi trước (tests/problems.test.js kiểm). */
export const START = 10;

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-ninh-binh-2025-b5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Trò chơi',
  grade: 'Lớp 9 · HSG cấp tỉnh',
  title: 'Tách số cho tới khi chỉ còn 1 và 2',
  blurb: 'Mỗi lượt tách một số thành hai. Ai làm bảng chỉ còn 1 và 2 thì thắng.',
  source: {
    place: 'Ninh Bình',
    exam: 'Đề thi chọn học sinh giỏi lớp 9 THCS cấp tỉnh, Sở GD&ĐT tỉnh Ninh Bình, năm học 2024–2025 (thi ngày 18/02/2025), môn Toán',
    item: 'Bài 5 (3,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2025/02/de-hoc-sinh-gioi-toan-9-cap-tinh-nam-2024-2025-so-gddt-ninh-binh.html',
    note: 'Đã đối chiếu với ảnh scan đề có dấu "Đề thi chính thức" trong file PDF của trang.',
  },
  statement: `
Trên bảng có một số nguyên dương n, với n ≥ 3. Lâm và Ngân thay phiên nhau, Lâm đi trước. Đến lượt mình, mỗi người xoá một số đang có trên bảng rồi viết thay vào đó hai số nguyên dương có tổng bằng số vừa xoá. Ai đi xong mà trên bảng chỉ còn các số 1 và 2 thì thắng.

a) Chứng minh rằng với n = 6 thì Lâm có cách chắc thắng, còn với n = 7 thì Ngân có cách chắc thắng.

b) Chứng minh rằng với n = 2025 thì Ngân có cách chắc thắng.`,
  solution: `
**Ý chính: đếm xem trên bảng có bao nhiêu số chẵn.** Gọi số lượng đó là E.

**Mỗi nước đi làm E tăng hoặc giảm đúng 1.** Tách một số chẵn thành hai số chẵn thì E tăng 1, thành hai số lẻ thì E giảm 1. Tách một số lẻ thì được một số chẵn và một số lẻ, nên E tăng 1. Vậy tính chẵn lẻ của E đổi sau mỗi nước.

**Khi nào kết thúc được ngay?** Một nước chỉ xoá một số, nên muốn sau nước đó bảng chỉ còn 1 và 2 thì trước đó bảng phải có đúng một số lớn hơn 2, và số ấy là 3 (tách thành 1 + 2) hoặc 4 (tách thành 2 + 2). Gọi đó là thế "sắp hết".

**Người gặp E lẻ, khi bảng còn số lớn hơn 2, luôn có cách chắc thắng.** Nếu bảng đang ở thế sắp hết thì kết thúc luôn. Nếu không, người đó đi như sau để không đưa đối thủ vào thế sắp hết:

- Bảng có số 2: tách 2 thành 1 + 1. Các số lớn hơn 2 giữ nguyên nên bảng vẫn không ở thế sắp hết.
- Bảng không có số 2: vì E lẻ nên có một số chẵn m ≥ 4. Tách m thành 1 và m − 1. Vì m − 1 ≥ 3 nên bảng vẫn còn bấy nhiêu số lớn hơn 2. Nếu có từ hai số như vậy thì không phải thế sắp hết. Nếu chỉ có một mình m thì m ≥ 6 (vì bảng không ở thế sắp hết), nên m − 1 ≥ 5, cũng không phải thế sắp hết.

Khi đó đối thủ không kết thúc được ngay, và sau nước của đối thủ thì E lại lẻ. Mỗi nước làm bảng có thêm một số mà tổng không đổi, nên trò chơi phải dừng. Đối thủ không bao giờ kết thúc được, nên người này thắng.

**Áp dụng.**

- n = 6: E = 1 là số lẻ, nên Lâm gặp E lẻ ngay từ đầu và có cách chắc thắng.
- n = 7 và n = 2025: E = 0 và bảng không ở thế sắp hết. Lâm đi nước nào cũng chưa kết thúc được, và sau đó E lẻ. Đến lượt Ngân, nên Ngân có cách chắc thắng.

Lập luận này đúng cho mọi n: người đi sau thắng khi n lẻ và n ≥ 5, còn lại thì người đi trước thắng.`,
  en: {
    type: 'Game',
    grade: 'Grade 9 · Provincial gifted-student contest',
    title: 'Split numbers until only 1s and 2s remain',
    blurb: 'Each turn split one number into two. Whoever leaves only 1s and 2s wins.',
    statement: `
A positive integer n, with n ≥ 3, is written on the board. Two players, L and N, take turns, and L moves first. On each turn a player erases one number on the board and writes two positive integers that add up to it. The player whose move leaves only 1s and 2s on the board wins.

a) Prove that L can force a win when n = 6, and that N can force a win when n = 7.

b) Prove that N can force a win when n = 2025.`,
    solution: `
**Key idea: count how many even numbers are on the board.** Call this count E.

**Every move changes E by exactly 1.** Splitting an even number into two even numbers raises E by 1, and into two odd numbers lowers it by 1. Splitting an odd number gives one even and one odd number, so E goes up by 1. So the parity of E changes on every move.

**When can the game be finished at once?** A move erases only one number. To leave only 1s and 2s, the board must have had exactly one number above 2, and that number was 3 (split into 1 + 2) or 4 (split into 2 + 2). Call this a "nearly finished" position.

**A player who faces an odd E, with some number above 2 on the board, can force a win.** If the position is nearly finished, finish it. Otherwise, move as follows, so that the opponent does not get a nearly finished position:

- There is a 2: split it into 1 + 1. The numbers above 2 stay the same, so the position is still not nearly finished.
- There is no 2: since E is odd, there is an even number m ≥ 4. Split m into 1 and m − 1. Since m − 1 ≥ 3, there are still as many numbers above 2. With two or more of them, the position is not nearly finished. If m was the only one, then m ≥ 6 (the position was not nearly finished), so m − 1 ≥ 5 and again it is not nearly finished.

The opponent then cannot finish at once, and after the opponent's move E is odd again. Each move adds one more number while the total stays the same, so the game must stop. The opponent can never finish it, so this player wins.

**Applying it.**

- n = 6: E = 1 is odd, so L faces an odd E from the start and can force a win.
- n = 7 and n = 2025: E = 0 and the position is not nearly finished. Whatever L plays, the game is not over and E becomes odd. It is then N's turn, so N can force a win.

The argument works for every n: the second player wins when n is odd and n ≥ 5, and the first player wins otherwise.`,
    source: {
      exam: 'Ninh Binh provincial gifted-student contest for grade 9, school year 2024–2025 (held 18 February 2025), Mathematics',
      item: 'Problem 5 (3.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => numberRow([7, 5, 4, 2, 1]),
  mount(root) {
    let n = START;
    const playBox = h('div', {});
    const table = Array.from({ length: 18 }, (_, i) => i + 3).map((k) => wlCell(k, split.oracle?.([k]) ?? false));
    clear(
      root,
      playBox,
      h(
        'section',
        { class: 'explore' },
        h('h2', {}, tr('Bảng thắng/thua')),
        h('div', { class: 'table-view' }, h('p', {}, tr('Mỗi ô là một số lúc đầu, từ 3 đến 20: ai thắng nếu cả hai đi đúng?')), scroller(h('div', { class: 'wl' }, ...table)), wlLegend()),
      ),
    );
    const play = mountPlay(playBox, {
      game: split,
      board: splitBoard,
      start: () => [n],
      status: (s) => tr('Còn {n} số lớn hơn 2', { n: s.filter((x) => x > 2).length }),
      settings: [field(tr('Số lúc đầu'), numberInput(n, 3, 24, (v) => ((n = v), play.restart()), tr('Số lúc đầu')))],
      summary: () => tr('Bắt đầu từ số {n}', { n }),
    });
  },
};
