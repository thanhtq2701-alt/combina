import { FIRST_GRID, mountSigns, signTable } from '../ui/signView.js';

/** @type {import('./index.js').Problem} */
export default {
  id: 'hsg9-tuyen-quang-2026-c5',
  kind: 'de-thi',
  status: 'da-duyet',
  type: 'Biến đổi',
  grade: 'Lớp 9 · HSG cấp tỉnh (sơ loại)',
  title: 'Trò chơi đổi dấu',
  blurb: 'Hàng hay cột nào có tổng âm thì được đổi dấu. Có thể đổi mãi không?',
  source: {
    place: 'Tuyên Quang',
    exam: 'Đề thi chọn học sinh giỏi cấp tỉnh lớp 9 THCS, vòng thi sơ loại cấp cụm, Sở GD&ĐT Tuyên Quang, năm học 2025–2026, môn Toán',
    item: 'Câu 5 (2,0 điểm)',
    checked: 'ban-scan',
    url: 'https://thcs.toanmath.com/2026/01/de-chon-hsg-toan-9-nam-2025-2026-so-gddt-tuyen-quang-so-loai-cap-cum.html',
    note: 'Đã đối chiếu với ảnh scan đề có dấu "Đề chính thức" trong file PDF của trang.',
  },
  statement: `
Mỗi ô của một bảng 8×8 có một số nguyên khác 0. Bình chơi trò "đổi dấu": mỗi bước, Bình tìm một hàng hoặc một cột đang có tổng các số là số âm, rồi đổi dấu tất cả các số trong hàng hoặc cột đó.

Chứng minh rằng dù Bình chọn thế nào, sau một số bước trò chơi cũng phải dừng, tức là mọi hàng và mọi cột đều có tổng không âm.`,
  solution: `
**Ý chính: theo dõi tổng S của tất cả các số trên bảng.**

**Mỗi bước làm S tăng ít nhất 2.** Giả sử hàng (hoặc cột) được chọn có tổng là −t. Vì các số đều nguyên và tổng này âm nên t là số nguyên, t ≥ 1. Sau khi đổi dấu, tổng của hàng đó thành t, còn các ô khác giữ nguyên. Vậy S tăng thêm t − (−t) = 2t ≥ 2.

**S không thể tăng mãi.** Đổi dấu không làm thay đổi giá trị tuyệt đối của số nào. Gọi A là tổng các giá trị tuyệt đối của 64 số trên bảng thì A không đổi suốt trò chơi, và S luôn không vượt quá A.

Gọi S₀ là tổng lúc đầu. Sau k bước thì S ≥ S₀ + 2k, mà S ≤ A, nên k ≤ (A − S₀)/2. Vậy số bước là hữu hạn, và trò chơi phải dừng. Trò chơi chỉ dừng khi không còn hàng hay cột nào có tổng âm, tức là mọi hàng và mọi cột đều có tổng không âm.

**Lưu ý.** Đổi dấu một hàng có thể làm một cột đang có tổng dương thành âm. Vì vậy không thể lập luận rằng "số hàng, cột có tổng âm giảm dần". Phải xét một đại lượng luôn tăng, ở đây là S.

Trên trang: bấm "Hiện tổng cả bảng" để thấy S tăng sau mỗi bước. Bấm "Máy xét hết" để xem từ bảng hiện tại, cách nhanh nhất và cách lâu nhất mất bao nhiêu bước.`,
  en: {
    type: 'Transformation',
    grade: 'Grade 9 · Provincial gifted-student contest (preliminary round)',
    title: 'The sign-flipping game',
    blurb: 'Any row or column with a negative sum may have its signs flipped. Can this go on forever?',
    statement: `
Each square of an 8×8 grid holds a non-zero integer. A player plays the "sign-flipping" game: at each step they find a row or a column whose numbers have a negative sum, and change the sign of every number in it.

Prove that whatever choices are made, the game must stop after some number of steps, that is, every row and every column then has a non-negative sum.`,
    solution: `
**Key idea: follow the sum S of all the numbers on the grid.**

**Each step raises S by at least 2.** Suppose the chosen row (or column) has sum −t. The numbers are integers and the sum is negative, so t is an integer and t ≥ 1. After the flip that row has sum t, and all other squares stay the same. So S goes up by t − (−t) = 2t ≥ 2.

**S cannot grow forever.** Changing signs does not change the absolute value of any number. Let A be the sum of the absolute values of the 64 numbers. Then A stays the same throughout the game, and S is never more than A.

Let S₀ be the sum at the start. After k steps S ≥ S₀ + 2k, while S ≤ A, so k ≤ (A − S₀)/2. The number of steps is therefore finite and the game must stop. It stops only when no row or column has a negative sum, that is, when every row and every column has a non-negative sum.

**A warning.** Flipping a row can turn a column with a positive sum into one with a negative sum. So it is wrong to argue that "the number of negative rows and columns keeps going down". We need a quantity that always increases, and here it is S.

On this page: press "Show the grid total" to see S go up at every step. Press "Check every case" to see how many steps the fastest and the slowest way take from the current grid.`,
    source: {
      exam: 'Tuyen Quang provincial gifted-student contest for grade 9, preliminary cluster round, school year 2025–2026, Mathematics',
      item: 'Question 5 (2.0 points)',
      note: 'Checked against the scan of the paper marked "official paper" in the page\'s PDF.',
    },
  },
  thumb: () => signTable(FIRST_GRID),
  mount: mountSigns,
};
