# Combina – kế hoạch

## Mục tiêu
Một web nhiều trò, gắn vào Thanh's City, gom các bài tổ hợp cuối đề thi Toán (vào 10 chuyên, HSG lớp 9–12 cấp tỉnh/thành phố). Mỗi bài chơi được, và máy kiểm được đúng sai.

## Dạng bài và bộ máy
| Dạng | Người chơi làm gì | Máy làm gì | Trạng thái |
|---|---|---|---|
| Trò chơi hai người (bốc sỏi, Nim, trò trên bảng) | Đấu máy hoặc đấu bạn | Thế thắng/thua, nước sai đầu tiên, chu kì có chứng minh | Có: `core/`, `ui/play.js` |
| Tô màu / xây dựng / cực trị | Tự tô, tự xây cấu hình | Kiểm luật, vét cạn bảng nhỏ, lập luận đếm | Có: tô màu tránh hình chữ nhật |
| Quá trình theo luật (lan màu, biến đổi bảng) | Chọn bước đi, xem chạy | Vét cạn mọi lựa chọn với bảng nhỏ | Có: lan màu |
| Bất biến (có về được trạng thái X không) | Bấm từng thao tác | Tìm hết trạng thái đạt được với bảng nhỏ | Chưa làm |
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
| 2012 viên sỏi, bốc 1–30 | Tuyển sinh 10 chuyên Thái Nguyên 2012–2013, đề chuyên Tin, Câu 3b | Nháp. Bản đánh máy (VnDoc); tìm bản scan ngày 19/12/2026 chưa thấy |
| Lấy 4, 5 hoặc 7 viên | Tuyển sinh 10 chuyên Hải Phòng 2017–2018, Toán chuyên | Nháp. Bản đánh máy, chỉ có ý b; chưa rõ số bài; tìm bản scan ngày 19/12/2026 chưa thấy (thử tìm theo "chuyên Trần Phú 2017") |

Ba bài kinh điển (một đống, Nim, Chomp) không gắn nguồn đề thi.

### Ứng viên tiếp theo
- Tuyển sinh 10 chuyên Lam Sơn (Thanh Hóa) 2024–2025, Câu V: hai người gạch số từ 1 đến 47, mỗi lượt 5 số, người kia trả số bi bằng hiệu hai số còn lại (n = 27 và n = 26). Cần bộ máy trò chơi có điểm. Mới thấy bản đánh máy trên tuyensinh247, có chỗ sai chính tả nên phải tìm bản scan.
- HSG Toán 9 Tuyên Quang 2025–2026: chưa đọc đề (đề nằm trong PDF trên mathvn).
- Mở rộng sang HSG lớp 10–12 và đề chọn đội tuyển tỉnh.

## Ý tưởng tiếp theo
- Bộ máy bất biến và bộ máy đếm (bảng trên).
- Lọc trang chủ theo dạng bài và theo lớp.

## Đã làm
- Lõi chung cho trò hai người: bộ giải có ghi nhớ, xem lại ván (nước sai đầu tiên từng người; thua mà không sai thì không chúc mừng; mức Dễ chỉ ra nước máy sai), thử nước của đối thủ sau một nước đúng.
- Một đống với tập nước đi S bất kì, luật thường và luật "ai bốc cuối thì thua"; tìm chu kì kèm chứng minh (đoạn trùng dài max S); test vét cạn.
- Nim (XOR, đối chiếu vét cạn), Chomp (người đi trước thắng mọi bảng trừ 1×1, vét cạn đến 6×6).
- Câu đố tô ba màu (tìm hình chữ nhật, lập luận đếm, máy thử tô tránh), lan màu (vét cạn mọi cách chọn ô).
- Trang tĩnh không phụ thuộc gói ngoài, CSP chặt, test bảo mật, công cụ chụp màn hình.
- Hai ngôn ngữ (tiếng Việt, tiếng Anh) cho giao diện và nội dung bài, có test báo câu thiếu bản dịch.
