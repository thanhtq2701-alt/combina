/**
 * Lõi chung cho mọi trò chơi hai người, thông tin đầy đủ, không may rủi.
 * Mỗi trò chỉ khai báo một đối tượng Game: nước đi, cách đi, khoá trạng thái, mô tả nước đi.
 * Bộ giải (solver.js) và phần xem lại ván (review.js) viết một lần, dùng cho mọi trò.
 */

/**
 * @template S, M
 * @typedef {object} Game
 * @property {(s: S) => M[]} moves Các nước hợp lệ. Mảng rỗng nghĩa là ván kết thúc.
 * @property {(s: S, m: M) => S} play Trạng thái sau nước m. Không được sửa s.
 * @property {(s: S) => string} key Khoá duy nhất của trạng thái, để ghi nhớ.
 * @property {(m: M) => string} moveKey Khoá của nước đi, để so sánh hai nước.
 * @property {(m: M, s: S) => string} describe Mô tả nước đi bằng lời, ví dụ "bốc 3 viên".
 * @property {(s: S) => boolean} [terminalWin] Khi hết nước: người đến lượt có thắng không? Mặc định là không (luật thường).
 * @property {(s: S) => boolean} [oracle] Công thức chính xác (nếu có), nhanh hơn tìm kiếm. Phải có test vét cạn đối chiếu.
 */

/** @typedef {0 | 1} Player */

/** @param {Player} p @returns {Player} */
export const other = (p) => (p === 0 ? 1 : 0);
