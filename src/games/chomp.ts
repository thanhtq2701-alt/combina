import type { Game } from '../core/game';

/**
 * Chomp: thanh sô-cô-la m hàng, ô góc trên trái (0, 0) có độc.
 * Mỗi lượt chọn một ô còn lại, ăn ô đó cùng mọi ô ở dưới và bên phải nó.
 * Ai phải ăn ô độc thì thua: nên ô độc không phải nước đi, và khi chỉ còn ô độc thì người đến lượt thua.
 * Trạng thái: độ dài từng hàng, không tăng từ trên xuống.
 */
export interface Cell {
  r: number;
  c: number;
}

export const chompStart = (rows: number, cols: number) => Array<number>(rows).fill(cols);

export const chomp: Game<number[], Cell> = {
  moves: (rows) =>
    rows.flatMap((len, r) => Array.from({ length: len }, (_, c) => ({ r, c }))).filter((m) => m.r + m.c > 0),
  play: (rows, m) => rows.map((len, r) => (r >= m.r ? Math.min(len, m.c) : len)),
  key: (rows) => rows.join(','),
  moveKey: (m) => `${m.r},${m.c}`,
  describe: (m) => `ăn ô hàng ${m.r + 1}, cột ${m.c + 1}`,
};
