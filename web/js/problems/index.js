/**
 * Danh mục bài. Thêm bài: tạo một file trong thư mục này theo mẫu Problem, rồi thêm một dòng import bên dưới.
 * Bài đề thi mới luôn để status 'nhap'; chỉ chủ dự án đổi sang 'da-duyet' sau khi đã kiểm đề, nguồn và lời giải.
 * Bài 'nhap' chỉ hiện khi chạy trên máy nhà (localhost), không hiện trên trang thật.
 *
 * @typedef {object} Source
 * @property {string} place Tỉnh hoặc thành phố, viết y như trong exam. Hiện trên thẻ bài; bản tiếng Anh đổi qua placeInEnglish().
 * @property {string} exam Tên kì thi đúng như tiêu đề đề thi: kì thi, Sở/trường, năm học, môn.
 * @property {string} item Số câu/bài và ý, ghi đúng như đề.
 * @property {'ban-scan' | 'ban-danh-may'} checked Đã đối chiếu với bản scan đề gốc, hay mới chỉ với bản đánh máy lại.
 * @property {string} url Trang đã đọc để đối chiếu.
 * @property {string} [note] Ghi chú về việc đối chiếu.
 *
 * @typedef {object} ProblemEn
 * @property {string} type
 * @property {string} [grade] Có khi bài có grade.
 * @property {string} title
 * @property {string} blurb
 * @property {string} statement
 * @property {string} solution
 * @property {{ exam: string, item: string, note?: string }} [source] Có khi bài có source.
 *
 * @typedef {object} Problem
 * @property {string} id Dùng làm địa chỉ #/bai/<id>. Bài đề thi: <kì thi>-<tỉnh>-<năm>-<câu>.
 * @property {'de-thi' | 'kinh-dien'} kind
 * @property {'nhap' | 'da-duyet'} status
 * @property {string} type Dạng bài: Trò chơi, Tô màu, Lan màu, …
 * @property {string} [grade] Ví dụ "Lớp 9 · HSG cấp tỉnh".
 * @property {string} title
 * @property {string} blurb Một câu giới thiệu trên thẻ bài.
 * @property {Source} [source] Bắt buộc với bài đề thi.
 * @property {string} statement Đề viết lại bằng lời của mình (định dạng của prose() trong lib/dom.js).
 * @property {string} solution Lời giải tự viết.
 * @property {ProblemEn} en Bản tiếng Anh của các trường chữ (bắt buộc; tests/i18n.test.js kiểm).
 * @property {() => Element} thumb Hình minh hoạ trên thẻ bài, vẽ bằng chính bàn chơi.
 * @property {(root: HTMLElement) => void} mount Dựng phần chơi.
 */

import { getLang } from '../lib/i18n.js';
import motDong from './mot-dong.js';
import nim from './nim.js';
import chomp from './chomp.js';
import thaiNguyen2012 from './ts10-thai-nguyen-2012-c3b.js';
import haiPhong2017 from './ts10-hai-phong-2017.js';
import thanhHoa2025 from './hsg9-thanh-hoa-2025-c10.js';
import canTho2026 from './hsg9-can-tho-2026-c7.js';
import ninhBinh2025 from './hsg9-ninh-binh-2025-b5.js';
import hue2026 from './hsg9-hue-2026-c6.js';
import laiChau2025 from './hsg9-lai-chau-2025-c5b.js';
import tuyenQuang2026 from './hsg9-tuyen-quang-2026-c5.js';
import thaiNguyen2026 from './hsg9-thai-nguyen-2026-b6.js';
import langSon2026 from './hsg9-lang-son-2026-c5.js';
import lamDong2026 from './thpt-lam-dong-2026-c5.js';
import canTho2025 from './thpt-can-tho-2025-c5.js';
import binhPhuoc2023 from './thpt-binh-phuoc-2023-c4.js';
import giaLai2026 from './hsg9-gia-lai-2026-c5.js';
import bacNinh2026 from './hsg9-bac-ninh-2026-c5-2.js';
import haNoi2021 from './ts10-ha-noi-2021-c5.js';
import giaLai2021 from './hsg12-gia-lai-2021-c5.js';
import haNoi2022 from './ts10-ha-noi-2022-c5.js';
import haTinh2022 from './thpt-ha-tinh-2022-b4.js';
import tienGiang2024 from './thpt-tien-giang-2024-b4.js';
import langSon2025 from './hsg9-lang-son-2025-c5.js';
import hue2026Chuyen from './ts10-hue-2026-c5.js';
import nangKhieu2025 from './ts10-tp-ho-chi-minh-2025-c5.js';
import khtn2022 from './ts10-ha-noi-2022-c2-2.js';
import khtn2024 from './ts10-ha-noi-2024-c4.js';
import vinh2026 from './thpt-nghe-an-2026-b7.js';
import nangKhieu2026 from './ts10-tp-ho-chi-minh-2026-c5.js';
import suPham2023 from './ts10-ha-noi-2023-b4.js';

