<div align="center">

<img src="web/favicon.svg" width="76" alt="">

# Combina

**Combinatorics you can play.**<br>
The closing problems of Vietnamese maths exams, turned into games and puzzles.<br>
The computer plays perfectly, then circles your first mistake in red.

**[▶ Play in English](https://combina-m17o.onrender.com/?lang=en)** &nbsp;·&nbsp; [Play in Vietnamese](https://combina-m17o.onrender.com/?lang=vi) &nbsp;·&nbsp; [README in Vietnamese](README.vi.md)

[![CI](https://github.com/thanhtq2701-alt/combina/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/thanhtq2701-alt/combina/actions/workflows/ci.yml)
[![Dependencies: 0](https://img.shields.io/badge/dependencies-0-12806f)](package.json)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-2459c5)](LICENSE)

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/images/play-dark-still.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/play-light-still.png">
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/play-dark.png">
  <img src="docs/images/play-light.png" width="560" alt="A short game with 15 stones. The player takes 1 stone when taking 3 was right, and loses. A chart then shows the win passing to the computer at move 3, and a red pen circles that move.">
</picture>

</div>

## Why

Maths exams in Vietnam often end with a combinatorics question: stones to take, a grid to colour, lamps to switch. On paper you can only write a proof. Here you play the question first, lose to a computer that never slips, and see exactly where the win got away.

- **It finds your first mistake.** Before every move, one of the two players can force a win. After the game a chart follows that advantage from move to move, and the red pen circles the move where you gave it away. You can play on from that exact position.
- **It is honest about lost games.** If you started in a losing position and the computer made no mistake, it tells you that nobody beats correct play from there, and offers to swap who starts.
- **It proves patterns.** From a small table of wins and losses it finds the period, shows why the pattern must repeat forever, and applies it far beyond the table, to n = 2025 for example.
- **It knows what is possible.** For puzzles it checks every case on small boards, gives the shortest solution, or explains why there is none.

Everything works in English and Vietnamese, on a phone, with a keyboard, in light and dark.

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/period-dark.png">
  <img src="docs/images/period-light.png" alt="A table of winning and losing positions for 0 to 43 stones, lined up in rows of 11 so that the losing positions form columns, followed by a short proof that the pattern repeats forever.">
</picture>
<br><b>A pattern with its proof.</b> Take 4, 5 or 7 stones; if you cannot move, you lose. The table repeats every 11 stones.
</td>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/grid-dark.png">
  <img src="docs/images/grid-light.png" alt="A 10 by 10 grid coloured red, yellow and blue with no rectangle whose four corners share a colour. The page gives it full marks.">
</picture>
<br><b>The exact boundary.</b> Three colours, and no rectangle with four corners of one colour. It can be done on 10×10. From 11×11 up, a counting argument rules it out.
</td>
</tr>
</table>

## Start with these three

- **[Candies: never repeat the last take](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2021-c5)**: a two-player game. Play the computer, lose, and see which move the red pen circles.
- **[Hunt the submarine](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-tp-ho-chi-minh-2025-c5)**: a search for a submarine you cannot see, hidden by a computer that always hides it as well as possible.
- **[Seven hexagons changing colour](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2023-b4)**: turn all seven white, then try the picture from the exam and find out why nobody can reach it.

## Beyond the exam

Trying every case on small boards shows whether the number in an exam question can be improved. For three problems it can. The site proves the stronger answer, and also proves that nothing better is possible:

| Problem | The exam asks for | Best possible |
|---|---|---|
| [Repeated numbers on a 20×20 grid](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-bac-ninh-2026-c5-2) | Some number appears at least 11 times | At least **20** times |
| [Coprime neighbours](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-lang-son-2025-c5) | Some number appears at least 11 times | At least **12** times |
| [Hunt the submarine](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-tp-ho-chi-minh-2025-c5) | 4 squares per turn catch it within 8 turns | Within **6** turns |

It also shows when a statement needs care. In [Light up the whole building](https://combina-m17o.onrender.com/?lang=en#/bai/hsg12-gia-lai-2021-c5), the exam does not say that links between rooms work both ways. With one-way links the claim can be false, and three rooms in a ring are enough to show it.

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/map-dark.png">
  <img src="docs/images/map-light.png" alt="A 20 by 20 grid of numbers coloured like a height map. The number 7, in yellow, is found in every row.">
</picture>
<br><b>Why some number appears 20 times.</b> Neighbours differ by at most 1, so no number can be skipped. In this grid, 7 turns up in every row.
</td>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hunt-dark.png">
  <img src="docs/images/hunt-light.png" alt="The submarine is caught in 5 turns when 4 were enough. Below, the three squares asked about on turn 1 are circled in red.">
</picture>
<br><b>Puzzles are marked too.</b> The submarine is caught, but one turn late. The red pen goes back to the first question that gained nothing.
</td>
</tr>
</table>

## Who made it

Combina is made by **Thanh Tran**, a grade 12 student (2026–2027) at Hanoi – Amsterdam High School for the Gifted, Vietnam. The aim is to make combinatorics approachable and lively, and to turn the way each problem is solved into a model you can play with, so that it is easier to learn and to remember.

Thanh had the idea, selected the problems, chose how difficult they should be and approved the approach of each solution. An AI assistant then wrote the code and drafted the text. Nothing has to be taken on trust: the answers and claims on the site are checked by the tests described [below](#under-the-hood).

## The problems

All 26 exam problems are playable, and so are three classics.

<details>
<summary><b>Show the 26 exam problems, with their sources</b></summary>
<br>

| Play | From | The question |
|---|---|---|
| [A 12×12 grid in three colours](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-thanh-hoa-2025-c10) | Thanh Hoa, 2025–2026, Question 10 | Are there always four squares of one colour at the corners of a rectangle? |
| [Red spreading on a 3×3 grid](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-can-tho-2026-c7) | Can Tho, 2025–2026, Question 7 | Red spreads to side neighbours. What is the fewest steps to fill the grid? |
| [Split numbers until only 1s and 2s remain](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-ninh-binh-2025-b5) | Ninh Binh, 2024–2025, Problem 5 | Who can force a win when the game starts from 2025? |
| [16 lamps in three colours](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-hue-2026-c6) | Hue, 2025–2026, Question 6 | A press changes a whole row and column. Can every lamp turn yellow? Can just one? |
| [Flip 10 of 2025 coins](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-lai-chau-2025-c5b) | Lai Chau, 2024–2025, Question 5b | Can all the coins ever show tails? |
| [The sign-flipping game](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-tuyen-quang-2026-c5) | Tuyen Quang, 2025–2026, Question 5 | Flip the signs of any row or column with a negative sum. Can this go on forever? |
| [Replace two numbers until one is left](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-thai-nguyen-2026-b6) | Thai Nguyen, 2025–2026, Problem 6 | Replace a and b with ab/(a + b + 1). Does the order change the last number? |
| [Replace two numbers by their difference](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-lang-son-2026-c5) | Lang Son, 2025–2026, Question 5 | Replace a and b with \|a − b\|. Why is the last number always odd? |
| [Colour the numbers, avoid square differences](https://combina-m17o.onrender.com/?lang=en#/bai/thpt-lam-dong-2026-c5) | Lam Dong, 2026–2027, Question 5 | Two numbers of one colour may not differ by 1, 4, 9, 16… How far can three colours go? |
| [Colour 21 squares black and white](https://combina-m17o.onrender.com/?lang=en#/bai/thpt-can-tho-2025-c5) | Can Tho, 2025–2026, Question 5 | No 2 black squares in a row, and no more than 2 white ones. How many colourings are there? |
| [The 99-card game](https://combina-m17o.onrender.com/?lang=en#/bai/thpt-binh-phuoc-2023-c4) | Binh Phuoc, 2023–2024, Question 4 | Each turn pick up two consecutive cards, keep one and drop the other. Hit the sum 101 and you lose. |
| [Red spreading on a 2026×2026 grid](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-gia-lai-2026-c5) | Gia Lai, 2025–2026, Question 5 | Red spreads by larger and smaller numbers. How few starting squares can turn the whole grid red? |
| [Repeated numbers on a 20×20 grid](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-bac-ninh-2026-c5-2) | Bac Ninh, 2025–2026, Part II, Question 5, part 2 | Neighbouring squares differ by at most 1. Can you keep every number from repeating too often? |
| [Candies: never repeat the last take](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2021-c5) | Hanoi, 2021–2022, Problem V | Take 1 to 5 candies per turn, but never the same number your opponent has just taken. |
| [Light up the whole building](https://combina-m17o.onrender.com/?lang=en#/bai/hsg12-gia-lai-2021-c5) | Gia Lai, 2021–2022, Question 5 | Pressing the switch in one room also changes the lamps in the rooms linked to it. Light every lamp, or link the rooms yourself. |
| [Subtract a divisor](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2022-c5) | Hanoi, 2022–2023, Problem V | Each turn, subtract from one of the two numbers a divisor of that number. Whoever cannot move loses. |
| [Swap the black and white balls](https://combina-m17o.onrender.com/?lang=en#/bai/thpt-ha-tinh-2022-b4) | Ha Tinh, 2022–2023, Problem 4 | A row of boxes: black balls on the left, white balls on the right. Each step picks a black and a white ball whose box numbers are both odd or both even, and moves the black one box right and the white one box left. Can the colours swap places? |
| [Ten digits on a 10×10 grid](https://combina-m17o.onrender.com/?lang=en#/bai/thpt-tien-giang-2024-b4) | Tien Giang, 2024–2025, Problem 4 | Write each digit exactly 10 times. How few different digits can the rows and columns contain? The playable grids are smaller, from 4×4 to 7×7. |
| [Coprime neighbours](https://combina-m17o.onrender.com/?lang=en#/bai/hsg9-lang-son-2025-c5) | Lang Son, 2024–2025, Question 5 | Fill a grid with numbers from 1 to 8 so that squares that touch hold coprime numbers. The exam asks for a proof that some number appears at least 11 times on an 8×8 grid; the best possible answer is 12. |
| [Piles of notebooks](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-hue-2026-c5) | Hue, 2026–2027, Question 5 | Each turn, remove some piles of notebooks, then split the same number of other piles in two. Whoever cannot move loses. |
| [Hunt the submarine](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-tp-ho-chi-minh-2025-c5) | Ho Chi Minh City, 2025–2026, Question 5 | A submarine hides on a 2×9 grid and moves one square per turn, while you ask about a few squares each turn. The exam asks for a proof that 4 squares per turn are enough to catch it within 8 turns; the best possible answer is 6. |
| [Eight boxes of marbles](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2022-c2-2) | Hanoi, 2022–2023, Question II, part 2 | Each time, put 1, 2, 3 and 3 marbles into any four of eight empty boxes. What is the fewest number of times until the boxes hold eight consecutive numbers? |
| [Three white neighbours](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2024-c4) | Hanoi, 2024–2025, Question IV | Every black square must share a side with at least three white ones. How many squares of a 2023×2023 grid can be black? The playable grids go from 3×3 to 7×7. |
| [32 pieces and the even rule](https://combina-m17o.onrender.com/?lang=en#/bai/thpt-nghe-an-2026-b7) | Nghe An, 2026–2027, Problem 7 | A piece may go only on a square whose row and column hold an even number of pieces in total. On an 8×8 board there is always room for 32 pieces. On a 7×7 board, how soon can you get stuck? |
| [The 3×3 magic square](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-tp-ho-chi-minh-2026-c5) | Ho Chi Minh City, 2026–2027, Question 5 | Fill in nine different numbers so that every row, column and diagonal has the same sum. Which sums are possible, and which can never work? |
| [Seven hexagons changing colour](https://combina-m17o.onrender.com/?lang=en#/bai/ts10-ha-noi-2023-b4) | Hanoi, 2023–2024, Problem 4 | Pressing a hexagon changes its colour and that of every hexagon sharing a side. Which pictures can be reached, and which never? |

</details>

The three classics: [one pile of stones](https://combina-m17o.onrender.com/?lang=en#/bai/mot-dong), [Nim](https://combina-m17o.onrender.com/?lang=en#/bai/nim) and [Chomp](https://combina-m17o.onrender.com/?lang=en#/bai/chomp).

The exam questions come from provincial and city contests for gifted students in lower secondary school (grade 9), from entrance exams for specialised high-school classes (Hanoi, Hue, Ho Chi Minh City), from a provincial contest for grade 12 (Gia Lai), and from high-school exams that select teams for the national olympiad (Lam Dong, Can Tho, Binh Phuoc, Ha Tinh, Tien Giang, Nghe An). Each one was checked against a scan of the official paper. The statements are rewritten and cited, and the solutions are written for this site, not copied.

## How the computer thinks

The site uses no machine learning, and nothing is guessed. Each two-player game is one small object:

```js
const takeOneToThree = {
  moves: (n) => [1, 2, 3].filter((k) => k <= n), // an empty list means the game is over
  play: (n, k) => n - k,
  key: String,
  moveKey: String,
  describe: (k) => `take ${k}`,
};
```

The solver, the game review and the whole interface are written once and work with any such object.

1. **Work backwards.** A position is winning if some move leaves the opponent in a losing one. [`solver.js`](web/js/core/solver.js) searches once and remembers every position.
2. **Find the first mistake.** With correct play the player who can force a win never changes. [`review.js`](web/js/core/review.js) walks through the finished game and marks each move where it did.
3. **Prove the period.** Whether n stones is a winning position depends only on the positions n − s, where s is an allowed move. So once a stretch as long as the largest move repeats, everything after it repeats too ([`pile.js`](web/js/games/pile.js)).
4. **Check the shortcuts.** Fast formulas, such as the XOR rule for Nim, are compared with a full search in the tests.
5. **Find the boundary.** For the colouring puzzle, a stored 10×10 grid shows that avoiding rectangles is possible, and counting same-colour pairs shows that from 11×11 up it is not ([`rectangle.js`](web/js/puzzles/rectangle.js)).

The site has an interactive version of this explanation: [How the computer thinks](https://combina-m17o.onrender.com/?lang=en#/may-nghi-the-nao).

## Under the hood

- **Plain JavaScript modules** with JSDoc types. No framework, no build step, no packages, for the site and for its tools.
- **Tested mathematics.** Rules and search never touch the page, so they run under `node --test`. Answers and claims made on the site are checked there by brute force.
- **Tested interface.** `npm run e2e` plays the real site in Chrome with a mouse, a keyboard and a finger. `npm run shot` captures every page in both languages, wide and narrow, light and dark, and fails on console errors, overflow, clipped text or small buttons. Both drive the browser directly through the DevTools protocol.
- **Accessible by design.** A grid is a single Tab stop with arrow keys inside, focus survives every redraw, and a test measures the contrast of text and shapes in both themes (WCAG AA).
- **Private.** No accounts, cookies or tracking, and nothing is loaded from other sites. A strict Content Security Policy enforces it. The browser stores one thing: the language you picked.

## Run it

You need Node 22 or later. There is nothing to install.

```sh
npm start         # http://localhost:8080
npm test          # rules, solvers, puzzles, translations, contrast, security
npm run e2e       # plays the site in Chrome or Edge
npm run shot      # captures every page into var/shots/ and checks the layout
npm run images    # rebuilds the images in this README from the site itself
```

## Project layout

```
web/                the whole site; this folder is what gets deployed
  js/core/          Game interface, solver, match, first-mistake review
  js/games/         rules of the two-player games: stones, Nim, Chomp, cards, candies…
  js/puzzles/       rules of the puzzles: colourings, lamps, magic squares, hexagons…
  js/ui/            boards, the shared game interface, charts, the red pen, keyboard support
  js/pages/         home, problem page, how the computer thinks, messages
  js/problems/      one file per problem; index.js is the catalogue
  js/lib/           safe DOM building, translation
  js/i18n/en.js     English text of the interface
  css/              tokens (colours, type), page, play area, boards
tests/              node --test
tools/              local server, browser driver, end-to-end checks, screenshots, images
docs/PROJECT.md     plan, sources and candidates (in Vietnamese)
```

**To add a problem**, create `web/js/problems/<id>.js` with its Vietnamese and English text, source, thumbnail and board, then import it in `index.js`. A new two-player game needs only the object shown above and a function that draws its board. The solver, hints, review and keyboard support come with it.

## Licence

Code: [Apache-2.0](LICENSE). Fonts: [Be Vietnam Pro](web/fonts/OFL-BeVietnamPro.txt) and [Barlow Condensed](web/fonts/OFL-BarlowCondensed.txt), SIL Open Font License 1.1.

Combina is The School in [Thanh's City](https://thanhcity.onrender.com/#truong-hoc), a small city of web projects.
