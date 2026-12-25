import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Match } from '../web/js/core/match.js';
import { Solver } from '../web/js/core/solver.js';
import { makeCandyGame } from '../web/js/games/candy.js';
import { cards, cardsStart } from '../web/js/games/cards.js';
import { chomp, chompStart } from '../web/js/games/chomp.js';
import { divisorGame } from '../web/js/games/divisor.js';
import { nim } from '../web/js/games/nim.js';
import { notebooks } from '../web/js/games/notebooks.js';
import { makePileGame, pileTable, range } from '../web/js/games/pile.js';
import { split } from '../web/js/games/split.js';
import { EN } from '../web/js/i18n/en.js';
import { glue } from '../web/js/lib/dom.js';
import { loc, setLang } from '../web/js/lib/i18n.js';
import { TRIAL } from '../web/js/pages/home.js';
import { SAMPLE } from '../web/js/pages/how.js';
import { START as CHOMP } from '../web/js/problems/chomp.js';
import { START as COINS } from '../web/js/problems/hsg9-lai-chau-2025-c5b.js';
import { START as SPLIT } from '../web/js/problems/hsg9-ninh-binh-2025-b5.js';
import { PROBLEMS, dotted, placeInEnglish, shortSource, sourceOf } from '../web/js/problems/index.js';
import { START as ONE_PILE } from '../web/js/problems/mot-dong.js';
import { START as NIM } from '../web/js/problems/nim.js';
import { START as HA_NOI } from '../web/js/problems/ts10-ha-noi-2021-c5.js';
import { START as DIVISOR } from '../web/js/problems/ts10-ha-noi-2022-c5.js';
import { START as HAI_PHONG } from '../web/js/problems/ts10-hai-phong-2017.js';
import { START as CARDS } from '../web/js/problems/thpt-binh-phuoc-2023-c4.js';
import { START as NOTEBOOKS } from '../web/js/problems/ts10-hue-2026-c5.js';
import { START as THAI_NGUYEN } from '../web/js/problems/ts10-thai-nguyen-2012-c3b.js';
import { pathToAllTails } from '../web/js/puzzles/coins.js';

afterEach(() => setLang('vi'));

/** Bốc S ở một đống n viên: người đi trước có chắc thắng không? @param {number[]} S @param {number} n */
const firstWins = (S, n) => new Solver(makePileGame({ S, misere: false })).wins(n);

describe('Ván lúc mở trang', () => {
  it('trò hai người nào cũng mở ở thế thắng cho người chơi, nên đi đúng là thắng', () => {
    assert.ok(firstWins(TRIAL.S, TRIAL.n), 'trang chủ');
    assert.ok(firstWins(range(1, ONE_PILE.k), ONE_PILE.n), 'bốc sỏi một đống');
    assert.ok(firstWins(HAI_PHONG.S, HAI_PHONG.n), 'Hải Phòng');
    assert.ok(firstWins(THAI_NGUYEN.S, THAI_NGUYEN.n), 'Thái Nguyên 2012');
    assert.ok(new Solver(makeCandyGame(HA_NOI.k)).wins({ n: HA_NOI.n, last: 0 }), 'Hà Nội 2021');
    for (const s of [DIVISOR.pair, ...DIVISOR.exam]) assert.ok(new Solver(divisorGame).wins(s), 'Hà Nội 2022');
    for (const s of Object.values(NOTEBOOKS.piles)) assert.ok(new Solver(notebooks).wins([...s]), 'Huế 2026, chuyên');
    assert.ok(new Solver(nim).wins(NIM), 'Nim');
    assert.ok(new Solver(chomp).wins(chompStart(CHOMP.rows, CHOMP.cols)), 'Chomp');
    assert.ok(new Solver(split).wins([SPLIT]), 'tách số');
    assert.ok(new Solver(cards).wins(cardsStart(CARDS.n)), 'trò chơi thẻ');
  });

  it('đồng xu: ván đầu lật hết được, bản thu nhỏ của đề thì không, giống 2025 đồng lật 10', () => {
    assert.ok(pathToAllTails(COINS.n, COINS.m));
    assert.equal(pathToAllTails(COINS.like.n, COINS.like.m), null);
    assert.equal(pathToAllTails(2025, 10), null);
  });
});

