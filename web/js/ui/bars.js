import { h } from '../lib/dom.js';

/**
 * Các thanh ngang để so độ lớn: tên bên trái, thanh ở giữa, con số bên phải.
 * @param {{ name: string, value: number }[]} rows
 */
export function barList(rows) {
  const top = Math.max(...rows.map((r) => r.value), 1);
  return h(
    'ul',
    { class: 'bars' },
    ...rows.map((r) => h('li', {}, h('span', { class: 'bar-name' }, r.name), h('span', { class: 'track' }, h('span', { class: 'bar', vars: { '--w': `${(100 * r.value) / top}%` } })), h('b', {}, r.value))),
  );
}
