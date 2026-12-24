# Combina – kế hoạch

## Mục tiêu
Một web nhiều trò, gắn vào Thanh's City, gom các bài tổ hợp cuối đề thi Toán (vào 10 chuyên, HSG lớp 9–12 cấp tỉnh/thành phố). Mỗi bài chơi được, và máy kiểm được đúng sai.

## Dạng bài và bộ máy
| Dạng | Người chơi làm gì | Máy làm gì | Trạng thái |
|---|---|---|---|
| Trò chơi hai người (bốc sỏi, Nim, trò trên bảng) | Đấu máy hoặc đấu bạn | Thế thắng/thua, nước sai đầu tiên, chu kì có chứng minh | Có: `core/`, `ui/play.js` |
| Tô màu / xây dựng / cực trị | Tự tô, tự xây cấu hình | Kiểm luật, vét cạn bảng nhỏ, lập luận đếm | Có: tô màu tránh hình chữ nhật (tô được tới 10×10) |
| Quá trình theo luật (lan màu, biến đổi bảng) | Chọn bước đi, xem chạy | Vét cạn mọi lựa chọn với bảng nhỏ | Có: lan màu |
| Bất biến (có về được trạng thái X không) | Bấm từng thao tác | Xét hết các cách, chỉ cách ngắn nhất hoặc báo không được | Có: bảng đèn, lật đồng xu, đổi dấu, thay hai số |
| Đếm (có bao nhiêu cách) | Dựng từng cách với n nhỏ | Đếm, hiện dãy số để đoán công thức | Chưa làm |
| Trò chơi có điểm (một bên muốn lớn, một bên muốn nhỏ) | Đấu máy | Minimax theo giá trị, không chỉ thắng/thua | Chưa làm |

## Quy trình lấy đề
1. Tìm tờ đề gốc (ảnh scan/PDF có tiêu đề Sở, chữ "Đề chính thức"). Trang tổng hợp đề chỉ dùng để tìm đường tới đề gốc.
2. Ghi nguồn đúng như tiêu đề đề: kì thi, Sở/trường, năm học, môn, số câu. Ghi `checked: 'ban-scan'` nếu đã xem ảnh scan, `'ban-danh-may'` nếu mới thấy bản đánh máy lại.
3. Viết lại đề bằng lời của mình. Tự giải và tự viết lời giải; kiểm đáp số bằng test.
4. Để `status: 'nhap'`. Chủ dự án duyệt rồi mới đổi sang `'da-duyet'`.

## Danh sách bài

### Đang có
| Bài | Nguồn | Đối chiếu |
|---|---|---|
| Bảng 12×12 tô ba màu | HSG cấp tỉnh Thanh Hóa 2025–2026, Toán THCS, Câu 10 | Ảnh scan đề chính thức · đã duyệt 20/12/2026 |
| Màu đỏ lan trên bảng 3×3 | HSG THCS cấp thành phố Cần Thơ 2025–2026 (khoá 03/3/2026), Câu 7 | Ảnh scan đề chính thức · đã duyệt 20/12/2026 |
| Tách số tới khi chỉ còn 1 và 2 | HSG lớp 9 THCS cấp tỉnh Ninh Bình 2024–2025 (thi 18/02/2025), Bài 5 | Ảnh scan đề chính thức · đã duyệt 22/12/2026 |
| 16 bóng đèn đổi ba màu | HSG thành phố THCS Huế 2025–2026, Câu 6 | Ảnh scan đề chính thức · đã duyệt 22/12/2026 |
| Lật 10 trong 2025 đồng xu | HSG cấp tỉnh lớp 9 Lai Châu 2024–2025 (thi 15/4/2025), Câu 5b | Ảnh scan đề chính thức · đã duyệt 22/12/2026 |
| Trò chơi đổi dấu | HSG cấp tỉnh lớp 9 Tuyên Quang 2025–2026, vòng sơ loại cấp cụm, Câu 5 | Ảnh scan đề chính thức · đã duyệt 22/12/2026 |
| Thay hai số tới khi còn một số | HSG cấp tỉnh lớp 9 Thái Nguyên 2025–2026, Bài 6 | Ảnh scan đề chính thức · đã duyệt 22/12/2026 |
| Thay hai số bằng hiệu của chúng | HSG cấp tỉnh lớp 9 THCS Lạng Sơn 2025–2026, Câu 5 | Ảnh scan đề chính thức · đã duyệt 24/12/2026 |
| Tô màu các số, tránh hiệu chính phương | Chọn đội tuyển dự thi HSG quốc gia Lâm Đồng 2026–2027 (thi 15/9/2026), Câu 5 | Ảnh scan đề chính thức · đã duyệt 24/12/2026 |
| 2012 viên sỏi, bốc 1–30 | Tuyển sinh 10 chuyên Thái Nguyên 2012–2013, đề chuyên Tin, Câu 3b | Nháp. Bản đánh máy (VnDoc); tìm bản scan ngày 19/12/2026 chưa thấy |
| Lấy 4, 5 hoặc 7 viên | Tuyển sinh 10 chuyên Hải Phòng 2017–2018, Toán chuyên | Nháp. Bản đánh máy, chỉ có ý b; chưa rõ số bài; tìm bản scan ngày 19/12/2026 chưa thấy (thử tìm theo "chuyên Trần Phú 2017") |

