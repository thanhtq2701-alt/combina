# Combina – kế hoạch

## Mục tiêu
Một web nhiều trò, gắn vào Thanh's City, gom các bài tổ hợp cuối đề thi Toán (vào 10 chuyên, HSG lớp 9–12 cấp tỉnh/thành phố). Mỗi bài chơi được, và máy kiểm được đúng sai.

## Dạng bài và bộ máy
| Dạng | Người chơi làm gì | Máy làm gì | Trạng thái |
|---|---|---|---|
| Trò chơi hai người (bốc sỏi, Nim, trò trên bảng) | Đấu máy hoặc đấu bạn | Thế thắng/thua, nước sai đầu tiên, chu kì có chứng minh | Có: `core/`, `ui/play.js` |
| Tô màu / xây dựng / cực trị | Tự tô, tự xây cấu hình | Kiểm luật, vét cạn bảng nhỏ, lập luận đếm | Có: tô màu tránh hình chữ nhật (tô được tới 10×10), tô màu các số, điền số ít lặp nhất |
| Quá trình theo luật (lan màu, biến đổi bảng) | Chọn bước đi, xem chạy | Vét cạn mọi lựa chọn với bảng nhỏ | Có: lan màu |
| Bất biến (có về được trạng thái X không) | Bấm từng thao tác | Xét hết các cách, chỉ cách ngắn nhất hoặc báo không được | Có: bảng đèn, lật đồng xu, đổi dấu, thay hai số |
| Đếm (có bao nhiêu cách) | Dựng từng cách với n nhỏ | Đếm, hiện dãy số để đoán công thức | Có: tô ô đen trắng |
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
| Tô 21 ô đen trắng | Chọn đội tuyển HSG THPT dự thi quốc gia Cần Thơ 2025–2026 (khoá 22/8/2025), Câu 5 | Ảnh scan đề chính thức · đã duyệt 24/12/2026 |
| Trò chơi 99 tấm thẻ | Lập đội tuyển dự thi HSG quốc gia THPT Bình Phước 2023–2024 (ngày thi thứ nhất 14/9/2023), Câu 4 | Ảnh scan đề chính thức · đã duyệt 24/12/2026 |
| Màu lan trên bảng 2026×2026 | HSG cấp tỉnh THCS Gia Lai 2025–2026 (thi 24/3/2026), Câu 5 | Ảnh scan đề chính thức · đã duyệt 24/12/2026. Chữ "tùy ý" trong đề được hiểu là tự chọn ô |
| Số lặp lại trên bảng 20×20 | HSG cấp tỉnh lớp 9 Bắc Ninh 2025–2026, Phần II, Câu 5, ý 2 | Ảnh scan đề chính thức (mã đề 194) · đã duyệt 24/12/2026. Đề hỏi 11 lần; trang chứng minh thêm luôn có số lặp ít nhất 20 lần, và 20 là tốt nhất |
| Bốc kẹo, không lặp số vừa bốc | Tuyển sinh lớp 10 Hà Nội 2021–2022, môn Toán (chuyên Tin), thi 14/6/2021, Bài V | Ảnh scan đề chính thức · đã duyệt 24/12/2026. Đề hỏi n = 7 và n = 22; trang chứng minh thêm người đi trước thua đúng khi n chia 13 dư 0 hoặc 7 |
| 2012 viên sỏi, bốc 1–30 | Tuyển sinh 10 chuyên Thái Nguyên 2012–2013, đề chuyên Tin, Câu 3b | Nháp. Bản đánh máy (VnDoc); tìm bản scan ngày 19/12/2026 chưa thấy |
| Lấy 4, 5 hoặc 7 viên | Tuyển sinh 10 chuyên Hải Phòng 2017–2018, Toán chuyên | Nháp. Bản đánh máy, chỉ có ý b; chưa rõ số bài; tìm bản scan ngày 19/12/2026 chưa thấy (thử tìm theo "chuyên Trần Phú 2017") |

Ba bài kinh điển (một đống, Nim, Chomp) không gắn nguồn đề thi.

