# Combina – kế hoạch

## Mục tiêu
Một web nhiều trò, gắn vào Thanh's City, gom các bài tổ hợp cuối đề thi Toán (vào 10 chuyên, HSG lớp 9–12 cấp tỉnh/thành phố). Mỗi bài chơi được, và máy kiểm được đúng sai.

## Dạng bài và bộ máy
| Dạng | Người chơi làm gì | Máy làm gì | Trạng thái |
|---|---|---|---|
| Trò chơi hai người (bốc sỏi, Nim, trò trên bảng) | Đấu máy hoặc đấu bạn | Thế thắng/thua, nước sai đầu tiên, chu kì có chứng minh | Có: `core/`, `ui/play.js` |
| Tô màu / xây dựng / cực trị | Tự tô, tự xây cấu hình | Kiểm luật, vét cạn bảng nhỏ, lập luận đếm | Có: tô màu tránh hình chữ nhật (tô được tới 10×10), tô màu các số, điền số ít lặp nhất |
| Quá trình theo luật (lan màu, biến đổi bảng) | Chọn bước đi, xem chạy | Vét cạn mọi lựa chọn với bảng nhỏ | Có: lan màu |
| Bất biến (có về được trạng thái X không) | Bấm từng thao tác | Xét hết các cách, chỉ cách ngắn nhất hoặc báo không được | Có: bảng đèn, đèn trong tòa nhà, lật đồng xu, đổi dấu, thay hai số |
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
| Bật sáng cả tòa nhà | HSG cấp tỉnh lớp 12 Gia Lai 2021–2022, bảng A (thi 22/12/2021), Câu 5 | Ảnh scan đề chính thức · đã duyệt 24/12/2026. Hiểu dây nối là hai chiều (đề không nói rõ); dây một chiều thì có phản ví dụ 3 phòng |
| Bớt đi một ước | Tuyển sinh lớp 10 Hà Nội 2022–2023, môn Toán (chuyên Tin), thi 20/6/2022, Bài V | Ảnh scan đề chính thức · đã duyệt 24/12/2026. Đề hỏi (2022; 2023) và (2022; 1981); trang chứng minh thêm: hai số dương thì người đi trước thua đúng khi cả hai chia hết cho cùng một luỹ thừa cao nhất của 2 |
| Đổi chỗ bi đen, bi trắng | Chọn đội tuyển dự thi HSG quốc gia THPT Hà Tĩnh 2022–2023 (ngày thi thứ nhất 22/9/2022), Bài 4 | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Cặp (m; n) tốt đúng khi m hoặc n chẵn; máy xét hết mọi cách đi với m, n nhỏ, và chạy đúng cách đi của lời giải |
| Mười chữ số trên bảng 10×10 | Lập đội tuyển dự thi HSG quốc gia THPT Tiền Giang 2024–2025 (thi 17/9/2024), Bài 4 | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Câu a: có, bảng `TEN` trong `web/js/puzzles/digits.js`. Bảng nhỏ n×n tốt nhất là ⌈(r + c nhỏ nhất với r · c ≥ n) / 2⌉ số khác nhau; máy tìm được bảng đạt mức đó với n từ 4 đến 7 và n = 10 |
| Hàng xóm nguyên tố cùng nhau | HSG cấp tỉnh lớp 9 Lạng Sơn 2024–2025, Câu 5 | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Đề hỏi ít nhất 11 lần; đáp số chặt nhất là 12: 16 khối 2×2 mỗi khối nhiều nhất một số chẵn, còn 48 ô cho 1, 3, 5, 7; bảng `EIGHT` trong `web/js/puzzles/coprime.js` đạt đúng 12. Bảng 6×6 có vài thế hiếm phải xét quá lâu, máy nói "chưa chắc" |
| Các chồng vở | Tuyển sinh 10 chuyên Huế 2026–2027, chuyên Toán, Câu 5 | Ảnh scan đề chính thức (trang 1) · đã duyệt 25/12/2026. Thế thua đúng khi mọi chồng đều lẻ, vét cạn 2, 4 và 6 chồng trong `tests/notebooks.test.js` |
| Truy tìm tàu ngầm | Tuyển sinh 10 năm 2025 Trường Phổ thông Năng khiếu, ĐHQG TP Hồ Chí Minh (thi 25/5/2025), Toán chuyên, Câu 5 | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Đề do ĐHQG ra chứ không phải Sở (chủ dự án đồng ý nhận 25/12/2026). Đề hỏi trong 8 lượt (k = 4) và 16 lượt (k = 2); ít nhất là 6 và 16, có chứng minh và máy xét hết trong `web/js/puzzles/submarine.js` |
| Tám hộp bi | Tuyển sinh 10 năm 2022 chuyên KHTN (Trường ĐH Khoa học Tự nhiên, ĐHQG Hà Nội), môn Toán cho tất cả các thí sinh, Câu II ý 2 | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Đề do trường đại học ra chứ không phải Sở. Đáp số 4 lần: 9t = 8a + 28 nên t chia 8 dư 4; máy thử thẳng 1, 2, 3 lần đều không được. Trang chứng minh thêm mọi t chia 8 dư 4 đều được |
| Ô đen cần ba ô trắng | Tuyển sinh 10 năm 2024 chuyên KHTN (Trường ĐH Khoa học Tự nhiên, ĐHQG Hà Nội), môn Toán cho tất cả các thí sinh, Câu IV | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Đề do trường đại học ra chứ không phải Sở. Đáp số (2023² − 1)/2 = 2046264: khối 2×2 có nhiều nhất 2 ô đen, tô xen kẽ với góc trắng đạt đúng mức đó. Máy xét hết bảng từ 3×3 đến 7×7 |
| 32 quân cờ và luật chẵn | Chọn đội tuyển dự thi HSG quốc gia THPT, Trường ĐH Vinh 2026–2027 (ngày thi thứ hai), Bài 7 (7,0 điểm) | Ảnh scan đề chính thức (chủ dự án gửi ảnh cả trang ngày thứ hai) · đã duyệt 25/12/2026. Đề do trường đại học ra chứ không phải Sở. Số hàng lẻ luôn bằng số cột lẻ, nên lúc kẹt có ít nhất a² + (n − a)² quân: bàn 8×8 ít nhất 32, bàn 7×7 đúng 25. Vét cạn bàn 3×3 trong test; bàn 5×5 đã vét cạn một lần, sớm nhất 13 quân, đúng 100 thế kẹt |
| Ma phương 3×3 | Tuyển sinh 10 năm 2026 Trường Phổ thông Năng khiếu, ĐHQG TP Hồ Chí Minh, Toán chuyên, Câu 5 | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Đề do Đại học Quốc gia ra chứ không phải Sở. n làm được đúng khi n ≥ 15 và chia hết cho 3; máy đối chiếu với cách thử thẳng cho mọi n từ 12 đến 27 |
| Bảy lục giác đổi màu | Tuyển sinh 10 năm 2023 Trường THPT chuyên Đại học Sư phạm (Trường ĐHSP Hà Nội), Toán dành cho chuyên Toán và chuyên Tin, Bài 4 (1,0 điểm) | Ảnh scan đề chính thức · đã duyệt 25/12/2026. Đề do trường đại học ra chứ không phải Sở. Ba cặp ô đối diện luôn cùng đổi hoặc cùng giữ chẵn lẻ; từ Hình 1 tới được đúng 32 trong 128 hình, nhiều nhất 4 lần bấm |
| 2012 viên sỏi, bốc 1–30 | Tuyển sinh 10 chuyên Thái Nguyên 2012–2013, đề chuyên Tin, Câu 3b | Nháp. Bản đánh máy (VnDoc); tìm bản scan ngày 19/12/2026 chưa thấy |
| Lấy 4, 5 hoặc 7 viên | Tuyển sinh 10 chuyên Hải Phòng 2017–2018, Toán chuyên | Nháp. Bản đánh máy, chỉ có ý b; chưa rõ số bài; tìm bản scan ngày 19/12/2026 chưa thấy (thử tìm theo "chuyên Trần Phú 2017") |

