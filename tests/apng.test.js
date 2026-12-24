import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { animate, changed, decode } from '../tools/apng.js';

const [W, H] = [9, 7];

/** Một ảnh PNG tối giản (không nén lọc) từ các điểm ảnh RGB. @param {(x: number, y: number) => number[]} color */
function png(color) {
  const rows = Array.from({ length: H }, (_, y) => [0, ...Array.from({ length: W }, (_, x) => color(x, y)).flat()]);
  const chunk = (/** @type {string} */ type, /** @type {Buffer} */ data) => {
    const size = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    return Buffer.concat([size, Buffer.from(type, 'latin1'), data, Buffer.alloc(4)]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(W, 0);
  head.writeUInt32BE(H, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.from(rows.flat()))), chunk('IEND', Buffer.alloc(0))]);
}

/** Các khối của một file PNG. @param {Buffer} file */
function chunks(file) {
  const out = [];
  for (let at = 8; at < file.length; ) {
    const size = file.readUInt32BE(at);
    out.push({ type: file.toString('latin1', at + 4, at + 8), data: file.subarray(at + 8, at + 8 + size) });
    at += size + 12;
  }
  return out;
}

const gradient = png((x, y) => [x * 20, y * 30, x * y]);
const dotted = png((x, y) => (x >= 3 && x <= 5 && y === 2 ? [255, 0, 0] : [x * 20, y * 30, x * y]));

describe('Ảnh động cho README', () => {
  it('khung đầu nén xong giải ra đúng từng điểm ảnh', () => {
    assert.deepEqual(decode(animate([{ png: gradient, ms: 100 }])).data, decode(gradient).data);
  });

  it('khung sau chỉ lưu đúng vùng thay đổi', () => {
    assert.deepEqual(changed(decode(gradient), decode(dotted)), { x: 3, y: 2, w: 3, h: 1 });
    assert.equal(changed(decode(gradient), decode(gradient)), null);
    const controls = chunks(animate([{ png: gradient, ms: 100 }, { png: dotted, ms: 200 }])).filter((c) => c.type === 'fcTL');
    assert.deepEqual([1, 2, 3, 4].map((i) => controls[1].data.readUInt32BE(i * 4)), [3, 1, 3, 2]);
  });

  it('khung giống hệt khung trước thì cộng dồn thời gian, và số thứ tự chạy liên tục', () => {
    const all = chunks(animate([{ png: gradient, ms: 100 }, { png: gradient, ms: 150 }, { png: dotted, ms: 200 }, { png: gradient, ms: 50 }]));
    assert.equal(all.find((c) => c.type === 'acTL')?.data.readUInt32BE(0), 3);
    assert.equal(all.find((c) => c.type === 'fcTL')?.data.readUInt16BE(20), 250);
    assert.deepEqual(all.filter((c) => c.type === 'fcTL' || c.type === 'fdAT').map((c) => c.data.readUInt32BE(0)), [0, 1, 2, 3, 4]);
  });
});
