/**
 * Lõi chung cho mọi trò chơi hai người, thông tin đầy đủ, không may rủi.
 * Mỗi trò chỉ cần khai báo: nước đi, cách đi, khoá trạng thái, và cách mô tả nước đi.
 * Bộ giải (solver.ts) và phần xem lại ván (review.ts) viết một lần, dùng cho mọi trò.
 */
export interface Game<S, M> {
  /** Các nước đi hợp lệ từ trạng thái s. Mảng rỗng nghĩa là ván kết thúc. */
  moves(s: S): M[];
  /** Trạng thái sau khi đi nước m. Không được sửa s. */
  play(s: S, m: M): S;
  /** Khoá duy nhất của trạng thái, dùng để ghi nhớ. */
  key(s: S): string;
  /** Khoá của nước đi, dùng để so sánh hai nước. */
  moveKey(m: M): string;
  /** Mô tả nước đi bằng lời, ví dụ "bốc 3 viên". */
  describe(m: M, s: S): string;
  /**
   * Khi hết nước đi: người đến lượt có thắng không?
   * Mặc định là không (luật thường: đến lượt mà không đi được thì thua).
   */
  terminalWin?(s: S): boolean;
  /** Công thức chính xác (nếu có), nhanh hơn tìm kiếm. Phải khớp với tìm kiếm: có test vét cạn. */
  oracle?(s: S): boolean;
}

export type Player = 0 | 1;
export const other = (p: Player): Player => (p === 0 ? 1 : 0);
