# Combina – ghi chú cho trợ lý

Toán tổ hợp chơi được: trò chơi và câu đố lấy từ bài cuối đề thi Toán lớp 9–12. Trang tĩnh, không bundler, không framework, không phụ thuộc gói ngoài.

## Nguyên tắc
- Điểm riêng của sản phẩm: **máy tính được thế nào thắng, thế nào thua (hoặc làm được hay không), và chỉ ra nước sai đầu tiên**. Chỉ đưa vào bài có luật rõ để máy kiểm được: trò chơi hai người, câu đố tô màu/xây dựng, biến đổi theo luật, đếm với số nhỏ. Bài chỉ có chứng minh, không có trường hợp nhỏ để thử, thì không đưa vào.
- JavaScript thuần, ES modules (`<script type="module">`), kiểu dữ liệu ghi bằng JSDoc. Mọi file trong `web/js/core`, `web/js/games`, `web/js/puzzles` là logic thuần, không đụng DOM, để test trong Node.
- Lõi chung: mỗi trò hai người là một đối tượng `Game` (`moves`, `play`, `key`, `moveKey`, `describe`, tuỳ chọn `terminalWin`, `oracle`) trong `web/js/core/game.js`. Bộ giải (`solver.js`), xem lại ván (`review.js`) và giao diện chơi (`web/js/ui/play.js`) viết một lần, dùng cho mọi trò. Trò mới chỉ thêm logic + một `Board` để vẽ.
- Công thức nhanh (`oracle`) nào cũng phải có test vét cạn đối chiếu với tìm kiếm.
- Xem lại ván: thua mà không đi sai (thế đầu là thế thua, máy đi đúng hết) thì không chúc mừng, nói rõ và gợi ý đổi người đi trước. Mức Dễ: chỉ ra nước máy đi sai đã cho người chơi cơ hội. Hai người: nước sai đầu tiên của từng người.
- Viết "chưa ai tìm ra công thức chung", không viết "không có công thức chung", khi chưa có chứng minh là không có.
- Nút to (≥ 40px), có `focus-visible`, bấm được bằng bàn phím: `clickable()` cho hình SVG, `arrowKeys()` cho bàn nhiều ô, `keepFocus()` khi vẽ lại, đều trong `web/js/ui/keys.js`.
- Ván mở ra lúc đầu phải là ván người chơi thắng được nếu đi đúng. Trò có cài đặt thì khai ván đầu ở hằng `START` của file bài; trò mới thêm một dòng kiểm vào `tests/problems.test.js`.
- Dòng trạng thái không để lộ ý chính của lời giải; quy luật và gợi ý nằm sau một nút.

## Giao diện
- Ý tưởng "vở ô ly và bút đỏ": trang là vở ô ly (bản tối là bảng phấn), máy là người chấm bài. Màu đỏ và chữ viết tay của bút chấm (`web/js/ui/redPen.js`) chỉ dùng cho **lời chấm của máy**: khoanh nước sai đầu tiên, điểm 10.
- CSS chia bốn file: `tokens.css` (màu, cỡ, bóng, hai bản sáng tối), `base.css` (khung trang, nút, chữ), `play.css` (phần chơi, xem lại ván), `boards.css` (từng loại bàn). Màu mới khai ở `tokens.css` đủ cả hai bản; `tests/theme.test.js` tính độ tương phản.
- CSP chặn `style="…"` viết trong HTML; đặt kiểu bằng lớp, hoặc bằng thuộc tính `style` của phần tử qua JS.
- Trang nằm trong `web/js/pages/`. Thẻ bài ở trang chủ là một đường link, nên hình `thumb` không được chứa nút.
- Trên điện thoại, bảng rộng kéo ngang được và nút cần bấm luôn nhìn thấy. Tôn trọng `prefers-reduced-motion`.
- Thêm file JS (trừ file bài) thì thêm dòng `modulepreload` tương ứng vào `web/index.html`; `tests/site.test.js` báo dòng thiếu hoặc thừa.

