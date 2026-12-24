import { btn, h } from '../lib/dom.js';
import { tr } from '../lib/i18n.js';

/** Trang báo: không có bài này, hoặc trang gặp lỗi. @param {string} title @param {string} text @param {...import('../lib/dom.js').Kid} actions */
const message = (title, text, ...actions) => ({
  title: `${title} · Combina`,
  view: [h('header', { class: 'page-head' }, h('h1', {}, title), h('p', { class: 'lead' }, text)), h('p', { class: 'actions' }, ...actions)],
});

/** @returns {import('../app.js').Page} */
export const missingPage = () =>
  message(tr('Không tìm thấy bài này'), tr('Bài có thể đã đổi địa chỉ, hoặc đang chờ duyệt nên chưa hiện trên trang.'), h('a', { class: 'btn', href: '#/' }, tr('Xem tất cả bài')));

/** @returns {import('../app.js').Page} */
export const failedPage = () =>
  message(tr('Trang này gặp lỗi'), tr('Có gì đó hỏng khi mở trang. Tải lại thường là hết; nếu vẫn lỗi, bạn chọn bài khác giúp nhé.'), btn(tr('Tải lại trang'), () => location.reload()), h('a', { class: 'btn ghost', href: '#/' }, tr('Xem tất cả bài')));
