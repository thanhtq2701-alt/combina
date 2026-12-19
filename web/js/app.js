import { PROBLEMS } from './problems/index.js';
import { clear, h, prose } from './lib/dom.js';

/** @typedef {import('./problems/index.js').Problem} Problem */

/** Biển dẫn về Thanh's City. Chỉ là link mở tab mới: không cookie, không lưu gì, không gọi mạng thêm. */
const CITY_SIGN = { name: "Trường học · Thanh's City", url: 'https://thanhcity.onrender.com/#truong-hoc' };

/** Bài nháp chỉ hiện khi chạy trên máy nhà. */
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const visible = PROBLEMS.filter((p) => p.status === 'da-duyet' || LOCAL);

const main = /** @type {HTMLElement} */ (document.getElementById('main'));

/** @param {Problem} p */
function card(p) {
  return h(
    'a',
    { class: 'card', href: `#/bai/${p.id}` },
    h('div', { class: 'thumb', 'aria-hidden': 'true' }, p.thumb()),
    h(
      'div',
      { class: 'card-body' },
      h('p', { class: 'kicker' }, p.type, p.grade ? ` · ${p.grade}` : '', p.status === 'nhap' ? h('span', { class: 'draft-tag' }, 'nháp') : null),
      h('h3', {}, p.title),
      h('p', {}, p.blurb),
      p.source ? h('p', { class: 'src' }, `${p.source.item}. ${p.source.exam}`) : null,
    ),
  );
}

function home() {
  document.title = 'Combina · Toán tổ hợp chơi được';
  const exam = visible.filter((p) => p.kind === 'de-thi');
  const classic = visible.filter((p) => p.kind === 'kinh-dien');
  clear(
    main,
    h(
      'section',
      { class: 'hero' },
      h('h1', {}, 'Toán tổ hợp, chơi được'),
      h(
        'p',
        {},
        'Bài cuối trong đề thi Toán thường là bài tổ hợp: trò chơi bốc sỏi, tô màu bảng, biến đổi theo luật. Ở đây bạn chơi thử từng bài. Máy biết thế nào thắng, thế nào thua, và chỉ ra nước sai đầu tiên của bạn.',
      ),
    ),
    exam.length ? h('h2', {}, 'Từ đề thi') : null,
    exam.length ? h('div', { class: 'grid' }, ...exam.map(card)) : null,
    h('h2', {}, 'Kinh điển'),
    h('div', { class: 'grid' }, ...classic.map(card)),
  );
}

/** @param {Problem} p */
function page(p) {
  document.title = `${p.title} · Combina`;
  const play = h('div', { class: 'play' });
  const src = p.source;
  clear(
    main,
    h('p', {}, h('a', { href: '#/', class: 'back' }, '← Tất cả bài')),
    p.status === 'nhap'
      ? h('p', { class: 'draft' }, 'Bản nháp, chưa duyệt: chỉ hiện trên máy nhà, không hiện trên trang thật.')
      : null,
    h('p', { class: 'kicker' }, p.type, p.grade ? ` · ${p.grade}` : ''),
    h('h1', {}, p.title),
    src
      ? h(
          'p',
          { class: 'src' },
          `Nguồn: ${src.item}, ${src.exam}. `,
          src.checked === 'ban-scan' ? 'Đã đối chiếu với đề gốc. ' : 'Mới đối chiếu với bản đánh máy lại, chưa xem đề gốc. ',
          h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer' }, 'Trang đã đối chiếu'),
          '. Đề dưới đây được viết lại, không chép nguyên văn.',
        )
      : null,
    h('section', { class: 'statement' }, h('h2', {}, 'Đề bài'), prose(p.statement)),
    h('section', {}, h('h2', {}, 'Thử'), play),
    h(
      'details',
      { class: 'solution' },
      h('summary', {}, p.kind === 'de-thi' ? 'Lời giải' : 'Toán đằng sau'),
      prose(p.solution),
      src?.note ? h('p', { class: 'src' }, `Ghi chú nguồn: ${src.note}`) : null,
    ),
  );
  p.mount(play);
}

function notFound() {
  document.title = 'Không tìm thấy bài · Combina';
  clear(
    main,
    h('h1', {}, 'Không tìm thấy bài này'),
    h('p', {}, 'Bài có thể đã đổi địa chỉ, hoặc đang chờ duyệt nên chưa hiện trên trang.'),
    h('p', {}, h('a', { href: '#/' }, '← Xem tất cả bài')),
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

const sign = document.getElementById('city-sign');
if (sign)
  clear(sign, 'Một công trình của ', h('a', { href: CITY_SIGN.url, target: '_blank', rel: 'noopener noreferrer' }, CITY_SIGN.name));

window.addEventListener('hashchange', route);
route();