describe('Trang Máy nghĩ thế nào', () => {
  it('bốc 1 đến 3 viên: từ 0 đến 12, thế thua đúng là 0, 4, 8, 12', () => {
    assert.deepEqual(pileTable({ S: [1, 2, 3], misere: false }, 12).flatMap((win, n) => (win ? [] : [n])), [0, 4, 8, 12]);
  });

  it('ván mẫu đi hết sỏi, và nước sai đầu tiên đúng là nước được khoanh', () => {
    const game = makePileGame({ S: [1, 2, 3], misere: false });
    const match = new Match(game, new Solver(game), SAMPLE.start);
    SAMPLE.moves.forEach((m) => match.move(m));
    assert.ok(match.over);
    const a = match.analysis();
    assert.equal(a.plies.findIndex((p) => p.mark === 'sai'), SAMPLE.slip);
    assert.equal(a.firstMistake[match.human], SAMPLE.slip, 'nước sai là của người chơi');
    assert.equal(a.winner, 1);
  });

  it('trang nói mọi bài đề thi đã đối chiếu với bản scan: bài đã duyệt nào cũng phải đúng như vậy', () => {
    for (const p of PROBLEMS.filter((x) => x.status === 'da-duyet' && x.kind === 'de-thi')) assert.equal(p.source?.checked, 'ban-scan', p.id);
  });
});

describe('Nguồn đề', () => {
  const exams = PROBLEMS.filter((p) => p.kind === 'de-thi');
  const slug = (/** @type {string} */ s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, '-');

  it('tỉnh trên thẻ bài khớp với tên kì thi ở cả hai bản, và với id', () => {
    for (const p of exams) {
      assert.ok(p.source, p.id);
      assert.ok(p.source.exam.includes(p.source.place), p.id);
      assert.ok(p.en.source?.exam.includes(placeInEnglish(p.source.place)), `${p.id} (en)`);
      assert.ok(p.id.includes(`-${slug(p.source.place)}-`), p.id);
    }
  });

  it('năm học giống nhau ở hai bản, và id mang một trong hai năm đó', () => {
    for (const p of exams) {
      const years = p.source?.exam.match(/(\d{4})–(\d{4})/);
      assert.ok(years, p.id);
      assert.equal(Number(years[2]) - Number(years[1]), 1, p.id);
      assert.ok(p.en.source?.exam.includes(years[0]), `${p.id} (en)`);
      assert.ok([years[1], years[2]].includes(p.id.match(/-(\d{4})(-|$)/)?.[1] ?? ''), p.id);
    }
  });

  it('nguồn viết gọn trên thẻ bài', () => {
    const p = PROBLEMS.find((x) => x.id === 'hsg9-thanh-hoa-2025-c10');
    const nimProblem = PROBLEMS.find((x) => x.id === 'nim');
    assert.ok(p && nimProblem);
    const plain = (/** @type {string} */ s) => s.replaceAll('\u00a0', ' ').replaceAll('\u2060', '');
    assert.equal(plain(shortSource(p)), 'Thanh Hóa · 2025–2026 · Câu 10');
    assert.equal(shortSource(nimProblem), '');
    setLang('en');
    assert.equal(plain(shortSource(p)), 'Thanh Hoa · 2025–2026 · Question 10');
  });

  it('nối bằng dấu chấm giữa: năm học và số câu không bị tách đôi khi xuống dòng', () => {
    assert.equal(dotted(['Trò chơi', undefined, 'Lớp 9 · HSG cấp tỉnh']), 'Trò chơi\u00a0· Lớp\u00a09\u00a0· HSG cấp tỉnh');
    assert.equal(dotted(['Huế', '2025–2026', 'Câu 6']), 'Huế\u00a0· 2025\u2060–\u20602026\u00a0· Câu\u00a06');
  });
});

describe('Công thức trong câu', () => {
  it('công thức ngắn không bị tách đôi khi xuống dòng, chữ thường thì vẫn tách được', () => {
    assert.equal(glue('viết ab/(a + b + 1), với n ≥ 3'), 'viết ab/\u2060(a\u00a0+\u00a0b\u00a0+\u00a01), với n\u00a0≥\u00a03');
    assert.equal(glue('đổi màu: xanh → vàng → đỏ.'), 'đổi màu: xanh\u00a0→\u00a0vàng\u00a0→\u00a0đỏ.');
    assert.equal(glue('viết |a − b| lên bảng'), 'viết |a\u00a0−\u00a0b| lên bảng');
    assert.equal(glue('Với m + n = 2023, chuyển sang hộp i + 1.'), 'Với m\u00a0+\u00a0n\u00a0=\u00a02023, chuyển sang hộp i\u00a0+\u00a01.');
    assert.equal(glue('9 + 16 = 25'), '9 + 16\u00a0=\u00a025');
    const plain = 'Xoá a và b (hai số bất kì) rồi viết số mới';
    assert.equal(glue(plain), plain);
  });
});