Ba bài kinh điển (một đống, Nim, Chomp) không gắn nguồn đề thi.

### Ứng viên tiếp theo
Đề tuyển sinh lớp 10 của trường đại học, đã xem ảnh scan có dòng "Đề chính thức" (25/12/2026):
- Chuyên KHTN 2023, vòng 2, Câu IV (1 điểm): viết 1 đến 100 vào bảng 10×10, luôn có hai ô kề hơn kém nhau ít nhất 10. https://thcs.toanmath.com/2023/06/de-tuyen-sinh-lop-10-mon-toan-vong-2-nam-2023-truong-thpt-chuyen-khtn-ha-noi.html

Hai đề tuyển sinh lớp 10 chuyên dưới đây đã xem ảnh trang đề có tên Sở và "Đề chính thức" (24/12/2026):
- Hà Nội 2024–2025, chuyên Toán (10/6/2024), Câu V (1,0 điểm): bảng 6×6, tô trước k ô, ô kề ít nhất hai ô đỏ thì đỏ theo; tìm k nhỏ nhất. Gần giống bài lan màu Cần Thơ và Gia Lai. https://thcs.toanmath.com/2024/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2024-2025-so-gddt-ha-noi.html
- Sóc Trăng 2024–2025 (chuyên), Bài 7 (0,5 điểm): 2024 viên kẹo, mỗi lượt lấy 1 đến 4 viên. Bộ máy một đống làm được ngay, nhưng quá giống bài đã có. https://thcs.toanmath.com/2024/06/de-tuyen-sinh-lop-10-mon-toan-chuyen-nam-2024-2025-so-gddt-soc-trang.html

