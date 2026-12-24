import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { START } from '../web/js/problems/hsg12-gia-lai-2021-c5.js';
import { MAX_ROOMS, MIN_ROOMS, ONE_WAY_RING, allRooms, building, has, randomBuilding, resize, size, solveRooms, toggleWire, wiresOf } from '../web/js/puzzles/rooms.js';

/** @typedef {import('../web/js/puzzles/rooms.js').Building} Building */

/** Mọi cặp phòng; ordered: tính cả hai chiều. @param {number} n @param {boolean} [ordered] */
const pairs = (n, ordered = false) =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => /** @type {[number, number]} */ ([i, j])))
    .flat()
    .filter(([i, j]) => (ordered ? i !== j : i < j));

/** Mọi tòa nhà n phòng. @param {number} n @param {boolean} [oneWay] @returns {Generator<Building>} */
function* everyBuilding(n, oneWay = false) {
  const all = pairs(n, oneWay);
  for (let code = 0; code < 1 << all.length; code++) yield building(n, all.filter((_, k) => has(code, k)), oneWay);
}

/** Bấm lần lượt mọi phòng trong tập, từ lúc các đèn lit đang sáng. @param {Building} b @param {number} set @param {number} [lit] */
const run = (b, set, lit = 0) => b.reduce((now, change, i) => (has(set, i) ? now ^ change : now), lit);

/** Bộ số giả ngẫu nhiên, lần nào chạy cũng như nhau. @param {number} seed */
const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/**
 * Lời giải trên trang, làm đúng từng bước: tập phòng cần bấm để các phòng trong rooms đều đổi đèn.
 * @param {Building} b @param {number} rooms @returns {number}
 */
function byProof(b, rooms) {
  const inside = b.map((_, i) => i).filter((i) => has(rooms, i));
  if (inside.length === 1) return rooms;
  const change = (/** @type {number} */ set) => run(b, set) & rooms;
  /** @type {Map<number, number>} */
  const allBut = new Map();
  for (const i of inside) {
    const set = byProof(b, rooms & ~(1 << i));
    if (change(set) === rooms) return set;
    assert.equal(change(set), rooms & ~(1 << i), 'cách bấm Sᵢ đổi mọi phòng trừ phòng i');
    allBut.set(i, set);
  }
  let presses = 0;
  let dark = inside;
  if (inside.length % 2) {
    const v = inside.find((i) => size(b[i] & rooms & ~(1 << i)) % 2 === 0);
    assert.ok(v !== undefined, 'số phòng lẻ thì có phòng nối với một số chẵn phòng');
    presses = 1 << v;
    dark = inside.filter((i) => !has(b[v], i));
    assert.equal(dark.length % 2, 0, 'còn lại một số chẵn phòng tối');
  }
  for (const i of dark) presses ^= allBut.get(i) ?? 0;
  assert.equal(change(presses), rooms);
  return presses;
}

describe('Đèn trong tòa nhà (Gia Lai 2021–2022, lớp 12, Câu 5)', () => {
  it('dây hai chiều: mọi cách nối tới 6 phòng (33 867 cách) đều bật sáng hết được', () => {
    let checked = 0;
    for (let n = 1; n <= 6; n++)
      for (const b of everyBuilding(n)) {
        const set = solveRooms(b);
        if (set === null || run(b, set) !== allRooms(n)) assert.fail(`không sáng hết: ${b}`);
        checked++;
      }
    assert.equal(checked, 33867);
  });

  it('lời chứng minh quy nạp làm từng bước ra đúng cách bấm, với mọi cách nối tới 5 phòng', () => {
    for (let n = 1; n <= 5; n++) for (const b of everyBuilding(n)) assert.equal(run(b, byProof(b, allRooms(n))), allRooms(n));
    const random = dice(7);
    for (let n = 6; n <= MAX_ROOMS; n++)
      for (let t = 0; t < 10; t++) {
        const b = randomBuilding(n, random);
        assert.equal(run(b, byProof(b, allRooms(n))), allRooms(n));
      }
  });

  it('dây một chiều: 2 phòng luôn được, 3 phòng nối vòng tròn thì không', () => {
    for (const b of everyBuilding(2, true)) assert.notEqual(solveRooms(b), null);
    assert.equal(solveRooms(ONE_WAY_RING), null);
    assert.ok(ONE_WAY_RING.every((set) => size(set) === 2), 'mỗi lần bấm đổi đúng 2 đèn, nên số đèn sáng luôn chẵn');
    assert.equal([...everyBuilding(3, true)].filter((b) => solveRooms(b) === null).length, 8);
  });

  it('máy giải ra đúng số lần bấm ít nhất, từ bất kì lúc nào trong ván', () => {
    const random = dice(11);
    for (let n = MIN_ROOMS; n <= 7; n++)
      for (let t = 0; t < 4; t++) {
        const b = t ? randomBuilding(n, random) : building(n);
        // Loang từ lúc sáng hết: bấm lại là quay lui, nên khoảng cách hai chiều như nhau.
        const far = new Map([[allRooms(n), 0]]);
        for (const [lit, d] of far) for (const change of b) if (!far.has(lit ^ change)) far.set(lit ^ change, d + 1);
        for (let lit = 0; lit <= allRooms(n); lit++) {
          const set = solveRooms(b, lit);
          assert.equal(set === null ? undefined : size(set), far.get(lit));
          if (set !== null) assert.equal(run(b, set, lit), allRooms(n));
        }
      }
  });

  it('tòa nhà lúc mở trang: 6 phòng, cần 4 lần bấm và chỉ có một cách chọn phòng', () => {
    const b = building(START.n, START.wires);
    const ways = Array.from({ length: 1 << START.n }, (_, set) => set).filter((set) => run(b, set) === allRooms(START.n));
    assert.equal(ways.length, 1);
    assert.equal(size(ways[0]), 4);
    assert.equal(solveRooms(b), ways[0]);
  });

  it('nối, bỏ dây và đổi số phòng', () => {
    const b = building(4, [[0, 1], [1, 3]]);
    assert.deepEqual(wiresOf(b), [{ from: 0, to: 1, both: true }, { from: 1, to: 3, both: true }]);
    assert.deepEqual(toggleWire(b, 3, 1), building(4, [[0, 1]]));
    assert.deepEqual(toggleWire(b, 2, 0), building(4, [[0, 1], [1, 3], [0, 2]]));
    assert.deepEqual(resize(b, 3), building(3, [[0, 1]]));
    assert.deepEqual(resize(b, 5), building(5, [[0, 1], [1, 3]]));
    assert.deepEqual(wiresOf(ONE_WAY_RING).map((w) => [w.from, w.to, w.both]), [[0, 1, false], [1, 2, false], [2, 0, false]]);
    assert.deepEqual(toggleWire(ONE_WAY_RING, 1, 0), building(3, [[1, 2], [2, 0]], true), 'bấm vào dây một chiều là bỏ dây đó');
  });

  it('tòa nhà ngẫu nhiên: chỉ dây hai chiều, từ 3 phòng thì cần ít nhất 2 lần bấm, từ 4 phòng thì phòng nào cũng có dây', () => {
    const random = dice(5);
    for (let n = MIN_ROOMS; n <= MAX_ROOMS; n++)
      for (let t = 0; t < 30; t++) {
        const b = randomBuilding(n, random);
        assert.equal(b.length, n);
        assert.ok(wiresOf(b).every((w) => w.both));
        if (n >= 3) assert.ok(size(solveRooms(b) ?? 0) >= 2);
        if (n >= 4) assert.ok(b.every((set) => size(set) > 1));
      }
  });
});