/**
 * Thứ tự ở đây là thứ tự trên trang chủ và của nút Bài trước, Bài tiếp. Mỗi dòng là một hàng ba thẻ ở màn hình rộng:
 * bài dễ hiểu luật, có hình đẹp thì lên trước, và mỗi hàng nên có nhiều dạng bài. Bài nháp đứng sau các bài đã duyệt.
 * Ba bài đầu cũng là ba bài README khuyên thử trước.
 * @type {Problem[]}
 */
export const PROBLEMS = [
  haNoi2021, nangKhieu2025, suPham2023,
  thanhHoa2025, giaLai2021, vinh2026,
  bacNinh2026, binhPhuoc2023, hue2026,
  nangKhieu2026, khtn2024, haTinh2022,
  hue2026Chuyen, tuyenQuang2026, langSon2025,
  laiChau2025, khtn2022, lamDong2026,
  giaLai2026, haNoi2022, canTho2026,
  ninhBinh2025, canTho2025, tienGiang2024,
  langSon2026, thaiNguyen2026,
  thaiNguyen2012, haiPhong2017,
  motDong, nim, chomp,
];

/** Nơi có tên tiếng Anh không chỉ là bỏ dấu. @type {Record<string, string>} */
const ENGLISH_PLACES = { 'Hà Nội': 'Hanoi', 'TP Hồ Chí Minh': 'Ho Chi Minh City' };

/** Tên tỉnh, thành phố viết theo tiếng Anh, ví dụ "Huế" thành "Hue". @param {string} place */
export const placeInEnglish = (place) => ENGLISH_PLACES[place] ?? place.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

/**
 * Nguồn theo ngôn ngữ đang chọn: bản tiếng Anh của tên kì thi, số câu và ghi chú nằm ở p.en.source.
 * @param {Problem} p @returns {Source | undefined}
 */
export function sourceOf(p) {
  return p.source && getLang() === 'en' && p.en.source ? { ...p.source, ...p.en.source, place: placeInEnglish(p.source.place) } : p.source;
}

/** Năm học "2025–2026" không bị tách đôi khi xuống dòng. @param {string} text */
export const keepYears = (text) => text.replace(/(\d{4})–(\d{4})/g, '$1\u2060–\u2060$2');

/**
 * Nối các mục bằng dấu chấm giữa. Khi xuống dòng thì dấu chấm ở lại cuối dòng trên,
 * còn năm học và số câu "Câu 10" không bị tách đôi.
 * @param {(string | undefined)[]} parts
 */
export const dotted = (parts) =>
  keepYears(parts.filter(Boolean).join(' · '))
    .replaceAll(' · ', '\u00a0· ')
    .replace(/([^\s·]) (\d+)/g, '$1\u00a0$2');

/**
 * Nguồn viết gọn: nơi thi, năm học, số câu, ví dụ "Thanh Hóa · 2025–2026 · Câu 10".
 * @param {Problem} p @returns {string} rỗng nếu bài không gắn đề thi
 */
export function shortSource(p) {
  const src = sourceOf(p);
  return src ? dotted([src.place, src.exam.match(/\d{4}–\d{4}/)?.[0], src.item.split(' (')[0]]) : '';
}