### Ứng viên tiếp theo
Ba đề tuyển sinh lớp 10 chuyên dưới đây đã xem ảnh trang đề có tên Sở và "Đề chính thức" (24/12/2026):
- Hà Nội 2022–2023, chuyên Tin (20/6/2022), Bài V (1,0 điểm): hai số trên bảng, mỗi lượt bớt một số đi một ước của nó; hỏi cách thắng với (2022; 2023) và (2022; 1981). https://thcs.toanmath.com/2022/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-tin-nam-2022-2023-so-gddt-ha-noi.html
- Hà Nội 2024–2025, chuyên Toán (10/6/2024), Câu V (1,0 điểm): bảng 6×6, tô trước k ô, ô kề ít nhất hai ô đỏ thì đỏ theo; tìm k nhỏ nhất. Gần giống bài lan màu Cần Thơ và Gia Lai. https://thcs.toanmath.com/2024/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2024-2025-so-gddt-ha-noi.html
- Sóc Trăng 2024–2025 (chuyên), Bài 7 (0,5 điểm): 2024 viên kẹo, mỗi lượt lấy 1 đến 4 viên. Bộ máy một đống làm được ngay, nhưng quá giống bài đã có. https://thcs.toanmath.com/2024/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2024-2025-so-gddt-soc-trang.html

Chưa thấy tờ đề, cần tìm: Hà Nội 2023–2024 (hai túi kẹo 18 và 21 viên; ảnh trên trang là đề chuyên Toán, không có bài này, có lẽ thuộc đề chuyên Tin) và Huế 2026–2027 (2n chồng vở, bỏ k chồng rồi tách k chồng).

- HSG cấp tỉnh lớp 12 Gia Lai 2021–2022, bảng A (thi 22/12/2021), Câu 5 (3,0 điểm): mỗi phòng có một đèn và một công tắc; bấm công tắc thì đổi đèn phòng đó và các phòng được nối với nó; chứng minh từ tắt hết luôn làm sáng hết được. Đã xem ảnh scan trang đề có tên Sở và "Đề thi chính thức" (24/12/2026). Máy xét mọi cách nối tới 6 phòng: luôn được. Phải hiểu nối là hai chiều: nối một chiều thì có phản ví dụ từ 3 phòng. https://toanmath.com/2021/12/de-thi-chon-hoc-sinh-gioi-toan-12-cap-tinh-nam-2021-2022-so-gddt-gia-lai.html
- Chọn đội tuyển dự thi HSG quốc gia Hà Tĩnh 2022–2023, ngày thứ nhất 22/9/2022, Bài 4 (5 điểm): m bi đen, n bi trắng trong m + n hộp; mỗi bước đẩy một bi đen sang phải và một bi trắng sang trái, hai hộp cách nhau một số chẵn; hỏi khi nào đổi chỗ được hai màu. Đã xem ảnh scan trang đề có "Đề thi chính thức" (24/12/2026). Máy thử với m tới 4, n tới 5: được đúng khi m · n chẵn (chưa chứng minh). https://toanmath.com/2022/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-nam-2022-2023-so-gddt-ha-tinh.html
- Lập đội tuyển dự thi HSG quốc gia Tiền Giang 2024–2025 (17/9/2024), Bài 4 (5,0 điểm): bảng 10×10 viết mỗi chữ số 10 lần; có thể để mỗi hàng, mỗi cột có không quá bốn chữ số khác nhau không, và chứng minh luôn có hàng hoặc cột có ít nhất bốn. Đã xem ảnh scan trang đề có "Đề chính thức" (24/12/2026). https://toanmath.com/2024/09/de-lap-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2024-2025-so-gddt-tien-giang.html
- Tuyển sinh 10 chuyên Lam Sơn (Thanh Hóa) 2024–2025, Câu V: hai người gạch số từ 1 đến 47, mỗi lượt 5 số, người kia trả số bi bằng hiệu hai số còn lại (n = 27 và n = 26). Cần bộ máy trò chơi có điểm. Mới thấy bản đánh máy trên tuyensinh247, có chỗ sai chính tả nên phải tìm bản scan.
- HSG cấp tỉnh lớp 9 Phú Thọ 2024–2025, Phần III Câu 4: 2035 viên bi, bốc 11–19, ai bốc cuối thì thua (bộ máy một đống làm được ngay). Đã đọc PDF có chữ "Đề chính thức", nhưng là file chữ, chưa thấy ảnh scan.
- HSG THCS cấp tỉnh Sóc Trăng 2024–2025, Bài 5b: 2026 thẻ số, tổng chẵn thì thắng. Cũng mới có file chữ.
- HSG cấp tỉnh lớp 9 Lạng Sơn 2024–2025, Câu 5 (2,0 điểm): bảng 8×8 điền các số từ 1 đến 8, hai ô chung cạnh hoặc chung đỉnh nguyên tố cùng nhau; chứng minh có số xuất hiện ít nhất 11 lần. Đã xem ảnh scan có dòng "Đề thi chính thức" (24/12/2026). Phải điền 64 ô nên chơi hơi lâu; máy thử nhanh tìm được bảng có số xuất hiện nhiều nhất 12 lần, chưa rõ có bảng 11 không. https://thcs.toanmath.com/2025/03/de-chon-hoc-sinh-gioi-tinh-toan-9-nam-2024-2025-so-gddt-lang-son.html
- Chọn đội tuyển dự thi HSG quốc gia Hà Tĩnh 2025–2026, ngày thi thứ hai: trò chơi trên bảng 8×8, một người đánh dấu ô, một người đặt domino. Ảnh scan chỉ có ngày thứ nhất, bài này mới thấy bản gõ lại nên chưa dùng được. https://toanmath.com/2025/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2025-2026-so-gddt-ha-tinh.html
- Chọn đội tuyển HSG quốc gia Sơn La 2021–2022, ngày 19/9/2021, Câu 6 (7,0 điểm): trên bảng có mọi ước của N, An xoá N trước, rồi mỗi lượt xoá một ước hoặc bội của số vừa bị xoá, ai không đi được thì thua. Máy giải: An thắng đúng khi N là số chính phương (thử tới 400), nên sau 2022 là 2025. PDF có tên Sở và "Đề chính thức" nhưng là ảnh sạch như chụp từ file chữ, chưa thấy bản scan giấy. https://toanmath.com/2021/10/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-nam-2022-so-gddt-son-la.html
- Tìm thêm đề HSG lớp 10–12 và đề chọn đội tuyển tỉnh.

