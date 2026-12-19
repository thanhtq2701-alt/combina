import { stonesSvg } from '../ui/boards.js';
import { mountPileProblem } from '../ui/pileProblem.js';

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
  thumb: () => stonesSvg(22),
  mount: (root) => mountPileProblem(root, { S: [4, 5, 7], n: 24, nMax: 3000 }),
};
