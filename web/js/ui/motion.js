/** Hiệu ứng chuyển động dùng chung. Người dùng chọn giảm chuyển động thì mọi thứ đổi ngay, không chạy hiệu ứng. */

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Cuộn trang vừa đủ để thấy từ phần tử first tới phần tử last. Màn hình thấp quá thì ưu tiên first.
 * @param {Element} first @param {Element} last
 */
export function reveal(first, last) {
  const GAP = 16;
  const above = first.getBoundingClientRect().top - GAP;
  const below = last.getBoundingClientRect().bottom + GAP - window.innerHeight;
  const by = Math.min(above, Math.max(0, below));
  if (by) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
}

/**
 * Các ô trượt từ chỗ cũ sang chỗ mới sau khi change() xếp lại bố cục.
 * @param {HTMLElement[]} els @param {() => void} change
 */
export function slide(els, change) {
  const before = els.map((el) => el.getBoundingClientRect());
  change();
  if (still()) return;
  els.forEach((el, i) => {
    const now = el.getBoundingClientRect();
    const [dx, dy] = [before[i].left - now.left, before[i].top - now.top];
    if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 620, delay: i * 6, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' });
  });
}
