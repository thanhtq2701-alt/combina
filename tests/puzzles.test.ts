import { describe, expect, it } from 'vitest';
import { countingBound, findRects, searchFree } from '../src/puzzles/rectangle';
import { stepsToFill, survey } from '../src/puzzles/spread';

describe('Tô ba màu, hình chữ nhật cùng màu', () => {
  it('lập luận đếm cho 12×12: 48 ô, ít nhất 72 cặp > 66 cặp hàng', () => {
    expect(countingBound(12, 12, 3)).toEqual({ T: 48, minPairs: 72, rowPairs: 66, forced: true });
  });
  it('11×11 cũng bị ép bởi lập luận đếm, 10×10 thì không', () => {
    expect(countingBound(11, 11, 3).forced).toBe(true);
    expect(countingBound(10, 10, 3).forced).toBe(false);
  });
  it('tìm đúng hình chữ nhật', () => {
    const g = [
      [0, 1, 0],
      [2, 2, 1],
      [0, 1, 0],
    ];
    expect(findRects(g)).toEqual([{ r1: 0, r2: 2, c1: 0, c2: 2, color: 0 }]);
  });
  it('máy tìm được cách tô 6×6 không có hình chữ nhật cùng màu', () => {
    const { grid } = searchFree(6, 6, 3);
    expect(grid).not.toBeNull();
    expect(findRects(grid!)).toEqual([]);
  });
  it('vét hết: bảng 3×7 hai màu luôn có hình chữ nhật', () => {
    // 7 cột, mỗi cột là một trong 8 cách tô 3 ô; lập luận chuồng chim cho biết bị ép
    expect(searchFree(3, 7, 2, 10_000_000)).toEqual({ grid: null, exhausted: true });
  });
});

describe('Lan màu trên bảng', () => {
  it('bảng 3×3, hai ô ban đầu: k nhỏ nhất là 2 (vét cạn 36 cách)', () => {
    const s = survey(3, 3, 2);
    expect(s.total).toBe(36);
    expect(s.best).toBe(2);
    expect([...s.histogram.keys()].every((k) => k >= 2)).toBe(true);
  });
  it('chỉ ô giữa đã đủ 2 bước', () => {
    expect(stepsToFill(3, 3, [{ r: 1, c: 1 }])).toBe(2);
  });
});