## Ý tưởng tiếp theo
- Bộ máy đếm (bảng trên).
- Lọc trang chủ theo dạng bài và theo lớp.

## Đã làm
- Lõi chung cho trò hai người: bộ giải có ghi nhớ, xem lại ván (nước sai đầu tiên từng người; thua mà không sai thì không chúc mừng; mức Dễ chỉ ra nước máy sai), thử nước của đối thủ sau một nước đúng.
- Một đống với tập nước đi S bất kì, luật thường và luật "ai bốc cuối thì thua"; tìm chu kì kèm chứng minh (đoạn trùng dài max S); test vét cạn.
- Nim (XOR, đối chiếu vét cạn), Chomp (người đi trước thắng mọi bảng trừ 1×1, vét cạn đến 6×6).
- Trò chơi thẻ: ván là tổng của các dải 20 thẻ độc lập, máy tính giá trị Grundy từng dải rồi XOR nên giải được cả ván 99 thẻ; vét cạn đủ ván 20 thẻ, và các thế cuối ván 60, 100 thẻ. Cách chép nước của lời giải cũng được vét cạn với 20 thẻ.
- Câu đố tô ba màu (tìm hình chữ nhật, lập luận đếm, máy tô tránh được tới bảng 10×10), lan màu (vét cạn mọi cách chọn ô).
- Dạng "biến đổi": bảng đèn, lật đồng xu, đổi dấu hàng và cột, thay hai số. Máy xét hết các cách, đưa cách ngắn nhất, hoặc chỉ ra bất biến khi không làm được.
- Trang tĩnh không phụ thuộc gói ngoài, CSP chặt, test bảo mật.
- Giao diện 1.0 "vở ô ly và bút đỏ": khoanh nước sai đầu tiên, điểm 10 cho ván không sai hoặc lời giải ngắn nhất, đường "ai đang nắm thế thắng", bản tối như bảng phấn, chơi thử ngay trên trang chủ, trang "Máy nghĩ thế nào".
- Bộ công cụ chạy trên trình duyệt thật: bấm thử (`e2e`), chụp và kiểm bố cục (`shot`), tạo ảnh cho README và thẻ chia sẻ (`images`).
- Hai ngôn ngữ (tiếng Việt, tiếng Anh) cho giao diện và nội dung bài, có test báo câu thiếu bản dịch.
