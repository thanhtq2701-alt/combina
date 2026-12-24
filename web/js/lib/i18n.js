/**
 * Hai ngôn ngữ: tiếng Việt (mặc định) và tiếng Anh.
 * Câu tiếng Việt là khoá dịch: bọc trong tr('câu'), rồi thêm bản tiếng Anh vào web/js/i18n/en.js.
 * Không ghép câu từ nhiều mảnh; dùng {tên} để chèn số hay chữ. tests/i18n.test.js báo câu thiếu.
 * Logic thuần, không đụng DOM, nên dùng được cả trong web/js/games.
 */
import { EN } from '../i18n/en.js';

/** @typedef {'vi' | 'en'} Lang */

/** @type {Lang} */
let lang = 'vi';

/** @returns {Lang} */
export const getLang = () => lang;

/** @param {string} l */
export function setLang(l) {
  lang = l === 'en' ? 'en' : 'vi';
}

/**
 * Dịch một câu tiếng Việt theo ngôn ngữ đang chọn; {tên} được thay bằng vars.tên.
 * @param {string} text @param {Record<string, string | number>} [vars]
 */
export function tr(text, vars = {}) {
  const base = lang === 'en' ? (EN[text] ?? text) : text;
  return base.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * Trường chữ theo ngôn ngữ: obj.en[field] khi đang chọn tiếng Anh, nếu không thì obj[field].
 * @param {Record<string, any> & { en?: Record<string, any> }} obj @param {string} field @returns {string}
 */
export function loc(obj, field) {
  const v = lang === 'en' ? obj.en?.[field] : undefined;
  return v !== undefined ? v : obj[field];
}
