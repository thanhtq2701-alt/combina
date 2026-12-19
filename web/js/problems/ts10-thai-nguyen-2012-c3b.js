import { stonesSvg } from '../ui/boards.js';
import { mountPileProblem } from '../ui/pileProblem.js';

/** @type {import('./index.js').Problem} */
export default {
  id: 'ts10-thai-nguyen-2012-c3b',
  kind: 'de-thi',
  status: 'nhap',
  type: 'Trò chơi',
  grade: 'Vào lớp 10 chuyên',
  title: '2012 viên sỏi, mỗi lượt bốc 1 đến 30',
  blurb: 'Ai lấy được viên sỏi cuối cùng là người thắng.',
  source: {
    exam: 'Tuyển sinh lớp 10 THPT chuyên tỉnh Thái Nguyên, năm học 2012–2013, môn Toán (đề chuyên Tin học)',
    item: 'Câu 3, ý b',
    checked: 'ban-danh-may',
    url: 'https://vndoc.com/de-thi-tuyen-sinh-lop-10-thpt-chuyen-tin-hoc-tinh-thai-nguyen-nam-2012-2013-mon-toan-66164',
    note: 'Mới đối chiếu với bản đánh máy trên VnDoc (có tiêu đề "Đề thi chính thức" của Sở). Chưa xem được bản scan.',
  },
  statement: `
Một hộp đựng 2012 viên sỏi. A và B thay phiên nhau bốc sỏi khỏi hộp; đến lượt ai thì người đó bốc ít nhất 1 viên, nhiều nhất 30 viên. Ai lấy được viên sỏi cuối cùng là người thắng.

Người nào có cách chắc thắng? Hãy chỉ ra cách chơi đó.`,
  solution: `
**Người bốc trước thắng: lượt đầu bốc 28 viên, sau đó đối thủ bốc x viên thì mình bốc 31 − x viên.**

Mỗi lượt bốc từ 1 đến 30 viên, và 1 + 30 = 31. Gọi một số sỏi là "xấu" nếu nó chia hết cho 31.

- Đến lượt mình mà còn số sỏi xấu (kể cả 0): bốc x viên với 1 ≤ x ≤ 30 thì số còn lại không chia hết cho 31.
- Đến lượt mình mà số sỏi chia 31 dư r (1 ≤ r ≤ 30): bốc đúng r viên thì để lại số xấu cho đối thủ.

Ta có 2012 = 31 · 64 + 28. Người bốc trước lấy 28 viên, còn 1984 = 31 · 64. Từ đó, mỗi khi đối thủ bốc x viên (1 ≤ x ≤ 30) thì người bốc trước bốc 31 − x viên (cũng nằm trong khoảng 1 đến 30). Sau mỗi lượt của người bốc trước, số sỏi lại chia hết cho 31: 1984, 1953, …, 31, 0. Vì vậy người bốc trước lấy được viên cuối cùng.

Trên trang: chơi với số sỏi nhỏ, xem bảng thắng/thua lặp với chu kì 31, rồi áp vào n = 2012.`,
  thumb: () => stonesSvg(45),
  mount: (root) => mountPileProblem(root, { S: Array.from({ length: 30 }, (_, i) => i + 1), n: 40, nMax: 3000, examN: 2012 }),
};
