/**
 * Bộ lọc bài ở trang chủ: theo dạng bài và theo cấp thi. Lựa chọn nằm trên địa chỉ (#/?dang=…&cap=…),
 * nên gửi link được và nút lùi của trình duyệt giữ được; không lưu gì trên máy người xem.
 * Logic thuần, không đụng DOM.
 */

/** @typedef {import('../problems/index.js').Problem} Problem */
/** @typedef {'tat-ca' | 'tro-choi' | 'bien-doi' | 'to-dem'} Kind */
/** @typedef {'tat-ca' | 'lop-9' | 'vao-10' | 'thpt'} Level */
/** @typedef {{ kind: Kind, level: Level }} Filter */

/** Giá trị trên địa chỉ của từng nhóm dạng bài, và trường type của các bài thuộc nhóm. @type {[Exclude<Kind, 'tat-ca'>, string[]][]} */
const KINDS = [
  ['tro-choi', ['Trò chơi']], // không dịch: giá trị của trường type
  ['bien-doi', ['Biến đổi']], // không dịch
  ['to-dem', ['Tô màu', 'Lan màu', 'Điền số', 'Đếm']], // không dịch
];

/** Cấp thi, đọc từ kì thi ở đầu id. @type {[Exclude<Level, 'tat-ca'>, RegExp][]} */
const LEVELS = [
  ['lop-9', /^hsg9-/],
  ['vao-10', /^ts10-/],
  ['thpt', /^(hsg1[012]|thpt)-/],
];

/** @type {readonly Kind[]} */
export const ALL_KINDS = ['tat-ca', ...KINDS.map(([k]) => k)];
/** @type {readonly Level[]} */
export const ALL_LEVELS = ['tat-ca', ...LEVELS.map(([l]) => l)];

/** Mọi nhóm dạng bài chứa bài này; đúng ra là một nhóm (tests/filter.test.js kiểm). @param {Problem} p */
export const kindsOf = (p) => KINDS.filter(([, types]) => types.includes(p.type)).map(([k]) => k);

/** Mọi cấp thi của bài này: một cấp với bài đề thi, không có với bài kinh điển. @param {Problem} p */
export const levelsOf = (p) => LEVELS.filter(([, start]) => start.test(p.id)).map(([l]) => l);

/** @param {Problem} p @param {Filter} f */
export const matches = (p, { kind, level }) => (kind === 'tat-ca' || kindsOf(p).includes(kind)) && (level === 'tat-ca' || levelsOf(p).includes(level));

/** Đang lọc, hay đang hiện mọi bài. @param {Filter} f */
export const isFiltering = (f) => f.kind !== 'tat-ca' || f.level !== 'tat-ca';

/**
 * Đọc bộ lọc từ phần # của địa chỉ. Không phải địa chỉ trang chủ thì trả về null; giá trị lạ thì coi như không lọc.
 * @param {string} hash @returns {Filter | null}
 */
export function readFilter(hash) {
  const m = hash.match(/^(?:#\/?(?:\?(.*))?)?$/);
  if (!m) return null;
  const q = new URLSearchParams(m[1] ?? '');
  return { kind: ALL_KINDS.find((k) => k === q.get('dang')) ?? 'tat-ca', level: ALL_LEVELS.find((l) => l === q.get('cap')) ?? 'tat-ca' };
}

/** Địa chỉ trang chủ với bộ lọc này. @param {Filter} f */
export function filterHash(f) {
  const q = new URLSearchParams();
  if (f.kind !== 'tat-ca') q.set('dang', f.kind);
  if (f.level !== 'tat-ca') q.set('cap', f.level);
  return isFiltering(f) ? `#/?${q}` : '#/';
}