Chưa thấy tờ đề, cần tìm: Hà Nội 2023–2024 (hai túi kẹo 18 và 21 viên; ảnh trên trang là đề chuyên Toán, không có bài này, có lẽ thuộc đề chuyên Tin).

- Tuyển sinh 10 chuyên Lam Sơn (Thanh Hóa) 2024–2025, Câu V: hai người gạch số từ 1 đến 47, mỗi lượt 5 số, người kia trả số bi bằng hiệu hai số còn lại (n = 27 và n = 26). Cần bộ máy trò chơi có điểm. Mới thấy bản đánh máy trên tuyensinh247, có chỗ sai chính tả nên phải tìm bản scan.
- HSG cấp tỉnh lớp 9 Phú Thọ 2024–2025, Phần III Câu 4: 2035 viên bi, bốc 11–19, ai bốc cuối thì thua (bộ máy một đống làm được ngay). Đã đọc PDF có chữ "Đề chính thức", nhưng là file chữ, chưa thấy ảnh scan.
- HSG THCS cấp tỉnh Sóc Trăng 2024–2025, Bài 5b: 2026 thẻ số, tổng chẵn thì thắng. Cũng mới có file chữ.
- Chọn đội tuyển dự thi HSG quốc gia Hà Tĩnh 2025–2026, ngày thi thứ hai: trò chơi trên bảng 8×8, một người đánh dấu ô, một người đặt domino. Ảnh scan chỉ có ngày thứ nhất, bài này mới thấy bản gõ lại nên chưa dùng được. https://toanmath.com/2025/09/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-thpt-nam-2025-2026-so-gddt-ha-tinh.html
- Chọn đội tuyển HSG quốc gia Sơn La 2021–2022, ngày 19/9/2021, Câu 6 (7,0 điểm): trên bảng có mọi ước của N, An xoá N trước, rồi mỗi lượt xoá một ước hoặc bội của số vừa bị xoá, ai không đi được thì thua. Máy giải: An thắng đúng khi N là số chính phương (thử tới 400), nên sau 2022 là 2025. PDF có tên Sở và "Đề chính thức" nhưng là ảnh sạch như chụp từ file chữ, chưa thấy bản scan giấy. https://toanmath.com/2021/10/de-chon-doi-tuyen-thi-hsg-qg-mon-toan-nam-2022-so-gddt-son-la.html
- Tìm thêm đề HSG lớp 10–12 và đề chọn đội tuyển tỉnh.

## Ý tưởng tiếp theo
- Bộ máy đếm (bảng trên).

## Đã làm
- Trang chủ lọc bài theo dạng và cấp thi (`web/js/lib/filter.js`), lựa chọn nằm trên địa chỉ (`#/?dang=tro-choi&cap=thpt`). Bài mới có `type` mới thì thêm vào một nhóm ở đó; test báo nếu quên.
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
