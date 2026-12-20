import { PROBLEMS, sourceOf } from './problems/index.js';
import { clear, h, prose } from './lib/dom.js';
import { getLang, loc, setLang, tr } from './lib/i18n.js';

/** @typedef {import('./problems/index.js').Problem} Problem */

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

/** Ngôn ngữ lúc mở trang: ?lang=en|vi trên địa chỉ, rồi lựa chọn đã lưu, mặc định tiếng Việt. */
function initLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try {
    saved = localStorage.getItem(LANG_KEY);
  } catch {
    // Trình duyệt chặn lưu trữ: vẫn chạy, chỉ không nhớ lựa chọn.
  }
  setLang(fromUrl ?? saved ?? 'vi');
  if (fromUrl) saveLang();
}

function saveLang() {
  try {
    localStorage.setItem(LANG_KEY, getLang());
  } catch {
    // như trên
  }
}

/** Chữ cố định quanh trang (đầu trang, cuối trang), vẽ lại mỗi khi đổi ngôn ngữ. */
function chrome() {
  document.documentElement.lang = getLang();
  const set = (/** @type {string} */ id, /** @type {(string | Node)[]} */ ...kids) => {
    const el = document.getElementById(id);
    if (el) clear(el, ...kids);
  };
  set('skip', tr('Bỏ qua, tới nội dung'));
  set('tagline', tr('Toán tổ hợp chơi được'));
  set(
    'lang-switch',
    h(
      'button',
      {
        type: 'button',
        class: 'lang-btn',
        lang: getLang() === 'vi' ? 'en' : 'vi',
        'aria-label': getLang() === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt', // không dịch: tên ngôn ngữ viết bằng chính ngôn ngữ đó
        onclick: () => {
          setLang(getLang() === 'vi' ? 'en' : 'vi');
          saveLang();
          chrome();
          route();
        },
      },
      getLang() === 'vi' ? 'English' : 'Tiếng Việt', // không dịch: tên ngôn ngữ viết bằng chính ngôn ngữ đó
    ),
  );
  set('city-sign', h('a', { href: CITY_SIGN.url, target: '_blank', rel: 'noopener noreferrer' }, tr("Một công trình của Thanh's City · Trường học")));
  set(
    'city-links',
    tr("Trong Thanh's City còn có:"),
    ' ',
    ...CITY_LINKS.flatMap((link, index) => [
      index ? ' · ' : '',
      h('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, link.name),
    ]),
  );
  set('foot-note', tr('Đề thi được viết lại và ghi nguồn; lời giải do Combina tự viết.'));
}

/** @param {Problem} p */
function kicker(p) {
  return loc(p, 'grade') ? `${loc(p, 'type')} · ${loc(p, 'grade')}` : loc(p, 'type');
}

/** @param {Problem} p */
function card(p) {
  const src = sourceOf(p);
  return h(
    'a',
    { class: 'card', href: `#/bai/${p.id}` },
    h('div', { class: 'thumb', 'aria-hidden': 'true' }, p.thumb()),
    h(
      'div',
      { class: 'card-body' },
      h('p', { class: 'kicker' }, kicker(p), p.status === 'nhap' ? h('span', { class: 'draft-tag' }, tr('nháp')) : null),
      h('h3', {}, loc(p, 'title')),
      h('p', {}, loc(p, 'blurb')),
      src ? h('p', { class: 'src' }, `${src.item}. ${src.exam}`) : null,
    ),
  );
}

function home() {
  document.title = tr('Combina · Toán tổ hợp chơi được');
  const exam = visible.filter((p) => p.kind === 'de-thi');
  const classic = visible.filter((p) => p.kind === 'kinh-dien');
  clear(
    main,
    h(
      'section',
      { class: 'hero' },
      h('h1', {}, tr('Toán tổ hợp, chơi được')),
      h(
        'p',
        {},
        tr(
          'Bài cuối trong đề thi Toán thường là bài tổ hợp: trò chơi bốc sỏi, tô màu bảng, biến đổi theo luật. Ở đây bạn chơi thử từng bài. Máy biết thế nào thắng, thế nào thua, và chỉ ra nước sai đầu tiên của bạn.',
        ),
      ),
    ),
    exam.length ? h('h2', {}, tr('Từ đề thi')) : null,
    exam.length ? h('div', { class: 'grid' }, ...exam.map(card)) : null,
    h('h2', {}, tr('Kinh điển')),
    h('div', { class: 'grid' }, ...classic.map(card)),
  );
}

/** @param {Problem} p */
function page(p) {
  document.title = `${loc(p, 'title')} · Combina`;
  const play = h('div', { class: 'play' });
  const src = sourceOf(p);
  const note = src?.note;
  clear(
    main,
    h('p', {}, h('a', { href: '#/', class: 'back' }, tr('← Tất cả bài'))),
    p.status === 'nhap' ? h('p', { class: 'draft' }, tr('Bản nháp, chưa duyệt: chỉ hiện trên máy nhà, không hiện trên trang thật.')) : null,
    h('p', { class: 'kicker' }, kicker(p)),
    h('h1', {}, loc(p, 'title')),
    src
      ? h(
          'p',
          { class: 'src' },
          tr('Nguồn: {item}, {exam}.', { item: src.item, exam: src.exam }),
          ' ',
          src.checked === 'ban-scan' ? tr('Đã đối chiếu với đề gốc.') : tr('Mới đối chiếu với bản đánh máy lại, chưa xem đề gốc.'),
          ' ',
          h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, tr('Trang đã đối chiếu')),
          '. ',
          tr('Đề dưới đây được viết lại, không chép nguyên văn.'),
        )
      : null,
    h('section', { class: 'statement' }, h('h2', {}, tr('Đề bài')), prose(loc(p, 'statement'))),
    h('section', {}, h('h2', {}, tr('Thử')), play),
    h(
      'details',
      { class: 'solution' },
      h('summary', {}, p.kind === 'de-thi' ? tr('Lời giải') : tr('Toán đằng sau')),
      prose(loc(p, 'solution')),
      note ? h('p', { class: 'src' }, tr('Ghi chú nguồn: {note}', { note })) : null,
    ),
  );
  p.mount(play);
}

function notFound() {
  document.title = tr('Không tìm thấy bài · Combina');
  clear(
    main,
    h('h1', {}, tr('Không tìm thấy bài này')),
    h('p', {}, tr('Bài có thể đã đổi địa chỉ, hoặc đang chờ duyệt nên chưa hiện trên trang.')),
    h('p', {}, h('a', { href: '#/' }, tr('← Xem tất cả bài'))),
  );
}

function route() {
  const m = location.hash.match(/^#\/bai\/([a-z0-9-]+)$/);
  const p = m && visible.find((x) => x.id === m[1]);
  if (p) page(p);
  else if (m) notFound();
  else home();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

initLang();
chrome();
// Link "bỏ qua" chỉ chuyển focus, không đổi địa chỉ (địa chỉ #... dùng cho trang bài).
document.getElementById('skip')?.addEventListener('click', (e) => {
  e.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', route);
route();