## Hai ngôn ngữ
- Giao diện có tiếng Việt (bản gốc) và tiếng Anh; nút đổi ngôn ngữ ở đầu trang. Lựa chọn lấy từ `?lang=en|vi` trên địa chỉ, rồi localStorage `combina.lang`, rồi ngôn ngữ trình duyệt: có tiếng Việt thì tiếng Việt, không thì tiếng Anh (`pickLang()`). Đoán theo trình duyệt thì không lưu.
- Câu tiếng Việt là khoá dịch: trong JS bọc `tr('câu')` (`web/js/lib/i18n.js`), rồi thêm bản tiếng Anh vào `web/js/i18n/en.js`. Không ghép câu từ nhiều mảnh; dùng `{tên}` để chèn. Tránh câu tiếng Anh phụ thuộc số ít/số nhiều ("Stones: {n}" thay vì "{n} stones").
- Nội dung bài (tên, đề, lời giải, nguồn) có bản tiếng Anh trong khối `en: {…}` của từng file bài; lấy ra bằng `loc()` và `sourceOf()`.
- `tests/i18n.test.js` báo câu thiếu/thừa, chỗ `{tên}` lệch, chữ tiếng Việt chưa bọc `tr()`, và bài thiếu bản tiếng Anh. Dòng cố ý giữ nguyên chữ (tên ngôn ngữ, lỗi cho lập trình viên) ghi chú `// không dịch`.

