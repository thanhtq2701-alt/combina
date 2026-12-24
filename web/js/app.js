import { PROBLEMS } from './problems/index.js';
import { clear, h } from './lib/dom.js';
import { getLang, pickLang, setLang, tr } from './lib/i18n.js';
import { homePage } from './pages/home.js';
import { SOURCE_URL, howPage } from './pages/how.js';
import { failedPage, missingPage } from './pages/messages.js';
import { problemPage } from './pages/problem.js';

/**
 * Một trang đã dựng xong: tên cho thẻ trình duyệt và các khối nội dung.
 * @typedef {{ title: string, view: import('./lib/dom.js').Kid[] }} Page
 */

/** Biển dẫn về Thanh's City. Chỉ là link mở tab mới: không cookie, không lưu gì, không gọi mạng thêm. */
const CITY_SIGN = { url: 'https://thanhcity.onrender.com/#truong-hoc' };

/** Danh sách tạm thời; sau này thay bằng danh sách chung của thành phố. */
const CITY_LINKS = [
  { name: 'Cờ Chill', url: 'https://cochill.vn/' }, // không dịch: tên sản phẩm
  { name: 'Science Lab', url: 'https://science-phenomenons.onrender.com/' },
  { name: 'Quote Sim', url: 'https://quote-sim.onrender.com/' },
  { name: 'Dual Face', url: 'https://dualface.onrender.com/' },
  { name: 'The Oval', url: 'https://fleet-council.onrender.com/' },
];

/** Khoá localStorage duy nhất của trang: chỉ lưu ngôn ngữ đã chọn ('vi' hoặc 'en'). */
const LANG_KEY = 'combina.lang';

/** Bài nháp chỉ hiện khi chạy trên máy nhà. */
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const visible = PROBLEMS.filter((p) => p.status === 'da-duyet' || LOCAL);

const main = /** @type {HTMLElement} */ (document.getElementById('main'));

/* ── Ngôn ngữ ─────────────────────────────────────────────── */

/** Chọn ngôn ngữ lúc mở trang (pickLang). Chỉ lưu khi người xem tự chọn; đoán theo trình duyệt thì không lưu. */
function initLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try {
    saved = localStorage.getItem(LANG_KEY);
  } catch {
    // Trình duyệt chặn lưu trữ: vẫn chạy, chỉ không nhớ lựa chọn.
  }
  setLang(pickLang(fromUrl, saved, navigator.languages ?? []));
  if (fromUrl === getLang()) saveLang();
}

function saveLang() {
  try {
    localStorage.setItem(LANG_KEY, getLang());
  } catch {
    // như trên
  }
}

function switchLang() {
  setLang(getLang() === 'vi' ? 'en' : 'vi');
  saveLang();
  // Địa chỉ có ?lang thì sửa theo, nếu không thì tải lại trang sẽ quay về ngôn ngữ cũ.
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', getLang());
    history.replaceState(history.state, '', url);
  }
  chrome();
  show();
  /** @type {HTMLElement | null} */ (document.querySelector('.lang-btn'))?.focus({ preventScroll: true });
}

/* ── Khung trang ──────────────────────────────────────────── */

/** Link mở tab mới. @param {string} url @param {string} text */
const outside = (url, text) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text);

/** Chữ cố định quanh trang (đầu trang, cuối trang), vẽ lại mỗi khi đổi ngôn ngữ. */
function chrome() {
  document.documentElement.lang = getLang();
  const set = (/** @type {string} */ id, /** @type {(string | Node)[]} */ ...kids) => {
    const el = document.getElementById(id);
    if (el) clear(el, ...kids);
  };
  set('skip', tr('Bỏ qua, tới nội dung'));
  document.getElementById('nav')?.setAttribute('aria-label', tr('Các trang'));
  set('nav', h('a', { href: '#/', 'data-route': 'home' }, tr('Các bài')), h('a', { href: '#/may-nghi-the-nao', 'data-route': 'how' }, tr('Máy nghĩ thế nào')));
  set(
    'lang-switch',
    h(
      'button',
      {
        type: 'button',
        class: 'lang-btn',
        lang: getLang() === 'vi' ? 'en' : 'vi',
        'aria-label': getLang() === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt', // không dịch: tên ngôn ngữ viết bằng chính ngôn ngữ đó
        onclick: switchLang,
      },
      getLang() === 'vi' ? 'English' : 'Tiếng Việt', // không dịch: tên ngôn ngữ viết bằng chính ngôn ngữ đó
    ),
  );
  set('city-sign', outside(CITY_SIGN.url, tr("Một công trình của Thanh's City · Trường học")));
  set('city-links', tr("Trong Thanh's City còn có:"), ' ', ...CITY_LINKS.flatMap((link, i) => [i ? ' · ' : '', outside(link.url, link.name)]));
  set('foot-note', tr('Đề thi được viết lại và ghi nguồn; lời giải do Combina tự viết.'), ' ', outside(SOURCE_URL, tr('Mã nguồn trên GitHub')));
}

/* ── Chuyển trang ─────────────────────────────────────────── */

/** Chỗ đang đọc ở trang chủ, để quay lại đúng chỗ đó. */
let homeScroll = 0;
let current = '';

/** @returns {{ name: string, page: () => Page }} */
function match() {
  const id = location.hash.match(/^#\/bai\/([a-z0-9-]+)$/)?.[1];
  if (id) {
    const p = visible.find((x) => x.id === id);
    return p ? { name: 'problem', page: () => problemPage(p, visible) } : { name: 'missing', page: missingPage };
  }
  if (location.hash === '#/may-nghi-the-nao') return { name: 'how', page: howPage };
  return /^(#\/?)?$/.test(location.hash) ? { name: 'home', page: () => homePage(visible) } : { name: 'missing', page: missingPage };
}

/** Dựng trang theo địa chỉ hiện tại. */
function show() {
  const { name, page } = match();
  /** @type {Page} */
  let built;
  try {
    built = page();
  } catch (e) {
    console.error(e);
    built = failedPage();
  }
  current = name;
  document.title = built.title;
  clear(main, h('div', { class: `page at-${name}` }, ...built.view));
  document.querySelectorAll('#nav a').forEach((a) => {
    if (a.getAttribute('data-route') === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

/** Sang trang khác: về đúng chỗ đang đọc, và đưa tiêu điểm vào nội dung mới. */
function route() {
  show();
  window.scrollTo(0, current === 'home' ? homeScroll : 0);
  main.focus({ preventScroll: true });
}

history.scrollRestoration = 'manual';
window.addEventListener('scroll', () => current === 'home' && (homeScroll = window.scrollY), { passive: true });
// Bấm tên trang thì về đầu trang chủ, kể cả khi đang ở sẵn trang chủ.
document.querySelector('.brand')?.addEventListener('click', () => window.scrollTo(0, (homeScroll = 0)));
// Link "bỏ qua" chỉ chuyển focus, không đổi địa chỉ (địa chỉ #... dùng cho trang bài).
document.getElementById('skip')?.addEventListener('click', (e) => {
  e.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', route);
initLang();
chrome();
show();
