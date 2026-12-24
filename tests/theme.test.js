import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** @typedef {[number, number, number, number]} Rgba */

const css = readFileSync('web/css/tokens.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Các biến màu trong một khối :root. @param {string} block @returns {Record<string, string>} */
const vars = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6}|rgba\([^)]*\))\s*;/gi)].map((m) => [m[1], m[2]]));

const [lightBlock, darkBlock] = css.split('@media (prefers-color-scheme: dark)');
const light = vars(lightBlock);
/** Bản tối chỉ khai lại màu nào khác bản sáng. */
const dark = { ...light, ...vars(darkBlock) };

/** @param {string} c @returns {Rgba} */
function parse(c) {
  if (c.startsWith('#')) return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1];
  const [r, g, b, a] = c.slice(5, -1).split(',').map(Number);
  return [r, g, b, a];
}

/** @param {Rgba} c */
const luminance = ([r, g, b]) => {
  const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
};

/** Tỉ lệ tương phản theo WCAG; màu trong suốt thì trộn với nền trước. @param {string} front @param {string} back */
function contrast(front, back) {
  const [f, b] = [parse(front), parse(back)];
  const mixed = /** @type {Rgba} */ ([0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1));
  const [hi, lo] = [luminance(mixed), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Chữ trên nền: ít nhất 4,5 : 1. */
const TEXT = `
  ink/desk ink/sheet ink/well ink/accent-soft ink/sun-soft muted/desk muted/sheet muted/well muted/accent-soft
  accent/desk accent/sheet accent/accent-soft on-accent/accent on-accent/accent-hover pen/sheet
  win-ink/sheet win-ink/well win-ink/win-soft lose-ink/sheet lose-ink/well lose-ink/lose-soft lose-ink/accent-soft
  on-c0/c0 on-c1/c1 on-c2/c2 on-coin/coin on-tail/tail ink/hill`;

/** Đường viền, nét vẽ, hình: ít nhất 3 : 1 với nền của nó. */
const SHAPES = `
  edge/sheet edge/well accent/sheet accent/well lose/sheet lose/well lose/lose-soft lose/accent-soft pen/sheet pen/well
  sun-edge/sheet sun-edge/well sun-edge/sun-soft sun-edge/win-soft sun-edge/lose-soft accent/win-soft accent/lose-soft
  stone-edge/well candy-edge/well choc-edge/well poison-edge/well coin-edge/well tail-edge/well black/white c0/sheet c2/sheet`;

describe('Độ tương phản của màu', () => {
  for (const [theme, colors] of /** @type {const} */ ([['bản sáng', light], ['bản tối', dark]]))
    for (const [kind, pairs, least] of /** @type {const} */ ([['chữ', TEXT, 4.5], ['nét vẽ', SHAPES, 3]]))
      it(`${theme}: ${kind} đạt ít nhất ${least} : 1`, () => {
        const low = pairs
          .trim()
          .split(/\s+/)
          .map((pair) => {
            const [front, back] = pair.split('/');
            assert.ok(colors[front] && colors[back], `không có màu ${pair} trong tokens.css`);
            return { pair, ratio: contrast(colors[front], colors[back]) };
          })
          .filter((x) => x.ratio < least)
          .map((x) => `${x.pair} = ${x.ratio.toFixed(2)}`);
        assert.deepEqual(low, []);
      });
});
