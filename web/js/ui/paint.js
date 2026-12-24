/**
 * Tô ô bằng một nét, dùng chung cho bảng tô màu và bảng điền số: bấm một ô, hoặc giữ chuột hay ngón tay rồi quét qua nhiều ô.
 * Ngón tay đi dọc thì vẫn kéo trang (khung quanh bảng mang lớp paintable). Bàn phím và trình đọc màn hình tô từng ô.
 */

/** Một ô của bảng: hàng, cột và phần tử của nó. @typedef {{ r: number, c: number, el: Element }} Spot */

/**
 * @param {SVGElement} svg hình có các ô mang data-r, data-c
 * @param {{ pick: (at: Spot) => number, paint: (at: Spot, x: number) => void, digit: (d: number) => number | undefined, blank: number }} o
 *   pick: nét bắt đầu từ ô này thì tô gì; paint: tô một ô; digit: phím số d tô gì, undefined là phím không dùng; blank: ô chưa tô
 */
export function paintable(svg, { pick, paint, digit, blank }) {
  /** Màu hay số đang quét; null là không quét. @type {number | null} */
  let brush = null;
  /** Ô vừa chạm ngón tay và chỗ chạm, chưa tô: người dùng có thể chỉ định kéo trang. @type {(Spot & { x: number, y: number }) | null} */
  let touched = null;
  /** Mép trên của bảng lúc bắt đầu nét. */
  let home = 0;

  /** @param {Element | null} el @returns {Spot | null} */
  const spot = (el) => {
    const cell = el?.closest('[data-r]');
    return cell && svg.contains(cell) ? { r: Number(cell.getAttribute('data-r')), c: Number(cell.getAttribute('data-c')), el: cell } : null;
  };
  /** @param {PointerEvent} e */
  const under = (e) => spot(document.elementFromPoint(e.clientX, e.clientY));
  const paintTouched = () => {
    if (touched && brush !== null) paint(touched, brush);
    touched = null;
  };

  svg.addEventListener('pointerdown', (ev) => {
    const e = /** @type {PointerEvent} */ (ev);
    const at = under(e);
    if (!at || e.button) return; // chỉ chuột trái, ngón tay hoặc đầu bút
    svg.setPointerCapture(e.pointerId);
    brush = pick(at);
    home = svg.getBoundingClientRect().top;
    if (e.pointerType === 'touch') touched = { ...at, x: e.clientX, y: e.clientY };
    else paint(at, brush);
  });
  svg.addEventListener('pointermove', (ev) => {
    const e = /** @type {PointerEvent} */ (ev);
    // Dòng trạng thái cao lên đẩy bảng đi giữa nét: dừng nét, khỏi tô nhầm ô vừa trôi tới dưới con trỏ.
    if (Math.abs(svg.getBoundingClientRect().top - home) > 1) brush = touched = null;
    const at = brush === null ? null : under(e);
    if (!at || at.el === touched?.el) return;
    // Ngón tay đi dọc nhiều hơn đi ngang là đang kéo trang; trình duyệt sẽ giành cú chạm này ngay sau đó.
    if (touched && Math.abs(e.clientY - touched.y) >= Math.abs(e.clientX - touched.x)) return;
    paintTouched();
    if (brush !== null) paint(at, brush);
  });
  svg.addEventListener('pointerup', () => {
    paintTouched();
    brush = null;
  });
  // Trình duyệt đã dùng cú chạm này để kéo trang.
  svg.addEventListener('pointercancel', () => (brush = touched = null));
  // Trình đọc màn hình gửi click không kèm con trỏ (detail = 0); click thật thì pointerdown đã xử lí.
  svg.addEventListener('click', (e) => {
    const at = spot(/** @type {Element} */ (e.target));
    if (at && /** @type {MouseEvent} */ (e).detail === 0) paint(at, pick(at));
  });
  svg.addEventListener('keydown', (e) => {
    const { key } = /** @type {KeyboardEvent} */ (e);
    const at = spot(document.activeElement);
    if (!at) return;
    const x = key === 'Enter' || key === ' ' ? pick(at) : key === 'Backspace' || key === 'Delete' ? blank : /^\d$/.test(key) ? digit(Number(key)) : undefined;
    if (x === undefined) return;
    e.preventDefault();
    paint(at, x);
  });
}
