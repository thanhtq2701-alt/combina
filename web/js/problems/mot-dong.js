import { stonesSvg } from '../ui/boards.js';
import { mountPileProblem } from '../ui/pileProblem.js';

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
  thumb: () => stonesSvg(17),
  mount: (root) => mountPileProblem(root, { kChoices: [1, 2, 3, 4, 5, 6], k: 3, n: 21 }),
};
