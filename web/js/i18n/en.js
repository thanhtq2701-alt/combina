/**
 * Bản tiếng Anh. Khoá là câu tiếng Việt đúng như trong tr(…); giữ nguyên các chỗ {tên}.
 * Tránh câu phụ thuộc số ít/số nhiều ("1 stones"): viết kiểu "Stones: {n}".
 * tests/i18n.test.js báo câu thiếu và câu thừa.
 */
/** @type {Record<string, string>} */
export const EN = {
  // Khung trang
  'Các trang': 'Pages',
  'Các bài': 'Problems',
  'Máy nghĩ thế nào': 'How the computer thinks',
  'Mã nguồn trên GitHub': 'Source code on GitHub',
  '{label}: bớt 1': '{label}: one less',
  '{label}: thêm 1': '{label}: one more',
  'Bỏ qua, tới nội dung': 'Skip to content',
  "Một công trình của Thanh's City · Trường học": "Part of Thanh's City · Trường học",
  "Trong Thanh's City còn có:": "Also in Thanh's City:",
  'Đề thi được viết lại và ghi nguồn; lời giải do Combina tự viết.': 'Exam problems are rewritten and cited; solutions are written by Combina.',
  'nháp': 'draft',
  'Combina · Toán tổ hợp chơi được': 'Combina · Playable combinatorics',
  'Toán tổ hợp, chơi được': 'Combinatorics you can play',
  'Từ đề thi': 'From real exams',
  'Kinh điển': 'Classics',
  '← Tất cả bài': '← All problems',
  'Bản nháp, chưa duyệt: chỉ hiện trên máy nhà, không hiện trên trang thật.': 'Draft, not yet approved: shown only on a local machine, not on the live site.',
  'Đã đối chiếu với đề gốc.': 'Checked against the original paper.',
  'Mới đối chiếu với bản đánh máy lại, chưa xem đề gốc.': 'Checked only against a retyped copy, not the original paper yet.',
  'Trang đã đối chiếu': 'Source page',
  'Đề bài': 'Problem',
  'Lời giải': 'Solution',
  'Toán đằng sau': 'The maths behind it',
  'Ghi chú nguồn: {note}': 'Source note: {note}',
  'Không tìm thấy bài này': 'Problem not found',
  'Bài có thể đã đổi địa chỉ, hoặc đang chờ duyệt nên chưa hiện trên trang.': 'It may have moved, or it is still waiting for approval and not shown yet.',

  // Mô tả nước đi
  'ăn ô hàng {r}, cột {c}': 'bite at row {r}, column {c}',
  'bốc {take} viên ở đống {pile} (còn {left})': 'take {take} from pile {pile} ({left} left)',
  'bốc {n} viên': 'take {n}',

  // Một đống, Nim, Chomp
  'Thanh {rows}×{cols}': 'Bar {rows}×{cols}',
  'Các đống còn {list}': 'Piles left: {list}',
  'Các đống {list}': 'Piles {list}',
  '{a} đến {b}': '{a} to {b}',
  '{n} viên, mỗi lượt bốc {moves}': 'Stones: {n}, take {moves} per turn',
  'Số hàng': 'Rows',
  'Số cột': 'Columns',
  'Còn {n} ô': 'Squares left: {n}',
  'Đống {i}': 'Pile {i}',
  'Số viên đống {i}': 'Stones in pile {i}',
  'Thêm đống': 'Add a pile',
  'Bớt đống': 'Remove a pile',
  '{n} viên sỏi': 'Stones: {n}',
  'Bốc {n}': 'Take {n}',
  '{n} viên (hình chỉ vẽ {max} viên)': 'Stones: {n} (only {max} drawn)',
  'Các đống sỏi': 'Piles of stones',
  'Đống {i}: {n}': 'Pile {i}: {n}',
  'Bốc {take} viên ở đống {pile}': 'Take {take} from pile {pile}',
  'Thanh sô-cô-la': 'Chocolate bar',
  'Ăn ô hàng {r}, cột {c}': 'Bite at row {r}, column {c}',
  'Bốc nhiều nhất': 'Most stones per turn',
  'Mỗi lượt bốc từ 1 đến': 'Each turn take 1 to',
  'Số viên lúc đầu': 'Stones at start',
  'Bảng thắng/thua': 'Win/lose table',
  'Còn {n} viên': 'Stones left: {n}',

  // Bảng thắng/thua
  'Máy tính thế của mọi số viên từ 0 đến {N}. Bạn thấy quy luật gì không?':
    'The computer worked out every number of stones from 0 to {N}. Can you see a pattern?',
  'Hiện quy luật': 'Show the pattern',
  'Áp vào số bất kì, n =': 'Apply it to any number, n =',
  'Bảng thắng thua từ 0 đến {N}: thế thua ở n = {list}': 'Win/lose table from 0 to {N}: losing positions at n = {list}',
  T: 'W',
  B: 'L',
  'thế thắng: người đến lượt có cách chắc thắng.': 'winning position: the player to move can force a win.',
  'thế thua (bại): đi kiểu gì, đối thủ đi đúng vẫn thắng.': 'losing position: whatever you do, an opponent who plays right still wins.',
  'Máy chưa tìm thấy chu kì trong 4000 số đầu.': 'The computer found no period in the first 4000 numbers.',
  'Bảng lặp lại với chu kì {p} kể từ n = {pre}.': 'The table repeats with period {p} from n = {pre} on.',
  'Bảng lặp lại với chu kì {p}.': 'The table repeats with period {p}.',
  'Trong một chu kì, thế thua là n ≡ {list} (mod {p}).': 'Within one period, the losing positions are n ≡ {list} (mod {p}).',
  'Vì sao chắc chắn lặp mãi: thế ở n chỉ phụ thuộc vào các thế n − s với s là số viên được bốc, mà s lớn nhất là {w}. Máy đã kiểm {w} ô liên tiếp, từ n = {a} đến n = {b}, trùng với {w} ô bắt đầu từ n = {c}. Ô kế tiếp ở hai chỗ được tính từ những ô giống hệt nhau nên cũng giống nhau, và cứ thế mãi.':
    'Why it surely repeats forever: the position at n depends only on the positions n − s, where s is a number of stones you may take, and the largest s is {w}. The computer checked {w} squares in a row, from n = {a} to n = {b}, and they match the {w} squares starting at n = {c}. The next square in both places is computed from identical squares, so it is identical too, and so on forever.',
  'thế thắng cho người đi trước.': 'a winning position for the first player.',
  'thế thua cho người đi trước, tức là người đi sau thắng.': 'a losing position for the first player, so the second player wins.',
  'n = {n}: {n} ứng với ô {r} trong bảng (cách nhau một bội của {p}), {verdict}': 'n = {n}: {n} matches square {r} in the table (they differ by a multiple of {p}): {verdict}',
  'n = {n}: {verdict}': 'n = {n}: {verdict}',
  'Số viên sỏi': 'Number of stones',

  // Giao diện chơi chung
  'Đi trước': 'First move',
  'Mức': 'Level',
  'Chế độ': 'Mode',
  'Đổi cài đặt': 'Change settings',
  'Bạn đi trước': 'You move first',
  'Máy đi trước': 'Computer moves first',
  'Máy mức khó': 'Hard level',
  'Máy mức dễ': 'Easy level',
  'Lùi một nước': 'Undo a move',
  '{name} vừa {move}.': 'Last move, {name}: {move}.',
  'Bạn': 'You',
  'Máy': 'Computer',
  'Người {n}': 'Player {n}',
  ' hoặc ': ' or ',
  'Khó': 'Hard',
  'Dễ': 'Easy',
  'Đấu với máy': 'Against the computer',
  'Hai người': 'Two players',
  'Ván mới': 'New game',
  'Gợi ý': 'Hint',
  'Hết ván.': 'Game over.',
  'Máy đang nghĩ…': 'The computer is thinking…',
  'Lượt của bạn.': 'Your turn.',
  'Lượt của {name}.': "{name}'s turn.",
  'Thế này thắng cho người đến lượt. Nước đúng: {moves}.': 'This position is winning for the player to move. Right move: {moves}.',
  'Thế này thua cho người đến lượt: đi nước nào thì đối thủ đi đúng vẫn thắng.': 'This position is losing for the player to move: whatever you play, an opponent who plays right still wins.',
  'Ở nước {i}, máy chọn {move}, trong khi nên {better}. Nước sai đó đã cho bạn cơ hội thắng.': 'On move {i} the computer chose to {move}; the right move was to {better}. That mistake gave you a chance to win.',
  'Bạn thắng. Chúc mừng!': 'You win. Congratulations!',
  'Từ thế xuất phát bạn đã nắm thế thắng, và bạn giữ được nó đến cuối.': 'You had a winning position from the start, and you kept it to the end.',
  'Máy thắng.': 'The computer wins.',
  'Nước sai đầu tiên của bạn là nước {i}: bạn chọn {move}, trong khi nên {better}.': 'Your first mistake was move {i}: you chose to {move}; the right move was to {better}.',
  'Máy thắng, nhưng bạn không đi sai nước nào.': 'The computer wins, but you made no mistakes.',
  'Thế xuất phát đã là thế thua cho người đi trước, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.':
    'The starting position was already lost for the first player, and the computer played every move right. From here nobody can beat an opponent who plays right.',
  'Thế xuất phát đã là thế thua cho người đi sau, và máy đi đúng hết. Từ thế này không ai thắng được người đi đúng.':
    'The starting position was already lost for the second player, and the computer played every move right. From here nobody can beat an opponent who plays right.',
  '{name} thắng.': '{name} wins.',
  '{name} không đi sai nước nào.': '{name} made no mistakes.',
  'Nước sai đầu tiên của {name}: nước {i}, chọn {move}; nên {better}.': "{name}'s first mistake: move {i}, chose to {move}; the right move was to {better}.",
  'Xem lại ván': 'Game review',
  'đúng': 'right',
  'sai': 'mistake',
  'Trước nước {i}.': 'Before move {i}.',
  'Thử một nước của đối thủ': "Try an opponent's move",
  'Bạn đi thay {opp}: bấm một nước bất kì, máy sẽ đáp thay {me}.': 'You move for {opp}: click any move, and the computer will reply for {me}.',
  'Đối thủ chọn {move}.': 'The opponent chose to {move}.',
  'Hết nước đi.': 'No moves left.',
  'Máy đáp: {move}, lại đưa đối thủ vào thế thua.': 'The computer replies: {move}, and the opponent is in a losing position again.',
  'Quay lại': 'Back',

  // Tô ba màu
  'Tô kín bảng, tránh bốn ô cùng màu ở bốn góc một hình chữ nhật.': 'Colour the whole grid with no rectangle whose four corners share a colour.',
  'Đã tô {k}/{all} ô.': 'Coloured: {k}/{all} squares.',
  'Có hình chữ nhật bốn góc cùng màu.': 'There is a rectangle with four corners of one colour.',
  'Số hình: {n}, đang khoanh hình thứ {i}.': 'Rectangles: {n}. Outlining number {i}.',
  'Có ít nhất 500 hình, đang khoanh hình thứ {i}.': 'At least 500 rectangles. Outlining number {i}.',
  'Thử bảng lớn hơn: tránh được tới cỡ nào?': 'Full marks. Now try a bigger grid: how far can you go?',
  'Đây là bảng vuông lớn nhất còn tô tránh được.': 'Full marks: no larger square grid can be coloured like this.',
  'Máy tô tránh': 'Let the computer colour it',
  'Một cách tô bảng {n}×{n} không có hình chữ nhật nào cùng màu. Bấm lần nữa để xem cách khác.':
    'A colouring of the {n}×{n} grid with no one-colour rectangle. Press again for a different one.',
  'Không có cách nào: với bảng {n}×{n}, đếm số cặp ô cùng màu cho thấy luôn có hình chữ nhật cùng màu. Bấm "Đếm cặp cùng màu" để xem.':
    'There is no way: on the {n}×{n} grid, counting same-colour pairs shows that a one-colour rectangle always exists. Press "Count same-colour pairs" to see why.',
  'Đếm cặp cùng màu': 'Count same-colour pairs',
  'Hai ô cùng màu trong một cột nằm trên một cặp hàng. Bảng chỉ có {rp} cặp hàng, nên màu nào có nhiều hơn {rp} cặp như vậy thì có hai cặp trùng hàng. Bốn ô đó là bốn góc một hình chữ nhật.':
    'Two same-colour squares in a column sit on a pair of rows. The grid has only {rp} pairs of rows, so a colour with more than {rp} such pairs has two on the same rows. Those four squares are the corners of a rectangle.',
  '{rp} cặp hàng': '{rp} pairs of rows',
  'Khi tô kín bảng {n}×{n}, có một màu chiếm ít nhất {T} ô, nên màu đó có ít nhất {mp} cặp cùng cột.':
    'When the {n}×{n} grid is full, some colour covers at least {T} squares, so it has at least {mp} same-column pairs.',
  '{sizes}: cách đếm này không cấm được, và đúng là vẫn tô tránh được.':
    '{sizes}: this count does not rule it out, and indeed such a colouring exists.',
  'Đỏ': 'Red',
  'Đ': 'R',
  'Vàng': 'Yellow',
  V: 'Y',
  'Xanh': 'Blue',
  X: 'B',
  'Bảng {rows}×{cols}': 'Grid {rows}×{cols}',
  'Ô hàng {r}, cột {c}: {color}': 'Row {r}, column {c}: {color}',
  'chưa tô': 'blank',
  'Kích thước bảng': 'Grid size',
  'Bảng': 'Grid',
  'Màu đang tô': 'Paint colour',
  'Tô ngẫu nhiên': 'Random colouring',
  'Xoá': 'Clear',
  'Hình tiếp': 'Next one',
  'Tô kín bảng mà không có hình chữ nhật cùng màu nào!': 'The whole grid is coloured with no one-colour rectangle!',
  '{sizes}: luôn có hình chữ nhật, tô kiểu gì cũng vậy.': '{sizes}: there is always a rectangle, however you colour.',

  // Lan màu
  'Bấm chọn các ô ban đầu: {k}/{m}.': 'Pick the starting squares: {k}/{m}.',
  'Màu đỏ lan sang ô chung cạnh. Chọn sao cho cả bảng đỏ nhanh nhất.':
    'Red spreads to squares that share a side. Choose them so that the grid turns red as fast as possible.',
  'Còn cách chọn nhanh hơn.': 'A faster choice exists.',
  'Không cách chọn nào nhanh hơn.': 'Full marks: no choice is faster.',
  'Kết quả vét cạn': 'Every case, checked',
  'Số cách chọn ứng với mỗi giá trị của k:': 'Number of ways for each value of k:',
  'Ô hàng {r}, cột {c}, đang chọn': 'Row {r}, column {c}, selected',
  'Ô hàng {r}, cột {c}': 'Row {r}, column {c}',
  'Ô hàng {r}, cột {c}: đỏ ở bước {k}': 'Row {r}, column {c}: red at step {k}',
  'Số ô ban đầu': 'Starting squares',
  'Chạy': 'Run',
  'Làm lại': 'Reset',
  'Máy vét cạn': 'Check every case',
  'Cả bảng đỏ sau k = {k} bước.': 'The whole grid is red after k = {k} steps.',
  'Bước {s}…': 'Step {s}…',
  'Có {total} cách chọn {m} ô ban đầu trên bảng {n}×{n}. Số bước nhỏ nhất là k = {best}.': 'Ways to pick {m} starting squares on the {n}×{n} grid: {total}. Fewest steps: k = {best}.',
  'Xem một cách tốt nhất': 'Show a best choice',

  // Tách số
  'Bắt đầu từ số {n}': 'Starting from {n}',
  'Mỗi ô là một số lúc đầu, từ 3 đến 20: ai thắng nếu cả hai đi đúng?':
    'Each square is a starting number from 3 to 20: who wins if both sides play right?',
  'tách {v} thành {a} và {b}': 'split {v} into {a} and {b}',
  '{moves} (số nước đúng khác: {n})': '{moves} (other right moves: {n})',
  'Các số trên bảng': 'Numbers on the board',
  'Số lúc đầu': 'Starting number',
  'Còn {n} số lớn hơn 2': 'Numbers above 2: {n}',

  // Bảng đèn
  'Số lần bấm: {n}.': 'Presses: {n}.',
  'Bấm một ô để đổi màu cả hàng và cột của nó: xanh → vàng → đỏ → xanh.':
    'Press a square to change its whole row and column: blue → yellow → red → blue.',
  'Còn cách ít lần bấm hơn.': 'It can be done with fewer presses.',
  'Không thể ít lần bấm hơn.': 'Full marks: it cannot be done with fewer presses.',
  'Bảng đèn 4×4': '4×4 lamp grid',
  'Đèn hàng {r}, cột {c}: {color}': 'Lamp in row {r}, column {c}: {color}',
  'Đèn hàng {r}, cột {c}: {color}. Số lần nên bấm: {n}': 'Lamp in row {r}, column {c}: {color}. Presses needed: {n}',
  'Hiện số dư hàng, cột': 'Show row and column remainders',
  'Đích': 'Goal',
  'Cả 16 đèn vàng': 'All 16 yellow',
  'Chỉ đèn góc': 'Corner lamp only',
  'Máy giải': 'Ask the computer',
  'Từ đây cần ít nhất {n} lần bấm. Bấm các ô viền đậm, đúng số lần ghi trên ô, thứ tự nào cũng được.':
    'Fewest presses from here: {n}. Press the outlined squares as many times as shown on each, in any order.',
  'Không tới được đích: mỗi lần bấm, số dư của mọi hàng cùng tăng 1 (chia 3 lấy dư), nên các hàng luôn có số dư bằng nhau. Ở đích thì chúng không bằng nhau.':
    'The goal cannot be reached: each press raises the remainder of every row by 1 (mod 3), so the rows always have equal remainders. In the goal they are not equal.',
  'Tới đích! Số lần bấm: {n}.': 'Goal reached! Presses: {n}.',
  'Số ở rìa: tính xanh = 0, vàng = 1, đỏ = 2, cộng theo hàng hoặc cột rồi chia 3 lấy dư.':
    'Numbers on the edges: count blue = 0, yellow = 1, red = 2, add along the row or column, and take the remainder on division by 3.',

  // Đổi dấu
  'Số bước: {n}.': 'Steps: {n}.',
  'Bấm một tổng âm ở rìa để đổi dấu cả hàng hoặc cột đó. Thử kết thúc thật nhanh, rồi thử kéo thật dài.':
    'Press a negative sum on the edge to flip that whole row or column. Try to finish fast, then try to make it last.',
  'Không thể dừng sớm hơn.': 'Full marks: it cannot stop any sooner.',
  'Không thể kéo dài hơn.': 'Full marks: it cannot last any longer.',
  'Từ cùng bảng này còn cách dừng sớm hơn, và cả cách kéo dài hơn.': 'From the same grid it can stop sooner, and it can also last longer.',
  'Tổng cả bảng sau từng bước': 'Grid total after each step',
  'Tổng cả bảng qua từng bước: {list}. Trần: {max}.': 'Grid total step by step: {list}. Ceiling: {max}.',
  'Trần: {max}': 'Ceiling: {max}',
  'Bước {i}: tổng {s}': 'Step {i}: total {s}',
  'Bảng khác': 'New grid',
  'Hiện tổng cả bảng': 'Show the grid total',
  'Máy xét hết': 'Check every case',
  'Từ đây, đi cách nào cũng phải dừng: ít nhất {min} bước, nhiều nhất {max} bước. Tổng viền đậm là bước đầu của một cách nhanh nhất.':
    'From here every way must stop. Fewest steps: {min}. Most steps: {max}. The outlined sum is the first step of a fastest way.',
  'Không còn hàng hay cột nào có tổng âm.': 'No row or column has a negative sum any more.',
  'Hàng {i}, tổng {s}: đổi dấu': 'Row {i}, sum {s}: flip signs',
  'Cột {i}, tổng {s}: đổi dấu': 'Column {i}, sum {s}: flip signs',
  'Máy gợi ý bước này.': 'The computer suggests this step.',
  'Dừng sau {n} bước: mọi hàng, mọi cột đều có tổng không âm.': 'Stopped. Steps: {n}. Every row and column has a non-negative sum.',
  'Tổng cả bảng qua từng bước: {list}. Tổng này không thể vượt quá {max}, là tổng các số khi bỏ hết dấu trừ.':
    'Grid total step by step: {list}. It can never be more than {max}, the total with every minus sign removed.',

  // Thay hai số
  'Thử nhiều thứ tự khác nhau: bạn có làm cho số cuối cùng khác đi được không?':
    'Try different orders: can you make the last number come out different?',
  'Các số từ 1 đến': 'Numbers from 1 to',
  'Chơi lại': 'Play again',
  'Lùi một bước': 'Undo',
  'Hiện 1 + 1/x': 'Show 1 + 1/x',
  'Bấm hai số để thay chúng bằng ab/(a + b + 1).': 'Press two numbers to replace them with ab/(a + b + 1).',
  'Đang chọn {a}. Bấm số thứ hai.': 'Picked {a}. Press the second number.',
  'Vừa thay {a} và {b} bằng {c}.': 'Replaced {a} and {b} with {c}.',
  'Số cuối cùng là {x}.': 'The last number is {x}.',
  'Số nhỏ bên dưới là 1 + 1/x. Tích của các số nhỏ này bằng {p}.': 'The small number below each one is 1 + 1/x. The product of these small numbers is {p}.',
  'Các số cần tô màu': 'Numbers to colour',
  'Số {n}: {color}': 'Number {n}: {color}',
  'Số màu': 'Colours',
  'Hiện màu còn dùng được': 'Show colours still allowed',
  'Máy xem giúp': 'Check my colouring',
  'Máy tô tiếp': 'Let the computer continue',
  'Tô màu các số từ 1 trở đi, càng xa càng tốt.': 'Colour the numbers from 1 upwards, as far as you can.',
  'Bấm một số để đổi màu. Hai số cùng màu không được hơn kém nhau một số chính phương: 1, 4, 9, 16, 25.':
    'Press a number to change its colour. Two numbers of one colour may not differ by a perfect square: 1, 4, 9, 16, 25.',
  'Đã tô liền từ 1 đến {m}.': 'Coloured without a gap: 1 to {m}.',
  'Đã tô từ 1 đến {m}, xa nhất có thể!': 'Coloured from 1 to {m}, as far as possible!',
  '{a} và {b} cùng màu mà hơn kém nhau {d} = {r}².': '{a} and {b} share a colour but differ by {d} = {r}².',
  'Điểm tối đa: không cách tô nào đi xa hơn.': 'Full marks: no colouring goes further.',
  'Số tô sai đường đầu tiên là {at}. Trước đó còn tô được tới {before}; tô {at} màu này thì xa nhất chỉ tới {after}.':
    'The first number that went wrong is {at}. Before it you could still reach {before}; with this colour on {at}, the furthest is {after}.',
  'Đã xa nhất rồi: máy thử hết mọi cách, không cách nào tô được tới {n}.': 'This is the furthest: the computer tried every way, and none reaches {n}.',
  'Các số từ 1 đến {m} chưa sai đường: từ đó vẫn tô được tới {best}.': 'Nothing wrong from 1 to {m}: from there you can still reach {best}.',
  'Hãy tô từ số 1 và không bỏ cách, máy mới xem được.': 'Colour from 1 without gaps, so that the computer can check.',
  'Máy giữ màu các số từ 1 đến {keep} rồi tô tiếp tới {best}. Không cách nào tô được tới {n}.':
    'The computer kept your colours from 1 to {keep} and continued to {best}. No colouring reaches {n}.',
  'Một cách tô tới {best}. Máy thử hết mọi cách, không cách nào tô được tới {n}.': 'A colouring up to {best}. The computer tried every way, and none reaches {n}.',
  'Bấm hai số a, b để thay chúng bằng |a − b|.': 'Press two numbers a, b to replace them with |a − b|.',
  'Chơi nhiều lần: số cuối cùng có thể là những số nào?': 'Play several times: which numbers can be the last one?',
  'Máy đã xét hết mọi cách chọn. Từ đây, số cuối cùng có thể là: {list}.': 'The computer checked every choice. From here, the last number can be: {list}.',
  'Đánh dấu số lẻ': 'Mark odd numbers',
  'lẻ': 'odd',
  'Có bao nhiêu số lẻ trên bảng, sau từng bước: {list}.': 'How many odd numbers are on the board, step by step: {list}.',
  'Điểm tối đa: bạn đã gặp mọi số cuối cùng có thể có.': 'Full marks: you have found every possible last number.',
  'Các số cuối cùng đã gặp: {list}.': 'Last numbers found so far: {list}.',
  'Số cuối cùng của các lần chơi: {list}.': 'Last number in each game so far: {list}.',
  'Từ đây có {k} thứ tự chọn cặp. Máy đã xét hết, và số cuối cùng luôn là {x}.':
    'Possible orders from here: {k}. The computer checked them all, and the last number is always {x}.',

  // Đồng xu
  'Đồng sấp: {k}/{n}. Lượt đã chơi: {t}.': 'Tails: {k}/{n}. Turns played: {t}.',
  'Chọn {m} đồng rồi bấm Lật. Cố đưa tất cả về mặt sấp.': 'Coins to pick: {m}. Then press Flip. Try to turn them all to tails.',
  'Còn cách ít lượt hơn.': 'It can be done in fewer turns.',
  'Không thể ít lượt hơn.': 'Full marks: it cannot be done in fewer turns.',
  'Thử kiểu đề thi: {n} đồng, lật {m}': 'Try it like the exam: {n} coins, flip {m}',
  'Các đồng xu': 'Coins',
  N: 'H',
  S: 'T',
  'ngửa': 'heads',
  'sấp': 'tails',
  'Đồng {i}: {side}': 'Coin {i}: {side}',
  'Số đồng xu': 'Coins',
  'Mỗi lượt lật đúng': 'Flips per turn',
  'Lật ({k}/{m})': 'Flip ({k}/{m})',
  'Tất cả đã sấp sau {t} lượt!': 'All tails! Turns: {t}.',
  'Từ đây cần ít nhất {k} lượt. Số đồng sấp lần lượt là: {path}.': 'Fewest turns from here: {k}. Number of tails after each turn: {path}.',
  'Máy đã xét hết: từ đây không bao giờ sấp hết được. Mỗi lượt lật {m} đồng, là số chẵn, nên số đồng sấp luôn giữ nguyên tính chẵn lẻ; mà {n} thì khác tính chẵn lẻ với số đồng sấp hiện có.':
    'The computer checked everything: from here they can never all show tails. Each turn flips {m} coins, an even number, so the number of tails keeps its parity; {n} has the other parity.',

  // Trang chủ
  'Bài cuối trong đề thi Toán thường là một trò chơi hay câu đố tổ hợp. Ở đây bạn chơi thử từng bài, và máy khoanh đỏ nước sai đầu tiên của bạn.':
    'The last problem on a Vietnamese maths exam is often a combinatorial game or puzzle. Here you can play each one, and the computer circles your first mistake in red.',
  'Chọn một bài': 'Pick a problem',
  'Chơi thử một ván': 'Try a game',
  'Chơi thử một ván.': 'Try a game.',
  'Mỗi lượt bốc 1, 2 hoặc 3 viên. Ai bốc viên cuối cùng thì thắng.': 'On each turn, take 1, 2 or 3 stones. Whoever takes the last stone wins.',
  'Bản đầy đủ: đổi số viên, đổi luật, xem bảng thắng/thua': 'Full version: change the stones and the rule, and see the win/lose table',

  // Trang bài
  'Nguồn: {short}': 'Source: {short}',
  'Đề trên đây được viết lại, không chép nguyên văn.': 'The statement above is rewritten, not copied word for word.',
  'Bàn chơi': 'Play area',
  'Bài liền kề': 'Neighbouring problems',
  'Bài trước': 'Previous problem',
  'Bài tiếp': 'Next problem',
  'Xem tất cả bài': 'See all problems',
  'Trang này gặp lỗi': 'This page ran into a problem',
  'Có gì đó hỏng khi mở trang. Tải lại thường là hết; nếu vẫn lỗi, bạn chọn bài khác giúp nhé.':
    'Something broke while opening the page. Reloading usually fixes it; if it does not, please pick another problem.',
  'Tải lại trang': 'Reload the page',

  // Trang Máy nghĩ thế nào
  'Máy nghĩ thế nào · Combina': 'How the computer thinks · Combina',
  'Máy ở đây không đoán và không học từ dữ liệu. Với mỗi bài, nó suy luận từ luật chơi, nên kết luận nào cũng kiểm lại được.':
    'The computer here does not guess, and it has not learned from data. For each problem it reasons from the rules, so every conclusion can be checked.',
  'Làm ngược từ cuối ván': 'Working backwards from the end',
  'Lấy trò bốc sỏi, mỗi lượt bốc 1, 2 hoặc 3 viên, ai bốc viên cuối thì thắng. Một thế là thế thắng nếu có một nước đưa đối thủ vào thế thua. Vậy biết các thế nhỏ là tính được thế lớn hơn.':
    'Take the stone game with 1, 2 or 3 stones per turn, where whoever takes the last stone wins. A position is winning if some move leaves the opponent in a losing position. So once the small positions are known, the bigger ones follow.',
  'Bấm để máy tính từng ô. Viền xanh là ô đang tính, viền vàng là các ô nó nhìn lại.':
    'Press the button to compute one square at a time. The square being computed is outlined in the button\'s colour; the squares it looks back at are outlined in amber.',
  'Còn 0 viên: đối thủ vừa bốc viên cuối cùng, nên người đến lượt thua.':
    '0 stones left: the opponent has just taken the last stone, so the player to move loses.',
  'Còn {n} viên: bốc {s} thì đối thủ gặp {m} viên, một thế thua. Vậy {n} là thế thắng.':
    'With {n} left: taking {s} leaves the opponent {m}, a losing position. So {n} is winning.',
  'Còn {n} viên: bốc kiểu gì đối thủ cũng gặp một thế thắng. Vậy {n} là thế thua.':
    'With {n} left: whatever you take, the opponent gets a winning position. So {n} is losing.',
  'Các thế thua là 0, 4, 8, 12: đúng các bội của 4.': 'The losing positions are 0, 4, 8, 12: exactly the multiples of 4.',
  'Tính ô tiếp theo': 'Compute the next square',
  'Xem lại từ đầu': 'Start again',
  'Nước sai đầu tiên': 'The first mistake',
  'Khi cả hai đi đúng, người đang nắm thế thắng giữ được nó đến hết ván. Thế thắng chỉ đổi chủ ở nước đi sai.':
    'If both sides play right, whoever holds the win keeps it to the end. The win changes hands only on a mistake.',
  'Vì vậy sau mỗi ván, máy tìm nước đầu tiên làm bạn mất thế thắng, khoanh đỏ nó, và cho bạn chơi lại từ đúng chỗ đó.':
    'So after each game the computer finds the first move that cost you the win, circles it in red, and lets you play on from exactly there.',
  'Từ số nhỏ tới số trong đề': "From small numbers to the exam's number",
  'Đề thi hay hỏi với số rất lớn, như n = 2025. Máy tính các số nhỏ, tìm chu kì của bảng thắng/thua, rồi chứng minh chu kì đó lặp mãi.':
    'Exams like to ask about large numbers, such as n = 2025. The computer works out the small cases, finds the period of the win/lose table, and then proves that the period repeats forever.',
  'Thử với trò mỗi lượt lấy 4, 5 hoặc 7 viên, ai không lấy được nữa thì thua. Tìm quy luật trước, rồi bấm nút để máy xếp lại các ô.':
    'Try it with the game where each turn takes 4, 5 or 7 stones, and whoever cannot move loses. Look for the pattern first, then press the button to let the computer line the squares up.',
  'Câu đố một người': 'Puzzles for one',
  'Bảng nhỏ thì máy xét hết mọi cách. Bảng lớn thì cần một lập luận.':
    'On a small board the computer checks every way. On a large one it needs an argument.',
  'Màu đỏ lan trên bảng 3×3: có 36 cách chọn hai ô ban đầu, máy thử cả 36.':
    'Red spreading on a 3×3 grid: there are 36 ways to pick the two starting squares, and the computer tries all 36.',
  'Trò chơi đổi dấu: máy đi thử mọi thứ tự, nên biết phải mất ít nhất và nhiều nhất bao nhiêu bước.':
    'The sign-flipping game: the computer tries every order, so it knows the fewest and the most steps a game can take.',
  'Tô ba màu: từ bảng 11×11 trở lên, đếm cặp ô cùng màu là đủ để chứng minh luôn có hình chữ nhật cùng màu. Bảng 10×10 thì có sẵn một cách tô tránh, nên ranh giới nằm đúng giữa 10 và 11.':
    'Three colours: from 11×11 up, counting same-colour pairs is enough to prove that a one-colour rectangle always exists. For 10×10 there is an explicit colouring without one, so the boundary lies exactly between 10 and 11.',
  'Đề lấy từ đâu': 'Where the problems come from',
  'Mỗi bài từ đề thi trên trang được đối chiếu với bản scan đề chính thức, viết lại bằng lời khác, và ghi rõ kì thi, năm học, số câu.':
    'Every exam problem on the site was checked against a scan of the official paper, rewritten in new words, and cited with its exam, school year and question number.',
  'Lời giải do Combina tự viết. Đáp số và các khẳng định trong bài đều có chương trình kiểm tra lại.':
    "The solutions are Combina's own. The answers and the claims in each problem are checked again by a program.",
  'Dữ liệu và mã nguồn': 'Your data, and the code',
  'Trang không có tài khoản, không cookie, không theo dõi. Trình duyệt của bạn chỉ nhớ một thứ: ngôn ngữ bạn chọn.':
    'There are no accounts, no cookies and no tracking. Your browser remembers one thing only: the language you chose.',
  'Mã nguồn mở theo giấy phép Apache 2.0, viết bằng JavaScript thuần, không dùng gói ngoài.':
    'The code is open source under the Apache 2.0 licence, written in plain JavaScript with no outside packages.',
  'Xem mã nguồn trên GitHub': 'See the source code on GitHub',
  'Chọn một bài để chơi': 'Pick a problem to play',

  // Xem lại ván
  'Điểm 10': 'Full marks, 10 out of 10',
  'Không sai nước nào.': 'Full marks: not a single mistake.',
  'Bạn thắng, nhưng có lúc đã để tuột thế thắng.': 'You win, but at one point you let the win slip.',
  'Đi lại từ nước {i}': 'Replay from move {i}',
  'Để máy đi trước': 'Let the computer move first',
  'Để bạn đi trước': 'Move first yourself',
  'Ai đang nắm thế thắng?': 'Who holds the win?',
  'Đường này ở phía ai thì người đó đang nắm thế thắng. Nó chỉ đổi bên khi có người đi sai.':
    'The line stays on the side of whoever can force a win. It changes sides only when someone makes a mistake.',
  'Người nắm thế thắng qua từng nước: {list}': 'Who holds the win, move by move: {list}',
  'thắng': 'wins',
  'thế thua': 'lost position',
  'Đã đi: {move}': 'Played: {move}',
  'Nước đúng: {moves}': 'Right move: {moves}',
  'Đây đã là thế thua: đi nước nào thì đối thủ đi đúng vẫn thắng.':
    'This position was already lost: whatever you play, an opponent who plays right still wins.',
};