describe('README', () => {
  it('mọi ảnh và file được nhắc tới đều có thật', () => {
    for (const file of ['README.md', 'README.vi.md']) {
      const text = readFileSync(file, 'utf8');
      const paths = [...text.matchAll(/(?:src|srcset)="([^":]+)"|\]\(([^):#]+)(?:#[^)]*)?\)/g)].map((m) => m[1] ?? m[2]);
      assert.ok(paths.length > 8, file);
      for (const path of paths) assert.ok(existsSync(path), `${file}: ${path}`);
    }
  });

  it('đoạn mã mẫu chạy được thật với bộ giải', () => {
    const sample = readFileSync('README.md', 'utf8').match(/```js\nconst takeOneToThree = ([\s\S]+?);\n```/)?.[1];
    assert.ok(sample);
    const solver = new Solver(new Function(`return ${sample}`)());
    for (let n = 0; n <= 40; n++) assert.equal(solver.wins(n), n % 4 !== 0, `n = ${n}`);
    assert.deepEqual(solver.winningMoves(15).map((k) => solver.game.describe(k, 15)), ['take 3']);
  });

  it('ba bài README khuyên thử trước là ba bài đầu trang chủ, và bài nháp đứng sau các bài đề thi đã duyệt', () => {
    for (const [file, lang] of [['README.md', 'en'], ['README.vi.md', 'vi']]) {
      const ids = [...readFileSync(file, 'utf8').matchAll(new RegExp(`^- \\*\\*\\[[^\\]]+\\]\\([^)]*lang=${lang}#/bai/([a-z0-9-]+)\\)`, 'gm'))].map((m) => m[1]);
      assert.deepEqual(ids, PROBLEMS.slice(0, 3).map((p) => p.id), file);
    }
    const exams = PROBLEMS.filter((p) => p.kind === 'de-thi').map((p) => p.status);
    assert.ok(exams.lastIndexOf('da-duyet') < exams.indexOf('nhap') || !exams.includes('nhap'));
  });

  const live = PROBLEMS.filter((p) => p.status === 'da-duyet');
  for (const [file, lang] of /** @type {const} */ ([['README.md', 'en'], ['README.vi.md', 'vi']]))
    it(`${file} dẫn tới đúng các bài đã duyệt, đúng tên và đúng nguồn`, () => {
      const text = readFileSync(file, 'utf8');
      const links = [...text.matchAll(new RegExp(`\\[([^\\]]+)\\]\\(https://combina-m17o\\.onrender\\.com/\\?lang=${lang}#/bai/([a-z0-9-]+)\\)(?: \\| ([^|]+) \\|)?`, 'g'))];
      assert.deepEqual([...new Set(links.map((m) => m[2]))].sort(), live.map((p) => p.id).sort());
      setLang(lang);
      const exams = live.filter((p) => p.source);
      assert.match(text, new RegExp(`<summary><b>[^<]*\\b${exams.length} `), 'số bài từ đề thi');
      for (const p of exams) {
        // Một bài có thể được nhắc nhiều lần: lần nào cũng đúng tên, và trong bảng bài thì có nguồn.
        const mine = links.filter((m) => m[2] === p.id);
        for (const [, title] of mine) assert.equal(title, loc(p, 'title'));
        const parts = [sourceOf(p)?.place ?? '', p.source?.exam.match(/\d{4}–\d{4}/)?.[0] ?? ''];
        assert.ok(mine.some(([, , , from]) => parts.every((part) => from?.includes(part))), `${p.id}: ${parts}`);
      }
    });
});

describe('Tên nút được nhắc trong lời giải', () => {
  /** @param {string} text */
  const quoted = (text) => [...text.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const labels = PROBLEMS.flatMap((p) => quoted(p.solution).filter((q) => q in EN).map((label) => ({ p, label })));

  it('nút nào được nhắc cũng có thật, và bản tiếng Anh nhắc đúng nút đó', () => {
    assert.ok(labels.length >= 8, 'tìm thấy các tên nút');
    for (const { p, label } of labels) assert.ok(quoted(p.en.solution).includes(EN[label]), `${p.id}: "${EN[label]}"`);
  });

  it('đoạn "Trên trang" chỉ nhắc nút có thật', () => {
    for (const p of PROBLEMS)
      for (const para of p.solution.split('\n').filter((x) => x.startsWith('Trên trang')))
        for (const label of quoted(para)) assert.ok(label in EN, `${p.id}: "${label}"`);
  });
});
