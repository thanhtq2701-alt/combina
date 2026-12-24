import { stonesSvg, triangle } from '../ui/boards.js';
import { mountPileProblem } from '../ui/pileProblem.js';

/** Ván lúc mở trang: thế thắng cho người đi trước (tests/problems.test.js kiểm). */
export const START = { kChoices: [1, 2, 3, 4, 5, 6], k: 3, n: 21 };

/** @type {import('./index.js').Problem} */
export default {
  id: 'mot-dong',
  kind: 'kinh-dien',
  status: 'da-duyet',
  type: 'Trò chơi',
  title: 'Bốc sỏi một đống',
  blurb: 'Mỗi lượt bốc từ 1 đến k viên. Ai bốc viên cuối thì thắng.',
  statement: `
Có n viên sỏi. Hai người thay phiên nhau bốc, mỗi lượt bốc từ 1 đến k viên. Ai bốc được viên cuối cùng thì thắng.

Với n và k nào thì người đi trước chắc thắng? Người đó phải chơi thế nào?`,
  solution: `
**Thế thua là khi số sỏi chia hết cho k + 1.**

- Còn 0 viên mà đến lượt mình: đối thủ vừa bốc viên cuối, mình thua.
- Số sỏi chia hết cho k + 1: bốc x viên (1 ≤ x ≤ k) thì còn lại một số không chia hết cho k + 1.
- Số sỏi chia k + 1 dư r (1 ≤ r ≤ k): bốc đúng r viên thì còn lại một bội của k + 1.

Vậy người đi trước thắng khi và chỉ khi n không chia hết cho k + 1. Cách chơi: lượt đầu bốc r viên (r là số dư của n khi chia cho k + 1). Sau đó, mỗi lần đối thủ bốc x viên thì mình bốc k + 1 − x viên. Sau mỗi lượt của mình, số sỏi còn lại luôn là bội của k + 1, và cuối cùng là 0.`,
  en: {
    type: 'Game',
    title: 'One pile of stones',
    blurb: 'Each turn take 1 to k stones. Whoever takes the last stone wins.',
    statement: `
There are n stones. Two players take turns; on each turn a player takes 1 to k stones. Whoever takes the last stone wins.

For which n and k can the first player force a win? How should they play?`,
    solution: `
**The losing positions are the multiples of k + 1.**

- If it is your turn and no stones are left, your opponent just took the last one: you lose.
- From a multiple of k + 1, taking x stones (1 ≤ x ≤ k) leaves a number that is not a multiple of k + 1.
- From a number with remainder r (1 ≤ r ≤ k) when divided by k + 1, taking exactly r stones leaves a multiple of k + 1.

So the first player wins exactly when n is not a multiple of k + 1. The strategy: first take r stones (r is the remainder of n divided by k + 1). After that, whenever the opponent takes x stones, take k + 1 − x. After each of your turns the number left is a multiple of k + 1, and in the end it is 0.`,
  },
  thumb: () => stonesSvg(15, 15, triangle, (i) => (i >= 12 ? 'take' : '')),
  mount: (root) => mountPileProblem(root, START),
};