Ba bài kinh điển (một đống, Nim, Chomp) không gắn nguồn đề thi.

### Ứng viên tiếp theo
- Tuyển sinh 10 chuyên Lam Sơn (Thanh Hóa) 2024–2025, Câu V: hai người gạch số từ 1 đến 47, mỗi lượt 5 số, người kia trả số bi bằng hiệu hai số còn lại (n = 27 và n = 26). Cần bộ máy trò chơi có điểm. Mới thấy bản đánh máy trên tuyensinh247, có chỗ sai chính tả nên phải tìm bản scan.
- HSG cấp tỉnh lớp 9 Phú Thọ 2024–2025, Phần III Câu 4: 2035 viên bi, bốc 11–19, ai bốc cuối thì thua (bộ máy một đống làm được ngay). Đã đọc PDF có chữ "Đề chính thức", nhưng là file chữ, chưa thấy ảnh scan.
- HSG THCS cấp tỉnh Sóc Trăng 2024–2025, Bài 5b: 2026 thẻ số, tổng chẵn thì thắng. Cũng mới có file chữ.
- HSG cấp tỉnh lớp 9 Lạng Sơn 2024–2025: bảng 8×8 điền các số từ 1 đến 8, hai ô chung cạnh hoặc chung góc nguyên tố cùng nhau; chứng minh có số xuất hiện ít nhất 11 lần. Chưa mở PDF. https://thcs.toanmath.com/2025/03/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2024-2025-so-gddt-lang-son.html
- HSG cấp tỉnh lớp 9 Bắc Ninh 2025–2026: bảng 20×20 điền số nguyên, hai ô chung cạnh hơn kém nhau không quá 1; chứng minh có số xuất hiện ít nhất 11 lần. Chưa mở PDF. https://thcs.toanmath.com/2026/01/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2025-2026-so-gddt-bac-ninh.html
- HSG cấp tỉnh THCS Gia Lai 2025–2026: bảng 2026×2026, màu lan theo cách so các số trong hàng và cột; tìm số ô ban đầu ít nhất. Chưa mở PDF. https://thcs.toanmath.com/2026/03/de-chon-hoc-sinh-gioi-tinh-toan-thcs-nam-2025-2026-so-gddt-gia-lai.html
- Chọn đội tuyển dự thi HSG quốc gia Cần Thơ 2025–2026 (khoá 22/8/2025), Câu 5: tô 21 ô đen trắng, không có 2 ô đen liền nhau, không quá 2 ô trắng liền nhau; đếm số cách (máy đếm được 616). Đã xem ảnh scan. Sẽ là bài đếm đầu tiên. https://toanmath.com/2025/08/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2025-2026-so-gddt-can-tho.html
- Chọn đội tuyển dự thi HSG quốc gia Hà Tĩnh 2025–2026, ngày thi thứ hai: trò chơi trên bảng 8×8, một người đánh dấu ô, một người đặt domino. Ảnh scan chỉ có ngày thứ nhất, bài này mới thấy bản gõ lại nên chưa dùng được. https://toanmath.com/2025/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2025-2026-so-gddt-ha-tinh.html
- Tìm thêm đề HSG lớp 10–12 và đề chọn đội tuyển tỉnh.

## Ý tưởng tiếp theo
- Bộ máy đếm (bảng trên).
- Lọc trang chủ theo dạng bài và theo lớp.

## Đã làm
- Lõi chung cho trò hai người: bộ giải có ghi nhớ, xem lại ván (nước sai đầu tiên từng người; thua mà không sai thì không chúc mừng; mức Dễ chỉ ra nước máy sai), thử nước của đối thủ sau một nước đúng.
- Một đống với tập nước đi S bất kì, luật thường và luật "ai bốc cuối thì thua"; tìm chu kì kèm chứng minh (đoạn trùng dài max S); test vét cạn.
- Nim (XOR, đối chiếu vét cạn), Chomp (người đi trước thắng mọi bảng trừ 1×1, vét cạn đến 6×6).
- Câu đố tô ba màu (tìm hình chữ nhật, lập luận đếm, máy tô tránh được tới bảng 10×10), lan màu (vét cạn mọi cách chọn ô).
- Dạng "biến đổi": bảng đèn, lật đồng xu, đổi dấu hàng và cột, thay hai số. Máy xét hết các cách, đưa cách ngắn nhất, hoặc chỉ ra bất biến khi không làm được.
- Trang tĩnh không phụ thuộc gói ngoài, CSP chặt, test bảo mật.
- Giao diện 1.0 "vở ô ly và bút đỏ": khoanh nước sai đầu tiên, điểm 10 cho ván không sai hoặc lời giải ngắn nhất, đường "ai đang nắm thế thắng", bản tối như bảng phấn, chơi thử ngay trên trang chủ, trang "Máy nghĩ thế nào".
- Bộ công cụ chạy trên trình duyệt thật: bấm thử (`e2e`), chụp và kiểm bố cục (`shot`), tạo ảnh cho README và thẻ chia sẻ (`images`).
- Hai ngôn ngữ (tiếng Việt, tiếng Anh) cho giao diện và nội dung bài, có test báo câu thiếu bản dịch.
