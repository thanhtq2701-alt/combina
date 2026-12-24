// Ghép nhiều ảnh PNG thành một ảnh PNG động (APNG), không cần gói ngoài.
// Mỗi khung hình chỉ lưu phần khác với khung trước, nên ảnh nhẹ mà vẫn đủ màu.
import { crc32, deflateSync, inflateSync } from 'node:zlib';

/** @typedef {{ width: number, height: number, bpp: number, data: Buffer }} Pixels bpp: số byte mỗi điểm ảnh (3 hoặc 4). */

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/** @param {number} a @param {number} b @param {number} c */
function paeth(a, b, c) {
  const p = a + b - c;
  const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

/** Đọc điểm ảnh từ một file PNG 8 bit không xen kẽ, như ảnh Chrome chụp. @param {Buffer} png @returns {Pixels} */
export function decode(png) {
  const [width, height, type] = [png.readUInt32BE(16), png.readUInt32BE(20), png[25]];
  if (png[24] !== 8 || (type !== 2 && type !== 6) || png[28] !== 0) throw new Error('Chỉ đọc được PNG 8 bit RGB hoặc RGBA');
  const bpp = type === 6 ? 4 : 3;
  const parts = [];
  for (let at = 8; at < png.length; ) {
    const size = png.readUInt32BE(at);
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(png.subarray(at + 8, at + 8 + size));
    at += size + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const line = width * bpp;
  const data = Buffer.alloc(line * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (line + 1)];
    for (let x = 0; x < line; x++) {
      const i = y * line + x;
      const left = x >= bpp ? data[i - bpp] : 0;
      const up = y ? data[i - line] : 0;
      const corner = x >= bpp && y ? data[i - line - bpp] : 0;
      const add = [0, left, up, (left + up) >> 1, paeth(left, up, corner)][filter];
      data[i] = raw[y * (line + 1) + 1 + x] + add;
    }
  }
  return { width, height, bpp, data };
}

/** Khung nhỏ nhất chứa mọi điểm khác nhau; null nếu hai ảnh giống hệt. @param {Pixels} a @param {Pixels} b */
export function changed(a, b) {
  let [x1, y1, x2, y2] = [a.width, a.height, -1, -1];
  for (let y = 0, i = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++, i += a.bpp)
      if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        y2 = y;
      }
  return x2 < 0 ? null : { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 };
}

/** Nén một vùng ảnh; mỗi dòng chọn bộ lọc cho tổng độ lệch nhỏ nhất. @param {Pixels} p @param {{ x: number, y: number, w: number, h: number }} box */
function compress(p, box) {
  const line = box.w * p.bpp;
  const rows = [];
  /** @type {Buffer} */
  let above = Buffer.alloc(line);
  for (let y = 0; y < box.h; y++) {
    const from = ((box.y + y) * p.width + box.x) * p.bpp;
    const cur = p.data.subarray(from, from + line);
    let best = Buffer.alloc(0);
    let least = Infinity;
    for (const filter of [1, 2, 4]) {
      const out = Buffer.alloc(line + 1);
      out[0] = filter;
      let sum = 0;
      for (let x = 0; x < line; x++) {
        const left = x >= p.bpp ? cur[x - p.bpp] : 0;
        const guess = filter === 1 ? left : filter === 2 ? above[x] : paeth(left, above[x], x >= p.bpp ? above[x - p.bpp] : 0);
        const v = (cur[x] - guess) & 255;
        out[x + 1] = v;
        sum += v < 128 ? v : 256 - v;
      }
      if (sum < least) [best, least] = [out, sum];
    }
    rows.push(best);
    above = cur;
  }
  return deflateSync(Buffer.concat(rows), { level: 9 });
}

/** @param {string} type @param {Buffer} data */
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/** @param {...number} values */
const u32 = (...values) => {
  const b = Buffer.alloc(values.length * 4);
  values.forEach((v, i) => b.writeUInt32BE(v, i * 4));
  return b;
};

/**
 * Ghép các ảnh cùng cỡ thành một APNG chạy lặp lại.
 * @param {{ png: Buffer, ms: number }[]} shots ms: thời gian hiện khung đó
 */
export function animate(shots) {
  /** Khung giống hệt khung trước thì cộng dồn thời gian. @type {{ box: { x: number, y: number, w: number, h: number }, data: Buffer, ms: number }[]} */
  const frames = [];
  /** @type {Pixels | null} */
  let last = null;
  let head = { width: 0, height: 0, bpp: 3 };
  for (const { png, ms } of shots) {
    const p = decode(png);
    if (last && (p.width !== last.width || p.height !== last.height)) throw new Error('Các khung hình phải cùng cỡ');
    const box = last ? changed(last, p) : { x: 0, y: 0, w: p.width, h: p.height };
    if (box) frames.push({ box, data: compress(p, box), ms });
    else frames[frames.length - 1].ms += ms;
    if (!last) head = p;
    last = p;
  }
  let seq = 0;
  const body = frames.flatMap(({ box, data, ms }, i) => {
    const delay = Buffer.alloc(6);
    delay.writeUInt16BE(Math.min(65535, Math.round(ms)), 0);
    delay.writeUInt16BE(1000, 2);
    const control = chunk('fcTL', Buffer.concat([u32(seq++, box.w, box.h, box.x, box.y), delay]));
    return [control, i ? chunk('fdAT', Buffer.concat([u32(seq++), data])) : chunk('IDAT', data)];
  });
  const ihdr = Buffer.concat([u32(head.width, head.height), Buffer.from([8, head.bpp === 4 ? 6 : 2, 0, 0, 0])]);
  return Buffer.concat([SIGNATURE, chunk('IHDR', ihdr), chunk('acTL', u32(frames.length, 0)), ...body, chunk('IEND', Buffer.alloc(0))]);
}
