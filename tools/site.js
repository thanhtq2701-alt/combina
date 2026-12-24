// Phần chung của các công cụ chạy trang trong trình duyệt: tự mở server và trình duyệt,
// mở trang theo ngôn ngữ và cỡ màn hình, bấm nút theo tên tiếng Việt ở cả hai ngôn ngữ.
import { setLang, tr } from '../web/js/lib/i18n.js';
import { launch, until } from './browser.js';
import { serve } from './serve.js';

/** @typedef {import('./browser.js').Page} Page */
/** @typedef {import('./browser.js').PageOptions & { path?: string, lang?: 'vi' | 'en', phone?: boolean, host?: string }} Visit */

/** Cỡ màn hình điện thoại dùng để kiểm. */
export const PHONE = { width: 390, height: 780, touch: true };

/** Chữ trên nút theo ngôn ngữ của trang. @param {'vi' | 'en'} lang @param {string} text @param {Record<string, string | number>} [vars] */
export function word(lang, text, vars) {
  setLang(lang);
  const out = tr(text, vars);
  setLang('vi');
  return out;
}

/** Một người xem: một thẻ trình duyệt đi qua các trang, bấm nút theo tên. */
export class Visitor {
  /** @type {'vi' | 'en'} */
  lang = 'vi';
  url = '';

  /** @param {Page} page @param {(host: string) => string} base */
  constructor(page, base) {
    this.page = page;
    this.base = base;
  }

  /** Mở một trang bằng thẻ này, với cỡ màn hình và ngôn ngữ mới. @param {Visit} v */
  async visit({ path = '#/', lang = 'vi', phone, host = 'localhost', ...o }) {
    this.lang = lang;
    this.url = `${this.base(host)}?lang=${lang}${path}`;
    await this.page.setup({ ...(phone ? PHONE : {}), ...o });
    await this.page.goto(this.url);
    return this;
  }

  /** Sang trang khác ngay trong thẻ này, như khi bấm một link trong trang: không tải lại, giữ ngôn ngữ và cỡ màn hình. @param {string} path */
  async walk(path) {
    this.page.errors = [];
    await this.page.run((hash) => {
      document.querySelector('#main > .page')?.setAttribute('data-old', '');
      if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else location.hash = hash;
    }, path);
    await until(() => this.page.run(() => Boolean(document.querySelector('#main > .page:not([data-old])'))), path);
  }

  /** Bấm nút, link hoặc tiêu đề gập có đúng chữ này (viết bằng tiếng Việt). @param {string} text @param {Record<string, string | number>} [vars] */
  press = (text, vars) => this.page.click('button, a, summary, .setup-edit', word(this.lang, text, vars));
}

/**
 * Mở server riêng (hoặc dùng địa chỉ có sẵn) và trình duyệt, chạy work, rồi tắt cả hai kể cả khi có lỗi.
 * @param {(open: (v: Visit) => Promise<Visitor>) => Promise<void>} work @param {string} [base]
 */
export async function withSite(work, base) {
  const server = base ? null : await serve(0, { keep: true });
  const browser = await launch();
  try {
    await work(async (v) => new Visitor(await browser.page(), (host) => base ?? `http://${host}:${server?.port}/`).visit(v));
  } finally {
    await browser.close();
    server?.close();
  }
}