## Bảo mật
- Không gán chuỗi HTML thô (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`), không `eval`/`new Function`. Dựng DOM bằng `h()`/`s()`/`prose()` trong `web/js/lib/dom.js`. `tests/site.test.js` chặn các thứ này.
- Không tải script, style, font hay ảnh từ nơi khác. Header bảo mật (CSP chặt, nosniff, no-referrer, Permissions-Policy) khai **một chỗ** trong `render.yaml`; `tools/serve.js` đọc lại khi chạy máy nhà. `index.html` có thêm CSP dạng meta (không có `frame-ancestors`, vì meta không hỗ trợ).
- Không thu thập dữ liệu người chơi, không cookie. localStorage chỉ có một khoá `combina.lang` (lưu 'vi' hoặc 'en'). Muốn lưu thêm gì thì đề xuất trước.
- Link ra ngoài: `target="_blank" rel="noopener noreferrer"`.

## Nội dung đề thi
- Mỗi bài là một file trong `web/js/problems/` theo kiểu `Problem` (mô tả trong `web/js/problems/index.js`), rồi thêm một dòng import vào `index.js`. Id: `<ts10|hsg9|hsg10|hsg11|hsg12|thpt>-<tỉnh>-<năm>-<câu>`.
- `source.place` là tỉnh/thành hiện trên thẻ bài, viết y như trong `source.exam`. Bản tiếng Anh viết địa danh theo tiếng Anh, không dấu (Hanoi, Hue, Ho Chi Minh City): `placeInEnglish()` đổi trên thẻ bài, còn `en.source.exam` và `README.md` tự viết. `tests/i18n.test.js` báo chữ có dấu còn sót.
- Chỉ ghi nguồn (kì thi, Sở/trường, năm học, số câu) cho bài **đã đọc trong tờ đề**. `checked: 'ban-scan'` khi đã xem ảnh scan đề chính thức; `'ban-danh-may'` khi mới thấy bản đánh máy lại. Ghi sai nguồn còn tệ hơn không ghi.
- Đề viết lại bằng lời của mình, không chép nguyên văn. Lời giải tự viết, không chép từ sách hay trang giải đề.
- Bài mới luôn `status: 'nhap'`: chỉ hiện trên localhost. Chỉ chủ dự án đổi sang `'da-duyet'` sau khi kiểm đề, nguồn và lời giải.
- Khẳng định toán học trên trang (đáp số, chu kì, "luôn có") phải có test trong `tests/`.
- Duyệt bài thì thêm một dòng vào bảng bài trong `README.md` (tiếng Anh) và `README.vi.md`; test báo nếu quên hoặc ghi lệch tên, tỉnh, năm.

## Thanh's City
- Combina là sản phẩm của công trình **Trường học** (mã `truong-hoc`) ở Thanh's City: https://thanhcity.onrender.com/#truong-hoc. Địa chỉ thật: https://combina-m17o.onrender.com/. Câu giới thiệu trên thành phố: "Học Toán tổ hợp tương tác, biến bài khó thành trò khám phá". Thành phố chỉ dẫn link tới đây, không dùng chung đăng nhập, dữ liệu hay theo dõi.
- Biển dẫn cuối mọi trang: `#city-sign` (hằng số `CITY_SIGN`) và `#city-links` (năm sản phẩm khác, hằng số `CITY_LINKS`), đều trong `web/js/app.js`, chỉ sửa ở đó; sau này thay bằng danh sách chung của thành phố. Chỉ là link mở tab mới: không cookie, không lưu, không gọi mạng thêm. Tên công trình: "Trường học" ở bản tiếng Việt, "The School" ở bản tiếng Anh.
- Đổi tên, địa chỉ hay câu giới thiệu trên thành phố: báo chủ thành phố để hai bên đổi cùng lúc. Repo này không sửa repo thành phố.
- `CHANGELOG.md`: thay đổi người chơi thấy được thì thêm một dòng tiếng Việt viết cho người chơi, nhóm theo ngày lên `main`, mới nhất ở trên.

## Quy trình git
- Không bao giờ push thẳng lên `main`. Mọi thay đổi: tạo nhánh mới từ `main` → commit → push nhánh → mở PR → merge → xoá nhánh.
- Chủ dự án tự chạy các lệnh git (từ `git add` đến xoá nhánh). Trợ lý chỉ đưa lệnh PowerShell theo thứ tự, kèm **Title** và **Description** của PR để dán vào GitHub. Trợ lý không tự chạy `git add`, `git commit`, `git push`, `git merge`, `git branch -d`.
- Tên nhánh: `feat/…` (tính năng, bài mới), `fix/…` (sửa lỗi), `docs/…` (tài liệu), viết thường, không dấu, nối bằng `-`.
- Title và Description của PR **luôn viết bằng tiếng Anh**: Title ngắn gọn; Description có bốn mục Context / Changes / Compatibility / Testing. PR thêm hay duyệt bài thì **Title phải nêu tên bài** (ví dụ "Add Tuyên Quang 2025–2026 Question 5: The sign-flipping game").
- Không thêm dòng ghi công Claude vào commit hay PR.

## Lệnh
- `npm start` → server tĩnh cổng 8080 (`tools/serve.js`, phục vụ `web/`). `npm test` → `node --test "tests/*.test.js"`. CI chạy Node 22 và 24.
- Ba lệnh dưới đây lái Chrome/Edge headless qua DevTools (`tools/browser.js`, `tools/site.js`), tự mở server riêng nên không cần `npm start`. Thêm `-- chữ` để chỉ chạy phần có tên chứa chữ đó.
  - `npm run e2e`: bấm thử như người chơi (chuột, bàn phím, ngón tay, hai ngôn ngữ, nháp ẩn trên trang thật). Sửa hành vi thì thêm ca vào `tools/e2e.js`.
  - `npm run shot`: chụp mọi trang vào `var/shots/` ở cỡ máy tính và điện thoại, sáng và tối, hai ngôn ngữ; báo lỗi console, tràn ngang, nút nhỏ, chữ bị cắt. Bài mới tự có cảnh; trạng thái phải bấm mới thấy thì thêm vào `STATES` trong `tools/screenshot.js`.
  - `npm run images`: tạo lại ảnh chia sẻ, biểu tượng và ảnh trong README. Chạy lại khi giao diện đổi.
- Deploy: Render Blueprint `render.yaml`, trang tĩnh, chỉ đăng thư mục `web/`, tự deploy khi push `main`. Repo: https://github.com/thanhtq2701-alt/combina.
- Giấy phép Apache-2.0 (giống dualface).
