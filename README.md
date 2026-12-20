# Combina · Toán tổ hợp chơi được

Bài cuối trong đề thi Toán lớp 9–12 thường là bài tổ hợp: trò chơi bốc sỏi, tô màu bảng, biến đổi theo luật. Combina biến từng bài thành thứ chơi được. Máy biết thế nào thắng, thế nào thua, và chỉ ra nước sai đầu tiên của bạn.

- **Trò chơi hai người**: đấu với máy (Khó/Dễ) hoặc với bạn. Hết ván thì xem lại: nước sai đầu tiên của từng người, nước đúng lúc đó, và thử đi thay đối thủ để xem máy đáp.
- **Bảng thắng/thua**: máy tô mọi thế từ 0 đến 40, tìm chu kì và chứng minh chu kì đó lặp mãi, rồi áp vào số lớn trong đề (như n = 2012).
- **Câu đố**: tô bảng, lan màu… Máy kiểm luật, vét cạn với bảng nhỏ, và chỉ ra lập luận đếm khi nó đủ để kết luận.
- Hai ngôn ngữ: tiếng Việt và tiếng Anh, chọn ở đầu trang (hoặc `?lang=en` trên địa chỉ).
- Mỗi bài đề thi được viết lại bằng lời của Combina, ghi rõ nguồn (kì thi, năm, số câu) và mức đối chiếu với đề gốc. Lời giải tự viết.

## Chạy

Cần Node ≥ 22. Không có gói phụ thuộc, không cần `npm install`.

```sh
npm start      # http://localhost:8080
npm test       # test vét cạn cho lõi, câu đố, danh mục bài và bảo mật
npm run shot   # (khi đang chạy npm start) chụp mọi trang vào var/shots/, báo lỗi console
```

Bài nháp (chưa duyệt) chỉ hiện khi chạy trên máy nhà.

## Cấu trúc

```
web/                 toàn bộ trang (Render chỉ đăng thư mục này)
  index.html
  css/style.css
  js/app.js          trang chủ, trang bài, biển dẫn Thanh's City
  js/core/           lõi chung: Game, bộ giải có ghi nhớ, xem lại ván
  js/games/          luật từng trò: một đống (tập nước đi bất kì, luật thường/ai bốc cuối thua), Nim, Chomp
  js/puzzles/        câu đố: tô màu tránh hình chữ nhật, lan màu
  js/ui/             giao diện chơi chung, bàn vẽ SVG, bảng thắng/thua
  js/problems/       mỗi bài một file; index.js là danh mục
  js/lib/dom.js      dựng DOM an toàn (không dùng chuỗi HTML)
  js/lib/i18n.js     tr()/loc(): hai ngôn ngữ
  js/i18n/en.js      bản tiếng Anh của giao diện
tests/               node --test
tools/serve.js       server tĩnh cho máy nhà, cùng header bảo mật với render.yaml
tools/screenshot.js  chụp màn hình bằng Chrome headless
docs/PROJECT.md      kế hoạch, quy trình lấy đề, danh sách bài
```

## Thêm một bài

1. Tạo `web/js/problems/<id>.js` theo kiểu `Problem` trong `web/js/problems/index.js` (xem một bài có sẵn cùng dạng), kèm khối `en: {…}` bản tiếng Anh.
2. Thêm một dòng import vào `web/js/problems/index.js`.
3. Luật mới: thêm logic thuần vào `web/js/games/` hoặc `web/js/puzzles/` kèm test vét cạn; trò hai người thì khai một `Game` và một `Board`, phần chơi và xem lại ván có sẵn.
4. `npm test`, `npm start`, `npm run shot`.

Quy tắc ghi nguồn và duyệt bài: xem `CLAUDE.md` và `docs/PROJECT.md`.
