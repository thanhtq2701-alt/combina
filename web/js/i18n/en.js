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
  'Lọc bài': 'Filter problems',
  'Dạng bài': 'Type',
  'Cấp thi': 'Exam level',
  'Trò chơi': 'Games',
  'Biến đổi': 'Transformations',
  'Tô, điền, đếm': 'Colour, fill, count',
  'Lớp 9': 'Grade 9',
  'Vào lớp 10': 'Grade 10 entrance',
  'THPT': 'High school',
  'Bỏ lọc': 'Clear filters',
  'Đang hiện {n}/{all} bài.': 'Showing {n} of {all} problems.',
  'Chưa có bài nào thuộc cả hai nhóm này.': 'No problem is in both of these groups yet.',
  '← Tất cả bài': '← All problems',
  '← Các bài đang lọc': '← Filtered problems',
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

  // Truy tìm tàu ngầm
  'Bảng 2×{m}. Số ô tàu có thể đang ở: {n}.': '2×{m} grid. Squares where the submarine may be: {n}.',
  'Hàng {r}, cột {c}: tàu có thể ở đây': 'Row {r}, column {c}: the submarine may be here',
  'Hàng {r}, cột {c}: không có tàu': 'Row {r}, column {c}: no submarine',
  'Máy chỉ lượt này': 'Show me this turn',
  'Lùi một lượt': 'Undo a turn',
  'Tô bàn cờ': 'Chessboard colours',
  'Đề thi, câu {name}: k = {k}': 'Exam, part {name}: k = {k}',
  'Số ô hỏi mỗi lượt (k)': 'Squares per turn (k)',
  'Bóng tàu đánh dấu những ô tàu còn có thể đang ở. Máy đóng vai An và trốn giỏi hết mức: hễ còn chỗ trốn thì câu trả lời luôn là không.':
    'A submarine marks every square where it may still be. The computer plays the hider as well as possible: while any hiding place is left, the answer is always no.',
  'Bắt được tàu! Số lượt: {n}.': 'You caught the submarine! Turns: {n}.',
  'Lượt {n}.': 'Turn {n}.',
  'Cách nhanh nhất chỉ mất {least} lượt.': 'Fewest turns possible: {least}.',
  'Lượt vừa rồi hỏi không trúng, và tàu đã đi thêm một bước.': 'Your last question missed, and the submarine has moved one step.',
  'Tàu có thể ở bất kì ô nào.': 'The submarine may be anywhere.',
  'Số ô tàu có thể đang ở: {n}.': 'Squares where it may be: {n}.',
  'Không có cách nào chắc chắn nhanh hơn.': 'No method is guaranteed to be faster.',
  'Hỏi các ô đã chọn: {a}/{b}': 'Ask about the chosen squares: {a}/{b}',
  'Hỏi các ô viền đậm.': 'Ask about the outlined squares.',
  'Ô này chắc chắn không có tàu, khỏi hỏi.': 'The submarine cannot be on this square, so there is no need to ask.',
  'Hai ô chung cạnh luôn khác màu, nên cứ sau mỗi lượt tàu lại đổi màu ô.':
    'Squares that share a side always have different colours, so the submarine changes colour on every turn.',
  'Lượt hỏi đầu tiên chưa tốt là lượt {i}.': 'The first weak question was on turn {i}.',
  'Trước lượt đó, cách nhanh nhất còn cần {a} lượt. Sau lượt đó vẫn cần {b} lượt nữa, nên lượt này không giúp được gì. Các ô bạn đã hỏi được khoanh đỏ.':
    'Turns still needed before that question: {a}. Turns still needed after it: {b}. So the question gained nothing. The squares you asked about are circled in red.',
  'Đi lại từ lượt {i}': 'Replay from turn {i}',
  'Nhanh nhất là mấy lượt?': 'What is the fewest number of turns?',
  'Máy xét hết mọi cách hỏi để biết ít nhất phải mất mấy lượt mới chắc chắn bắt được tàu. Thử tự tìm trước khi xem.':
    'The computer checks every way of asking to find the fewest turns that guarantee a catch. Try to find it yourself first.',
  'Hiện số lượt ít nhất': 'Show the fewest turns',
  'Hai ô có viền là hai câu của đề.': 'The two outlined cells are the two parts of the exam question.',

  // Các chồng vở
  'bỏ chồng {r}; tách {s}': 'remove {r}; split {s}',
  'Bỏ': 'Remove',
  'bỏ đi': 'remove',
  'Tách': 'Split',
  'Đi nước này': 'Play this move',
  'Chồng {i}': 'Pile {i}',
  'Chồng {i}, số vở: {v}': 'Pile {i}, notebooks: {v}',
  'Số chồng': 'Number of piles',
  'Chồng nào cũng chỉ còn 1 quyển nên không tách được nữa.': 'Every pile is down to 1 notebook, so nothing can be split.',
  'Chọn chồng để bỏ và chồng để tách, hai số lượng bằng nhau.': 'Choose piles to remove and the same number of piles to split.',
  'Số chồng bỏ: {a}. Số chồng tách: {b}. Hai số này phải bằng nhau.': 'Piles to remove: {a}. Piles to split: {b}. These two numbers must be equal.',
  'Chọn cách tách chồng {v} quyển.': 'Choose how to split the pile of {v}.',
  'Sẵn sàng: {move}.': 'Ready: {move}.',
  'Tách chồng {v}:': 'Split {v}:',
  'Số vở từng chồng: {list}': 'Notebooks in each pile: {list}',
  'Bắt đầu với các chồng {list}': 'Starting piles: {list}',
  'Bảng thắng/thua khi có hai chồng': 'Winning and losing positions with two piles',
  'Hàng là số vở của chồng thứ nhất, cột là số vở của chồng thứ hai. Ô có chấm là thế thua của người đến lượt. Bạn thấy quy luật gì không?':
    'Rows give the size of the first pile and columns the size of the second. A dot marks a losing position for the player to move. Can you see a pattern?',
  'Bảng thắng thua của hai chồng, mỗi chồng từ 1 đến {N} quyển': 'Winning and losing positions for two piles of 1 to {N} notebooks each',
  'Thế thua là khi cả hai chồng có số vở lẻ.': 'A position is lost when both piles are odd.',
  'Bảng đã xếp lại: các số lẻ đứng trước, các số chẵn đứng sau.': 'The table is now rearranged: odd sizes first, even sizes after.',
  'Có nhiều chồng hơn thì quy luật vẫn vậy: chồng nào cũng lẻ thì người đến lượt thua, có ít nhất một chồng chẵn thì người đến lượt thắng.':
    'With more piles the pattern stays the same: if every pile is odd, the player to move loses; if at least one pile is even, the player to move wins.',

  // Bớt đi một ước
  'trừ {a} đi {d} (còn {b})': 'subtract {d} from {a} ({b} left)',
  'Trên bảng: {a} và {b}': 'On the board: {a} and {b}',
  'Bắt đầu từ {a} và {b}': 'Starting from {a} and {b}',
  'Số thứ nhất': 'First number',
  'Số thứ hai': 'Second number',
  'Đề thi: {a} và {b}': 'Exam: {a} and {b}',
  'Bảng thắng thua của hai số từ 1 đến {N}': 'Winning and losing positions for two numbers from 1 to {N}',
  'Hàng là số thứ nhất, cột là số thứ hai, từ 1 đến {N}. Ô có chấm là thế thua của người đến lượt. Bạn thấy quy luật gì không?':
    'Rows are the first number and columns the second, from 1 to {N}. A dotted square is a losing position for the player to move. Can you see a pattern?',
  'Thế thua là khi hai số chia hết cho cùng một luỹ thừa cao nhất của 2.': 'A position is losing when the highest power of 2 that divides each number is the same for both.',
  'Bảng đã xếp lại: các số lẻ đứng trước, rồi tới các số chia hết cho 2 mà không chia hết cho 4, và cứ thế tiếp.':
    'The table is now rearranged: odd numbers come first, then numbers divisible by 2 but not by 4, and so on.',
  'Cặp {a} và {b}: {a} = {p} × {u}, còn {b} = {q} × {v}. Hai luỹ thừa {p} và {q} khác nhau nên người đi trước thắng.':
    'The pair {a} and {b}: {a} = {p} × {u} and {b} = {q} × {v}. The powers {p} and {q} are different, so the first player wins.',

  // Bốc kẹo, không lặp số vừa bốc
  '{n} viên kẹo': 'Candies: {n}',
  'vừa bốc': 'just taken',
  'Còn {n} viên kẹo': 'Candies left: {n}',
  'Còn {n} viên kẹo, không được bốc {k}': 'Candies left: {n}. Taking {k} is not allowed',
  '{n} viên kẹo, mỗi lượt bốc 1 đến {k}, khác số vừa bốc': 'Candies: {n}, take 1 to {k}, never the number just taken',
  'Bốc nhiều nhất mấy viên kẹo': 'Most candies per turn',
  'Số kẹo lúc đầu': 'Candies at start',
  'Số viên kẹo': 'Number of candies',
  'Số vừa bốc': 'Number just taken',
  'chưa có': 'none yet',
  'Thế của người đi trước, lúc chưa có số nào bị cấm, với mọi số kẹo từ 0 đến {N}. Bạn thấy quy luật gì không?':
    'The first player\'s position, before any number is ruled out, for every number of candies from 0 to {N}. Can you see a pattern?',
  'Thế của người đến lượt khi đối thủ vừa bốc {k}, với mọi số kẹo từ 0 đến {N}. Bạn thấy quy luật gì không?':
    'The position of the player to move when the opponent has just taken {k}, for every number of candies from 0 to {N}. Can you see a pattern?',
  'thế thắng cho người đến lượt.': 'a winning position for the player to move.',
  'thế thua cho người đến lượt.': 'a losing position for the player to move.',
  'Vì sao chắc chắn lặp mãi: mỗi thế gồm số kẹo còn lại và số vừa bốc, và chỉ phụ thuộc vào các thế có ít hơn 1 đến {w} viên. Máy xét mọi số vừa bốc cùng lúc: các thế có từ {a} đến {b} viên giống hệt các thế có thêm {q} viên. Từ đó trở đi, hai bên được tính từ những thế giống hệt nhau nên cũng giống nhau, và cứ thế mãi.':
    'Why it surely repeats forever: a position is the number of candies left together with the number just taken, and it depends only on positions with 1 to {w} fewer candies. The computer looked at every "number just taken" at once: the positions with {a} to {b} candies are identical to those with {q} more candies. From there on, both sides are computed from identical positions, so they stay identical, and so on forever.',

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

  // Lan màu trên bảng số
  'Bấm chọn các ô tô trước. Đã chọn: {k}.': 'Choose the starting squares. Chosen: {k}.',
  'Số đỏ làm đỏ mọi số lớn hơn cùng hàng và mọi số nhỏ hơn cùng cột. Tô trước càng ít ô càng tốt.':
    'A red number reddens every larger number in its row and every smaller number in its column. Use as few starting squares as you can.',
  'Ít nhất bạn đã làm được: k = {k}.': 'Your best so far: k = {k}.',
  'Màu dừng lại. Số ô chưa đỏ: {n}.': 'Red has stopped. Squares not red: {n}.',
  'Ví dụ số {x}: cùng hàng không có số đỏ nào nhỏ hơn, cùng cột không có số đỏ nào lớn hơn. Bấm ô để thêm hoặc bớt ô tô trước.':
    'Take {x}: no smaller number in its row is red, and no larger number in its column is red. Click squares to add or remove starting squares.',
  'Cả bảng đỏ! Số ô tô trước: k = {k}.': 'The whole grid is red! Starting squares: k = {k}.',
  'Còn cách tô trước ít ô hơn. Bấm một ô đã chọn để bỏ nó.': 'Fewer starting squares are enough. Click a chosen square to remove it.',
  'Không thể ít ô hơn.': 'Full marks: nothing smaller is possible.',
  'Hiện số lớn nhất mỗi cột': 'Show column maxima',
  'Cách ghi số': 'Numbers',
  'Ngẫu nhiên': 'Random',
  'bước {k}': 'step {k}',
  'Số {x}, hàng {r}, cột {c}': 'Number {x}, row {r}, column {c}',
  'Số {x}, hàng {r}, cột {c}, tô trước': 'Number {x}, row {r}, column {c}, starting square',
  'Số {x}, hàng {r}, cột {c}: đỏ ở bước {k}': 'Number {x}, row {r}, column {c}: red at step {k}',
  'Máy tô trước thử từng ô một: trên bảng này, ô nào một mình cũng lan được khắp bảng.':
    'The computer tried each square on its own: on this grid, every one of them turns the whole grid red.',
  'Máy tô trước thử từng ô một. Ô một mình lan được khắp bảng: {list}. Có {k} ô như vậy trong {total} ô.':
    'The computer tried each square on its own. Squares that turn the whole grid red alone: {list}. That is {k} out of {total}.',

  // Tách số
  'Bắt đầu từ số {n}': 'Starting from {n}',
  'Mỗi ô là một số lúc đầu, từ 3 đến 20: ai thắng nếu cả hai đi đúng?':
    'Each square is a starting number from 3 to 20: who wins if both sides play right?',
  'tách {v} thành {a} và {b}': 'split {v} into {a} and {b}',

  // Trò chơi thẻ
  'giữ {keep} (bỏ {drop})': 'keep {keep} (drop {drop})',
  'giữ': 'keep',
  'bỏ': 'drop',
  'bỏ?': 'drop?',
  'Bàn thẻ': 'Cards on the table',
  'Các thẻ': 'Cards',
  'Thẻ 1–{n}, thiếu số 5': 'Cards 1–{n} without 5',
  'Còn {n} cặp nhặt được': 'Pairs left to pick up: {n}',
  'Bấm thẻ bạn muốn giữ.': 'Click the card you want to keep.',
  'Không còn cặp nào nhặt được.': 'No pair is left to pick up.',
  'Giữ {x}. Giờ bấm thẻ liền kề muốn bỏ.': 'Keep {x}. Now click the card next to it that you want to drop.',
  'Thẻ {x} bị cấm: {x} + {y} = {sum}, mà thẻ {y} đang có người giữ.': 'Card {x} is banned: {x} + {y} = {sum}, and card {y} is being held.',
  'Thẻ {x} không còn thẻ liền kề nào để nhặt cùng.': 'Card {x} has no card next to it left to go with.',
  'Hai thẻ đối diện có tổng {sum}. Giữ thẻ này thì thẻ kia bị cấm.': 'Facing cards add up to {sum}. Keep one and the other is banned.',
  'Các thẻ đang giữ: {list}': 'Cards being held: {list}',
  'Thẻ {x}': 'Card {x}',
  'Thẻ {x}, ghép đôi với thẻ {y}': 'Card {x}, partner of card {y}',
  'Thẻ {x}, sắp giữ': 'Card {x}, about to be kept',
  'Bỏ thẻ {x}': 'Drop card {x}',
  'Thẻ {x}, đang giữ': 'Card {x}, being held',
  'Thẻ {x}, bị cấm': 'Card {x}, banned',
  'Thẻ {x}, không còn trên bàn': 'Card {x}, no longer on the table',
  'Thẻ {x}, không còn thẻ liền kề': 'Card {x}, no card next to it left',
  'Gợi ý chiến thuật': 'Strategy hint',
  'Hãy chơi thử vài ván trước. Khi bí, bấm nút để xem một cách chắc thắng cho người đi trước.': 'Play a few games first. When you are stuck, press the button to see a sure way for the first player to win.',
  'Hiện thẻ ghép đôi': 'Show partner cards',
  'Chơi với đủ 99 thẻ như trong đề': 'Try the full 99-card game',
  'Nước mở đầu: giữ {keep}, bỏ {drop}, nên thẻ 6 bị cấm. Các thẻ còn lại chia thành hai nửa giống hệt nhau; số sau mũi tên là thẻ ghép đôi ở nửa bên kia. Sau đó đối thủ nhặt cặp nào, bạn nhặt cặp ghép đôi với nó, và giữ thẻ ghép đôi với thẻ đối thủ vừa giữ.':
    'First move: keep {keep} and drop {drop}, which bans card 6. The remaining cards split into two identical halves; the number after the arrow is the partner card in the other half. After that, whatever pair your opponent picks up, pick up the partner pair and keep the partner of the card they have just kept.',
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

  // Ô đen cần ba ô trắng
  'Hàng {r}, cột {c}: {color}': 'Row {r}, column {c}: {color}',
  'Máy chỉ một ô': 'Show me one square',
  'Số ô đen: {k}.': 'Black squares: {k}.',
  'Hết chỗ tô. Số ô đen: {k}.': 'No room left. Black squares: {k}.',
  'Không thể nhiều hơn! Số ô đen: {k}.': 'No more is possible! Black squares: {k}.',
  'Có cách tô được {most} ô.': 'The best possible number is {most}.',
  'Ô đen nào cũng phải kề ít nhất ba ô trắng. Bấm một ô để tô đen, bấm lại để xoá.':
    'Every black square needs at least three white squares next to its sides. Press a square to make it black, press again to erase it.',
  'Bạn đã tô được nhiều ô nhất.': 'Full marks: this is the best possible.',
  'Ô ở góc chỉ có hai ô kề, nên không tô đen được.': 'A corner has only two neighbours, so it cannot be black.',
  'Ô này chỉ kề {k} ô trắng, nên không tô đen được.': 'This square cannot be black. White squares next to it: {k}.',
  'Tô ô này thì ô đen viền đứt chỉ còn kề {k} ô trắng.': 'That would leave the dashed black square short. White squares next to it: {k}.',
  'Khối 2×2 nào có nhiều nhất mấy ô đen? Số khối: {b}. Còn thừa hàng cuối và cột cuối, ở đó hai ô đen không thể liền nhau.':
    'How many black squares can one 2×2 block hold? Blocks: {b}. The last row and column are left over, and there no two black squares can be next to each other.',
  'Khối 2×2 nào có nhiều nhất mấy ô đen? Số khối: {b}.': 'How many black squares can one 2×2 block hold? Blocks: {b}.',
  'Ô sai đầu tiên là ô ở hàng {r}, cột {c}, máy đã khoanh đỏ. Trước khi tô ô đó, vẫn còn cách đạt mức nhiều nhất.':
    'The first mistake is the square in row {r}, column {c}, circled in red. Before it, the best result was still possible.',
  'Tô ô viền đậm.': 'Make the outlined square black.',
  'Tới đây bạn chưa sai ô nào.': 'No mistakes so far.',
  'Xoá từ ô bị khoanh': 'Erase from the circled square on',

  // Bảy lục giác
  'Bảy lục giác': 'Seven hexagons',
  'Hình đích': 'Goal picture',
  'Bảy ô trắng': 'All white',
  'Bảy ô đen': 'All black',
  'Hình 2 của đề': 'Figure 2 of the exam',
  'Tự tô': 'Paint your own',
  'Ba cặp đối diện': 'Three opposite pairs',
  'Ô trên': 'Top',
  'Ô trên bên phải': 'Upper right',
  'Ô dưới bên phải': 'Lower right',
  'Ô dưới': 'Bottom',
  'Ô dưới bên trái': 'Lower left',
  'Ô trên bên trái': 'Upper left',
  'Ô giữa': 'Middle',
  '{where}, đen': '{where}, black',
  '{where}, trắng': '{where}, white',
  'Bấm một ô để đổi màu ô đó và mọi ô chung cạnh với nó. Làm cho giống hình đích.':
    'Press a hexagon to change its colour and that of every hexagon sharing a side with it. Match the goal picture.',
  'Hình đích đang giống hệt lúc đầu. Bấm vào hình đích để tô khác đi.': 'The goal is the same as the starting picture. Press the goal picture to change it.',
  'Bấm vào hình đích để tô đích của bạn, rồi thử đi tới đó.': 'Press the goal picture to paint your own goal, then try to reach it.',
  'Số ô đen ở ba cặp A, B, C đang là {now}; ở hình đích là {goal}. Mỗi lần bấm, số nào đổi giữa chẵn và lẻ?':
    'Black hexagons in the pairs A, B, C now: {now}. In the goal picture: {goal}. At each press, which of these numbers switch between even and odd?',
  'Bạn không bấm sai lần nào: máy đã thử cả 128 cách chọn ô, không cách nào tới được đích này. Vì sao nhỉ?':
    'You made no mistake: the computer has tried all 128 ways to choose hexagons, and none reaches this goal. Why could that be?',
  'Bấm ô viền đậm. Từ đây cần ít nhất {n} lần bấm.': 'Press the outlined hexagon. Fewest presses from here: {n}.',
  'Tới đây bạn chưa bấm thừa lần nào.': 'No wasted presses so far.',
  'Lần bấm thừa đầu tiên là lần {k}.': 'The first wasted press is number {k}.',
  'Trước lần đó vẫn còn kịp theo cách nhanh nhất, sau lần đó thì hết. Hình dưới là lúc trước lần đó; ô bạn đã bấm được khoanh đỏ.':
    'Before it the fastest way was still open; after it, no longer. The picture shows the moment before it, with the hexagon you pressed circled in red.',

  // Ma phương 3×3
  'Tổng n': 'Sum n',
  'Chọn số, rồi bấm vào ô': 'Choose a number, then press a square',
  'Bốn đường qua ô giữa': 'Four lines through the middle',
  'Đúng rồi! Cả tám tổng đều bằng {n}.': 'Correct! All eight sums are {n}.',
  'Kín bảng rồi, nhưng còn tổng khác {n}. Số tổng sai: {bad}.': 'The grid is full, but some sums are not {n}. Wrong sums: {bad}.',
  'Cộng 1 vào mỗi ô thì tổng nào cũng tăng 3.': 'Adding 1 to every square raises every sum by 3.',
  'Điền chín số khác nhau sao cho mỗi hàng, mỗi cột và mỗi đường chéo đều có tổng {n}.':
    'Fill in nine different numbers so that every row, column and diagonal has the sum {n}.',
  'Bạn đã tự điền được cả bảng.': 'Full marks: you filled the whole grid on your own.',
  'Cộng tổng của bốn đường: 4 × {n} = {a}. Cộng cả bảng: 3 × {n} = {b}. Ô nào bị bốn đường đếm nhiều hơn một lần?':
    'The four lines add up to 4 × {n} = {a}. The whole grid adds up to 3 × {n} = {b}. Which square do the four lines count more than once?',
  'Bạn không sai số nào: với n = {n} thì không có bảng nào đúng cả. Vì sao nhỉ?':
    'You made no mistake: for n = {n} there is no correct grid at all. Why could that be?',
  'Số sai đầu tiên là số {x} ở hàng {r}, cột {c}, máy đã khoanh đỏ. Trước khi điền nó, vẫn còn đường tới đích.':
    'The first mistake is the {x} in row {r}, column {c}, circled in red. Before it, the goal could still be reached.',
  'Điền số {x} vào ô viền đậm.': 'Write {x} in the outlined square.',
  'Tới đây bạn chưa điền sai số nào.': 'No wrong numbers so far.',
  'Xoá từ số bị khoanh': 'Erase from the circled number on',
  'Cộng 1 vào mọi ô': 'Add 1 to every square',

  // 32 quân cờ và luật chẵn
  'Bàn cờ': 'Board',
  'Bàn cờ {n}×{n}, số quân: {k}': '{n}×{n} chessboard, pieces: {k}',
  'Hàng {r}, cột {c}: có quân': 'Row {r}, column {c}: has a piece',
  'Hàng {r}, cột {c}: đặt được': 'Row {r}, column {c}: legal',
  'Hàng {r}, cột {c}: không đặt được': 'Row {r}, column {c}: not legal',
  'Đếm quân từng hàng, từng cột': 'Count pieces by row and column',
  'Mỗi lần đặt một quân vào ô có chấm. Làm sao để hết ô có chấm thật sớm?':
    'Each time, put a piece on a square with a dot. How soon can you run out of dots?',
  'Mỗi lần đặt một quân vào ô có chấm. Hãy đặt kín 32 ô trắng.': 'Each time, put a piece on a square with a dot. Fill all 32 white squares.',
  'Số quân đã đặt: {k}.': 'Pieces placed: {k}.',
  'Hết ô đặt được. Số quân: {k}.': 'No legal square left. Pieces: {k}.',
  'Kẹt sớm nhất có thể! Số quân: {k}.': 'Stuck as early as possible! Pieces: {k}.',
  'Kín 32 ô trắng!': 'All 32 white squares are filled!',
  'Vậy ở bàn 7×7 không chắc đặt được hết {all} quân.': 'So on a 7×7 board you cannot be sure to place all {all} pieces.',
  'Có cách kẹt sớm hơn, chỉ với {goal} quân.': 'You can get stuck sooner. Fewest pieces: {goal}.',
  'Còn ô trắng bỏ trống mà không đặt được nữa.': 'Some white squares are still empty, but none of them is legal.',
  'Không thể kẹt sớm hơn.': 'Full marks: nobody can get stuck sooner.',
  'Không đặt sai quân nào.': 'Full marks: not a single wrong piece.',
  'Ở bàn này chỉ đặt quân vào ô trắng.': 'On this board, pieces go only on white squares.',
  'Ô này không hợp lệ: số quân cùng hàng là {a}, cùng cột là {b}, cộng lại là số lẻ.':
    'This square is not legal. Pieces in its row: {a}, in its column: {b}. The total is odd.',
  'Số hàng có lẻ quân: {a}. Số cột có lẻ quân: {b}. Đặt thêm quân rồi so hai số này.':
    'Rows with an odd number of pieces: {a}. Columns with an odd number: {b}. Place more pieces and compare the two.',
  'Quân sai đầu tiên là quân thứ {k}, ở hàng {r}, cột {c}, máy đã khoanh đỏ. Trước khi đặt quân đó, vẫn còn đường tới đích.':
    'The first mistake is piece number {k}, in row {r}, column {c}, circled in red. Before it, the goal could still be reached.',
  'Đặt quân vào ô viền đậm.': 'Put a piece on the outlined square.',
  'Tới đây bạn chưa đặt sai quân nào.': 'No wrong pieces so far.',
  'Đi lại từ quân thứ {k}': 'Replay from piece number {k}',

  // Tám hộp bi
  'Số bi ở các hộp: {list}': 'Marbles in the boxes: {list}',
  'Hộp {i}, số bi: {n}': 'Box {i}, marbles: {n}',
  'Hộp {i}, số bi: {n}, sắp thêm {k}': 'Box {i}, marbles: {n}, about to get +{k}',
  'Số hộp': 'Boxes',
  'Thêm bi': 'Add marbles',
  'Máy chỉ lần này': 'Show me this step',
  'Nhờ máy chấm': 'Check my work',
  'Đếm tổng số bi': 'Count all marbles',
  'Số lần thêm bi: {t}.': 'Times marbles were added: {t}.',
  'Xong! Số lần thêm bi: {t}.': 'Done! Times marbles were added: {t}.',
  'Các hộp đầy rồi, không thêm được nữa.': 'The boxes are full, so nothing more fits.',
  'Cách nhanh nhất chỉ cần {least} lần.': 'Fewest times possible: {least}.',
  'Đủ bốn hộp rồi. Bấm "Thêm bi", hoặc bấm lại một hộp để đổi.': 'Four boxes chosen. Press "Add marbles", or press a chosen box again to change it.',
  'Bấm hộp sẽ nhận {k} viên.': 'Press the box that gets +{k}.',
  'Không có cách nào ít lần hơn.': 'Full marks: nobody can do it in fewer.',
  'Xếp từ ít đến nhiều: {list}. Đích: {n} số liên tiếp, bắt đầu từ số nào cũng được.':
    'From fewest to most: {list}. Goal: {n} consecutive numbers, starting anywhere.',
  'Đã thêm {t} lần, tổng cộng {sum} viên. Tổng của {n} số tự nhiên liên tiếp chỉ có thể là: {list}, …':
    'Times added: {t}. Marbles in all: {sum}. The sum of {n} consecutive natural numbers can only be: {list}, …',
  'Thêm bi vào bốn hộp viền đậm, đúng số viên ghi trên mỗi hộp.': 'Add marbles to the four outlined boxes, as many as shown above each one.',
  'Tới đây bạn chưa sai lần nào: vẫn còn kịp theo cách nhanh nhất.': 'No mistakes so far: the fastest way is still open.',
  'Lần sai đầu tiên là lần {k}.': 'The first mistake was step {k}.',
  'Trước lần đó vẫn còn kịp theo cách nhanh nhất, sau lần đó thì hết. Hình dưới là lúc trước lần đó; số bi bạn đã bỏ vào bốn hộp được khoanh đỏ.':
    'Before it, the fastest way was still open; after it, it was lost. The picture shows the boxes just before that step. The numbers of marbles you added are circled in red.',
  'Đi lại từ lần {k}': 'Replay from step {k}',

  // Đổi chỗ bi
  'Bi đen ở hộp: {list}': 'Black balls in boxes: {list}',
  'Bi trắng ở hộp: {list}': 'White balls in boxes: {list}',
  'Hộp {box}, số bi đen: {n}': 'Box {box}, black balls: {n}',
  'Hộp {box}, số bi trắng: {n}': 'Box {box}, white balls: {n}',
  'Số bi đen': 'Black balls',
  'Số bi trắng': 'White balls',
  'Máy chỉ bước tiếp': 'Show me the next step',
  'Đếm bi ở hộp số lẻ': 'Count balls in odd boxes',
  'Đổi chỗ xong! Số bước: {n}.': 'Swapped! Steps: {n}.',
  'Kẹt rồi: không còn bước nào đi được.': 'Stuck: no step is possible any more.',
  'Lần này có máy giúp. Bấm "Làm lại" để tự thử.': 'The computer helped this time. Press "Reset" to try on your own.',
  'Chọn một bi đen và một bi trắng cách nhau một số chẵn hộp. Bi đen sang phải, bi trắng sang trái, mỗi viên một hộp.':
    'Choose a black ball and a white ball an even number of boxes apart. The black one moves one box right, the white one moves one box left.',
  'Giờ bấm một bi trắng có viền xanh.': 'Now press a white ball in a highlighted box.',
  'Giờ bấm một bi đen có viền xanh.': 'Now press a black ball in a highlighted box.',
  'Tới đích mà không cần máy giúp.': 'Full marks: you got there without help.',
  'Ô viền đứt là đích: mỗi ô như vậy phải có đúng một viên.': 'Dashed boxes are the goal: each of them must hold exactly one ball.',
  'Ở các hộp số lẻ có {b} bi đen và {w} bi trắng, hiệu là {d}. Ở đích, hiệu phải là {g}.':
    'In the odd-numbered boxes: black {b}, white {w}, difference {d}. At the goal the difference must be {g}.',
  'Đẩy hai viên ở hai ô viền đậm.': 'Move the two balls in the outlined boxes.',
  'Bạn không đi sai bước nào. Máy đã xét hết mọi cách đi: với {m} bi đen và {n} bi trắng thì không cách nào tới đích.':
    'You made no wrong step. The computer checked every way to play: with black balls: {m} and white balls: {n}, the goal can never be reached.',
  'Bước sai đầu tiên là bước {k}.': 'The first wrong step is step {k}.',
  'Trước bước đó vẫn còn cách tới đích, sau bước đó thì hết. Hình dưới là lúc trước bước đó; hai viên bạn đã đẩy được khoanh đỏ.':
    'Before it the goal could still be reached; after it, no longer. The picture shows the boxes just before that step, with the two balls you moved circled in red.',
  'Đi lại từ bước {k}': 'Replay from step {k}',

  // Đèn trong tòa nhà
  'Tòa nhà, số phòng: {n}': 'Building, rooms: {n}',
  'Số phòng': 'Rooms',
  'Bấm công tắc': 'Press switches',
  'Nối phòng': 'Link rooms',
  'Bỏ hết dây': 'Remove all links',
  'Tòa nhà khác': 'New building',
  'Thử dây một chiều': 'Try one-way links',
  'Phòng sáng: {k}/{n}. Số lần bấm: {m}.': 'Lit rooms: {k}/{n}. Presses: {m}.',
  'Cả tòa nhà sáng! Số lần bấm: {n}.': 'The whole building is lit! Presses: {n}.',
  'Bấm một phòng để đổi đèn phòng đó và mọi phòng nối với nó.': 'Press a room to change its lamp and the lamp in every room linked to it.',
  'Lần này có máy giúp. Bấm "Tòa nhà khác" để tự thử.': 'The computer helped this time. Press "New building" to try one on your own.',
  'Nối các phòng theo ý bạn.': 'Link the rooms any way you like.',
  'Bấm một phòng, rồi bấm những phòng muốn nối với nó.': 'Press a room, then press the rooms you want to link to it.',
  'Đang nối từ phòng {i}: bấm phòng khác để nối hoặc bỏ dây, bấm lại phòng {i} để thôi.':
    'Linking from room {i}: press another room to add or remove a link, or press room {i} again to stop.',
  'Mũi tên chỉ phòng bị đổi đèn: bấm phòng 1 thì đèn phòng 1 và phòng 2 đổi, còn bấm phòng 2 thì đèn phòng 1 không đổi. Thử làm sáng cả ba phòng.':
    'An arrow points to the room whose lamp changes: pressing room 1 changes the lamps in rooms 1 and 2, but pressing room 2 leaves room 1 alone. Try to light all three rooms.',
  'Máy đã thử cả {t} cách chọn phòng. Từ đây cần ít nhất {n} lần bấm: bấm mỗi phòng viền đậm một lần, thứ tự nào cũng được.':
    'The computer tried every choice of rooms, {t} in all. Fewest presses from here: {n}. Press each outlined room once, in any order.',
  'Máy đã thử cả {t} cách chọn phòng: không cách nào được. Mỗi công tắc đổi một số chẵn đèn, nên số đèn sáng luôn chẵn, trong khi số phòng là số lẻ.':
    'The computer tried every choice of rooms, {t} in all, and none works. Each switch changes an even number of lamps, so the number of lit lamps is always even, while the number of rooms is odd.',
  'Máy đã thử cả {t} cách chọn phòng: không cách nào được. Tòa nhà này có dây một chiều.':
    'The computer tried every choice of rooms, {t} in all, and none works. This building has one-way links.',
  'Phòng {i}, đèn sáng. Nối với: {list}': 'Room {i}, lamp on. Linked to: {list}',
  'Phòng {i}, đèn tắt. Nối với: {list}': 'Room {i}, lamp off. Linked to: {list}',
  'Phòng {i}, đèn sáng, nên bấm. Nối với: {list}': 'Room {i}, lamp on, suggested. Linked to: {list}',
  'Phòng {i}, đèn tắt, nên bấm. Nối với: {list}': 'Room {i}, lamp off, suggested. Linked to: {list}',
  'Phòng {i}, đang chọn. Nối với: {list}': 'Room {i}, selected. Linked to: {list}',
  'Phòng {i}. Nối với: {list}': 'Room {i}. Linked to: {list}',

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
  'đen': 'black',
  'trắng': 'white',
  'Hàng ô cần tô': 'Row of squares to colour',
  'Ô {i}: {color}': 'Square {i}: {color}',
  'Số ô trong hàng': 'Squares in the row',
  'Ghi hàng này': 'Add this row',
  'Đã đủ mọi hàng': 'My list is complete',
  'Chỉ một hàng còn thiếu': 'Show a missing row',
  'Xếp theo ô cuối': 'Sort by the last squares',
  'Máy đếm tới 21 ô': 'Count up to 21 squares',
  'Còn ô chưa tô, nên chưa ghi được.': 'Some squares are still blank, so this row cannot be added yet.',
  'Hàng này phạm luật, nên không ghi.': 'This row breaks the rule, so it was not added.',
  'Hàng này đã có trong danh sách.': 'This row is already in the list.',
  'Chưa đủ: vẫn còn hàng đúng luật chưa ghi.': 'Not complete: at least one allowed row is still missing.',
  'Hàng trên bàn đúng luật mà bạn chưa ghi.': 'The row on the board is allowed, and you have not added it yet.',
  'Không còn hàng nào thiếu.': 'No row is missing.',
  'Đủ rồi! Số hàng đúng luật: {k}.': 'Complete! Allowed rows: {k}.',
  'Có 2 ô đen liền nhau.': 'There are 2 black squares in a row.',
  'Có 3 ô trắng liền nhau.': 'There are 3 white squares in a row.',
  'Bấm từng ô để tô đen hoặc trắng.': 'Press each square to make it black or white.',
  'Đã ghi. Đổi màu vài ô để tìm hàng khác.': 'Added. Change some squares to find another row.',
  'Hàng này đúng luật và chưa ghi.': 'This row is allowed and not in the list yet.',
  'Không có 2 ô đen liền nhau, cũng không có 3 ô trắng liền nhau. Tìm cho đủ mọi hàng như vậy.':
    'Never 2 black squares in a row, and never 3 white squares in a row. Find every such row.',
  'Tìm đủ mà không cần máy giúp.': 'Found them all without help from the computer.',
  'Số hàng đã ghi: {k}': 'Rows in the list: {k}',
  'Che các ô trắng ở cuối mỗi hàng: phần còn lại luôn kết thúc bằng ô đen. Vậy đếm được từ các hàng ngắn hơn không?':
    'Cover the white squares at the end of each row: what remains always ends in black. Can you count from shorter rows, then?',
  'Cuối là ô đen': 'Ends in black',
  'Cuối là 1 ô trắng': 'Ends in 1 white',
  'Cuối là 2 ô trắng': 'Ends in 2 whites',
  'Số hàng đúng luật theo độ dài': 'Allowed rows by length',
  'Số ô': 'Squares',
  'Cuối đen': 'Ends black',
  'Cuối 1 trắng': 'Ends 1 white',
  'Cuối 2 trắng': 'Ends 2 whites',
  'Tất cả': 'All',
  'Các số cần tô màu': 'Numbers to colour',
  'Số {n}: {color}': 'Number {n}: {color}',
  'Số màu': 'Colours',
  'Hiện màu còn dùng được': 'Show colours still allowed',
  'Máy xem giúp': 'Check my work',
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

  // Mỗi số viết đúng n lần
  'Đếm hàng và cột của từng số': 'Count rows and columns for each number',
  'Xem bảng 10×10': 'Show a 10×10 grid',
  'Viết mỗi số từ 1 đến {n} đúng {n} lần.': 'Write each number from 1 to {n} exactly {n} times.',
  'Đừng để hàng hay cột nào có quá {k} số khác nhau. Chọn số rồi bấm hoặc quét vào ô.':
    'Let no row or column contain more than {k} different numbers. Pick a number, then click or drag.',
  'Con số ở cuối hàng, cuối cột đếm số các số khác nhau ở đó. Đừng để vượt quá {k}.':
    'The number at the end of each row and column counts the different numbers in it. Keep it at {k} or below.',
  'Hàng {i} có {m} số khác nhau.': 'Different numbers in row {i}: {m}.',
  'Cột {i} có {m} số khác nhau.': 'Different numbers in column {i}: {m}.',
  'Chỉ được nhiều nhất {k}. Số hàng và cột vượt mức: {c}.': 'At most {k} allowed. Rows and columns over the limit: {c}.',
  'Kín bảng mà không hàng, cột nào có quá {k} số khác nhau!': 'Grid full, and no row or column has more than {k} different numbers!',
  'Không thể ít hơn {k} được nữa.': 'Fewer than {k} is impossible.',
  'Số {x} đã đủ {n} ô. Chọn số khác, hoặc xoá bớt một ô.': 'The number {x} already fills {n} squares. Pick another number, or erase a square first.',
  'Đã tốt nhất rồi: bảng nào cũng có một hàng hoặc một cột có ít nhất {k} số khác nhau.':
    'This is the best possible: in every grid, some row or column contains at least {k} different numbers.',
  'Số {x}, đã viết {m} trên {n} ô': 'Number {x}, squares filled: {m} of {n}',
  'Số': 'Number',
  'Hàng + cột': 'Rows + columns',
  'Tổng': 'Total',
  'Cộng các con số ở cuối mọi hàng và mọi cột của bảng cũng được {sum}. Một số đã đủ {n} ô thì hàng + cột ít nhất là {least}.':
    'Adding the numbers at the ends of all rows and columns of the grid also gives {sum}. Once a number fills all its {n} squares, its rows + columns come to at least {least}.',
  'Bảng này trả lời câu a: hàng nào, cột nào cũng có không quá bốn chữ số khác nhau. Chọn một chữ số để xem nó nằm ở đâu.':
    'This grid answers part a: no row or column contains more than four different digits. Pick a digit to see where it is.',
  'Chữ số': 'Digit',
  'Chữ số {x} nằm trên {r} hàng và {c} cột, cộng lại là {sum}. Cả mười chữ số cộng lại là {total}.':
    'Digit {x}: rows {r}, columns {c}, together {sum}. All ten digits together: {total}.',

  // Hai ô chạm nhau nguyên tố cùng nhau
  'Chia khối 2×2': 'Cut into 2×2 blocks',
  'Xem bảng 8×8': 'Show an 8×8 grid',
  'Hai ô chạm nhau, kể cả chạm ở góc, phải là hai số nguyên tố cùng nhau. Chọn số rồi bấm hoặc quét vào ô.':
    'Squares that touch, even at a corner, must hold coprime numbers. Pick a number, then click or drag.',
  'Lặp nhiều nhất: {m} lần (số {list}). Hai ô chạm nhau phải là hai số nguyên tố cùng nhau.': 'Most repeated: {list} (×{m}). Squares that touch must hold coprime numbers.',
  '{a} và {b} chạm nhau mà cùng chia hết cho {d}.': '{a} and {b} touch, but both are divisible by {d}.',
  'Hai ô chạm nhau phải là hai số nguyên tố cùng nhau. Số cặp ô phạm luật: {k}.': 'Squares that touch must hold coprime numbers. Pairs breaking the rule: {k}.',
  'Máy chưa chắc: thế này phải xét quá lâu. Hãy điền thêm hoặc bớt vài ô rồi bấm lại.':
    'The computer is not sure: this position takes too long to settle. Fill in or erase a few squares, then press again.',
  'Bảng 8×8 này đúng luật, và không số nào lặp quá {k} lần. Ô vàng là số chẵn: mỗi khối 2×2 có đúng một ô.':
    'This 8×8 grid obeys the rule, and no number appears more than {k} times. Yellow squares hold even numbers: exactly one in each 2×2 block.',
  'Các ô trong một khối đều chạm nhau, nên mỗi khối có nhiều nhất một số chẵn. Số khối: {b}. Số ô chẵn hiện có: {e}. Vậy ít nhất {o} ô phải là 1, 3, 5 hoặc 7.':
    'All squares in a block touch one another, so each block holds at most one even number. Blocks: {b}. Even squares so far: {e}. So at least {o} squares must hold 1, 3, 5 or 7.',

  // Điền số theo bậc
  'Câu đố': 'Puzzle',
  'Vừa': 'Medium',
  'Tự do': 'Free',
  'Số đang điền': 'Number to write',
  'Máy điền tiếp': 'Let the computer continue',
  'Số nào phải lặp?': 'Which number must repeat?',
  'Xem bảng 20×20': 'Show a 20×20 grid',
  'Điền kín bảng, đừng để số nào lặp nhiều quá.': 'Fill the grid without repeating any number too often.',
  'Hai ô chung cạnh hơn kém không quá 1. Chọn số rồi bấm hoặc quét vào ô.': 'Neighbours differ by at most 1. Pick a number, then click or drag.',
  'Ô trống: {k}.': 'Empty squares: {k}.',
  'Lặp nhiều nhất: {m} lần (số {list}). Hai ô chung cạnh hơn kém nhau không quá 1.': 'Most repeated: {list} (×{m}). Neighbours differ by at most 1.',
  '{a} và {b} ở hai ô chung cạnh mà hơn kém nhau {d}.': '{a} and {b} share a side but differ by {d}.',
  'Chỉ được hơn kém nhau không quá 1. Số cặp ô phạm luật: {k}.': 'They may differ by at most 1. Pairs breaking the rule: {k}.',
  'Đúng luật. Lặp nhiều nhất: {m} lần (số {list}).': 'Legal. Most repeated: {list} ({m} times).',
  'Vẫn còn cách điền ít lặp hơn.': 'It can still be done with fewer repeats.',
  'Kín bảng mà không số nào lặp quá {m} lần!': 'Grid full, and no number appears more than {m} times!',
  'Trong {legal} cách điền đúng luật, chỉ {ways} cách làm được vậy.': 'Legal ways to fill this grid: {legal}. As good as this one: {ways}.',
  'Số cho sẵn không đổi được.': 'Given numbers cannot be changed.',
  'Số sai đường đầu tiên là số {x} ở hàng {r}, cột {c}. Trước khi điền nó, bạn vẫn còn cách đạt mức tốt nhất.':
    'The first number to go wrong is the {x} in row {r}, column {c}. Before you wrote it, the best result was still within reach.',
  'Chưa sai: từ đây vẫn còn cách đạt mức tốt nhất.': 'Nothing wrong so far: from here the best result is still within reach.',
  'Đã tốt nhất rồi: bảng nào cũng có số lặp ít nhất {n} lần.': 'Already the best: in every grid some number appears at least {n} times.',
  'Máy giữ các số còn đúng đường của bạn (số ô: {k}) rồi điền nốt.': 'The computer kept your numbers that had not gone wrong (squares kept: {k}) and filled in the rest.',
  'Máy điền một cách đạt mức tốt nhất.': 'The computer filled in one of the best possible grids.',
  'Hãy điền kín bảng cho đúng luật trước, rồi máy chỉ ra số đó.': 'Fill the whole grid legally first, then the computer will point the number out.',
  'Số {x} (ô vàng) có ở {where}, nên lặp ít nhất {n} lần. Bảng nào điền kín đúng luật cũng có một số như vậy.':
    'The number {x} (yellow) is in {where}, so it appears at least {n} times. Every full legal grid has a number like this.',
  'Một bảng 20×20 đúng luật, máy điền ngẫu nhiên. Số {x} (ô vàng) có ở {where}, nên lặp ít nhất 20 lần. Ở bảng này nó lặp {k} lần.':
    'A legal 20×20 grid, filled at random by the computer. The number {x} (yellow) is in {where}, so it appears at least 20 times. In this grid it appears {k} times.',
  'mọi hàng': 'every row',
  'mọi cột': 'every column',
  'Ô trống, hàng {r}, cột {c}': 'Empty square, row {r}, column {c}',
  'Số {x}, hàng {r}, cột {c}, cho sẵn': 'Number {x}, row {r}, column {c}, given',
  'Số {x}, số ô đã có: {m}': 'Number {x}, squares so far: {m}',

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
