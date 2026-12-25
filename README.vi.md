<div align="center">

<img src="web/favicon.svg" width="76" alt="">

# Combina

**Toán tổ hợp, chơi được.**<br>
Bài cuối trong đề thi Toán, biến thành trò chơi và câu đố.<br>
Máy luôn đi đúng, rồi khoanh đỏ nước sai đầu tiên của bạn.

**[▶ Chơi ngay](https://combina-m17o.onrender.com/?lang=vi)** &nbsp;·&nbsp; [Play in English](https://combina-m17o.onrender.com/?lang=en) &nbsp;·&nbsp; [README in English](README.md)

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/images/play-dark-still.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/play-light-still.png">
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/play-dark.png">
  <img src="docs/images/play-light.png" width="560" alt="Một ván ngắn với 15 viên sỏi (giao diện tiếng Anh). Người chơi bốc 1 viên trong khi nên bốc 3, rồi thua. Hình bên dưới cho thấy thế thắng sang tay máy ở nước 3, và bút đỏ khoanh đúng nước đó.">
</picture>

</div>

## Để làm gì

Bài cuối trong đề thi Toán thường là bài tổ hợp: bốc sỏi, tô bảng, bật đèn. Trên giấy bạn chỉ viết được lời chứng minh. Ở đây bạn chơi thử bài đó trước, thua một chiếc máy không bao giờ đi sai, rồi thấy đúng chỗ mình để tuột thế thắng.

- **Tìm nước sai đầu tiên.** Trước mỗi nước luôn có đúng một người đang nắm thế thắng. Hết ván, một đường kẻ cho thấy thế thắng ở tay ai sau từng nước, và bút đỏ khoanh nước bạn đánh mất nó. Bạn chơi lại được từ đúng thế đó.
- **Nói thật khi không thể thắng.** Nếu bạn bắt đầu ở thế thua và máy đi đúng hết, trang nói rõ là từ thế đó không ai thắng được người đi đúng, và mời đổi người đi trước.
- **Chứng minh quy luật.** Từ một bảng thắng/thua nhỏ, máy tìm chu kì, chỉ ra vì sao chu kì chắc chắn lặp mãi, rồi áp vào số ở rất xa ngoài bảng, chẳng hạn n = 2025.
- **Biết việc nào làm được.** Với câu đố, máy xét hết mọi trường hợp trên bảng nhỏ, đưa ra cách ngắn nhất, hoặc giải thích vì sao không có cách nào.

Mọi thứ có đủ tiếng Việt và tiếng Anh, chơi được trên điện thoại, bằng bàn phím, ở cả bản sáng và bản tối.

## Nên thử ba bài này trước

- **[Bốc kẹo, không lặp số vừa bốc](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2021-c5)**: trò chơi hai người. Đấu với máy, thua, rồi xem bút đỏ khoanh nước nào.
- **[Truy tìm tàu ngầm](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-tp-ho-chi-minh-2025-c5)**: tìm một chiếc tàu bạn không nhìn thấy, do máy giấu và luôn giấu khéo nhất có thể.
- **[Bảy lục giác đổi màu](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2023-b4)**: làm cho cả bảy ô trắng, rồi thử hình trong đề và tìm xem vì sao không ai tới được.

## Đi xa hơn đề thi

Thử hết mọi trường hợp trên bảng nhỏ thì biết con số trong đề đã là tốt nhất chưa. Ở ba bài, trang chứng minh một kết quả mạnh hơn và chỉ ra rằng không thể tốt hơn nữa:

| Bài | Đề yêu cầu | Tốt nhất có thể |
|---|---|---|
| [Số lặp lại trên bảng 20×20](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-bac-ninh-2026-c5-2) | Có số lặp ít nhất 11 lần | Ít nhất **20** lần |
| [Hàng xóm nguyên tố cùng nhau](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-lang-son-2025-c5) | Có số lặp ít nhất 11 lần | Ít nhất **12** lần |
| [Truy tìm tàu ngầm](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-tp-ho-chi-minh-2025-c5) | Hỏi 4 ô mỗi lượt thì bắt được trong 8 lượt | Trong **6** lượt |

Trang cũng chỉ ra chỗ đề cần nói rõ hơn. Ở bài [Bật sáng cả tòa nhà](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg12-gia-lai-2021-c5), đề không nói dây nối giữa các phòng có hai chiều. Với dây một chiều, khẳng định có thể sai, và chỉ cần ba phòng nối vòng tròn là thấy.

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/map-dark.png">
  <img src="docs/images/map-light.png" alt="Một bảng số 20×20 tô màu như bản đồ độ cao. Số 7, màu vàng, có mặt ở mọi hàng.">
</picture>
<br><b>Vì sao có số lặp 20 lần.</b> Hai ô kề nhau hơn kém không quá 1, nên không số nào bị nhảy qua. Trong bảng này, số 7 có mặt ở mọi hàng.
</td>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hunt-dark.png">
  <img src="docs/images/hunt-light.png" alt="Bắt được tàu sau 5 lượt trong khi chỉ cần 4 (giao diện tiếng Anh). Bên dưới, ba ô đã hỏi ở lượt 1 được khoanh đỏ.">
</picture>
<br><b>Câu đố cũng được chấm.</b> Bắt được tàu nhưng chậm một lượt. Bút đỏ quay về câu hỏi đầu tiên không giúp được gì.
</td>
</tr>
</table>

## Người làm

Combina do **Thanh Tran** làm, học sinh lớp 12 (năm học 2026–2027) Trường THPT chuyên Hà Nội – Amsterdam. Mục đích là giúp các bài toán tổ hợp dễ tiếp cận và sinh động hơn, đồng thời mô hình hoá cách giải để dễ học, dễ nhớ.

Thanh lên ý tưởng, chọn lọc các bài, chọn độ khó và duyệt hướng giải của từng bài. Sau đó một trợ lý AI viết mã và soạn bản nháp phần chữ. Phần toán không phải chỉ tin lời: đáp số và các khẳng định trên trang đều có test kiểm lại.

## Các bài

Cả 26 bài từ đề thi đều chơi được, thêm ba bài kinh điển.

<details>
<summary><b>Xem 26 bài từ đề thi, kèm nguồn</b></summary>
<br>

| Bài | Nguồn | Câu hỏi |
|---|---|---|
| [Bảng 12×12 tô ba màu](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-thanh-hoa-2025-c10) | Thanh Hóa, 2025–2026, Câu 10 | Có phải lúc nào cũng có bốn ô cùng màu ở bốn góc một hình chữ nhật? |
| [Màu đỏ lan trên bảng 3×3](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-can-tho-2026-c7) | Cần Thơ, 2025–2026, Câu 7 | Màu đỏ lan sang ô chung cạnh. Ít nhất mấy bước thì đỏ cả bảng? |
| [Tách số cho tới khi chỉ còn 1 và 2](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-ninh-binh-2025-b5) | Ninh Bình, 2024–2025, Bài 5 | Bắt đầu từ số 2025 thì ai có cách chắc thắng? |
| [16 bóng đèn đổi ba màu](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-hue-2026-c6) | Huế, 2025–2026, Câu 6 | Bấm một ô thì cả hàng và cột đổi màu. Đưa được cả bảng về màu vàng không? Còn riêng một đèn thì sao? |
| [Lật 10 trong 2025 đồng xu](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-lai-chau-2025-c5b) | Lai Châu, 2024–2025, Câu 5b | Có lúc nào tất cả cùng sấp không? |
| [Trò chơi đổi dấu](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-tuyen-quang-2026-c5) | Tuyên Quang, 2025–2026, Câu 5 | Hàng hay cột nào có tổng âm thì được đổi dấu. Có thể đổi mãi không? |
| [Thay hai số tới khi còn một số](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-thai-nguyen-2026-b6) | Thái Nguyên, 2025–2026, Bài 6 | Thay a và b bằng ab/(a + b + 1). Thứ tự chọn có làm số cuối cùng khác đi không? |
| [Thay hai số bằng hiệu của chúng](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-lang-son-2026-c5) | Lạng Sơn, 2025–2026, Câu 5 | Thay a và b bằng \|a − b\|. Vì sao số cuối cùng luôn lẻ? |
| [Tô màu các số, tránh hiệu chính phương](https://combina-m17o.onrender.com/?lang=vi#/bai/thpt-lam-dong-2026-c5) | Lâm Đồng, 2026–2027, Câu 5 | Hai số cùng màu không được hơn kém nhau 1, 4, 9, 16… Với ba màu, tô được tới số mấy? |
| [Tô 21 ô đen trắng](https://combina-m17o.onrender.com/?lang=vi#/bai/thpt-can-tho-2025-c5) | Cần Thơ, 2025–2026, Câu 5 | Không có 2 ô đen liền nhau, không quá 2 ô trắng liền nhau. Có bao nhiêu cách tô? |
| [Trò chơi 99 tấm thẻ](https://combina-m17o.onrender.com/?lang=vi#/bai/thpt-binh-phuoc-2023-c4) | Bình Phước, 2023–2024, Câu 4 | Mỗi lượt nhặt hai thẻ liên tiếp, giữ một, bỏ một. Ai phạm vào tổng 101 thì thua. |
| [Màu lan trên bảng 2026×2026](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-gia-lai-2026-c5) | Gia Lai, 2025–2026, Câu 5 | Màu lan theo số lớn, số nhỏ. Cần tô trước ít nhất mấy ô để cả bảng đỏ? |
| [Số lặp lại trên bảng 20×20](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-bac-ninh-2026-c5-2) | Bắc Ninh, 2025–2026, Phần II, Câu 5, ý 2 | Hai ô kề nhau hơn kém không quá 1. Làm sao để không số nào lặp lại quá nhiều? |
| [Bốc kẹo, không lặp số vừa bốc](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2021-c5) | Hà Nội, 2021–2022, Bài V | Mỗi lượt bốc 1 đến 5 viên, nhưng không được bốc đúng số đối thủ vừa bốc. |
| [Bật sáng cả tòa nhà](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg12-gia-lai-2021-c5) | Gia Lai, 2021–2022, Câu 5 | Bấm công tắc một phòng thì đèn ở các phòng nối với nó cũng đổi. Bật sáng tất cả, hoặc tự nối các phòng. |
| [Bớt đi một ước](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2022-c5) | Hà Nội, 2022–2023, Bài V | Mỗi lượt trừ một trong hai số đi một ước của chính nó. Ai không đi được nữa thì thua. |
| [Đổi chỗ bi đen, bi trắng](https://combina-m17o.onrender.com/?lang=vi#/bai/thpt-ha-tinh-2022-b4) | Hà Tĩnh, 2022–2023, Bài 4 | Một hàng hộp, bi đen bên trái, bi trắng bên phải. Mỗi bước chọn một bi đen và một bi trắng ở hai hộp có số cùng chẵn hoặc cùng lẻ, rồi đẩy bi đen sang phải một hộp, bi trắng sang trái một hộp. Có đổi chỗ được hai màu không? |
| [Mười chữ số trên bảng 10×10](https://combina-m17o.onrender.com/?lang=vi#/bai/thpt-tien-giang-2024-b4) | Tiền Giang, 2024–2025, Bài 4 | Viết mỗi chữ số đúng 10 lần. Hàng và cột có thể chứa ít chữ số khác nhau tới mức nào? Phần chơi dùng bảng nhỏ hơn, từ 4×4 đến 7×7. |
| [Hàng xóm nguyên tố cùng nhau](https://combina-m17o.onrender.com/?lang=vi#/bai/hsg9-lang-son-2025-c5) | Lạng Sơn, 2024–2025, Câu 5 | Điền các số từ 1 đến 8 sao cho hai ô chạm nhau luôn nguyên tố cùng nhau. Đề yêu cầu chứng minh trên bảng 8×8 có số lặp ít nhất 11 lần; đáp số tốt nhất là 12. |
| [Các chồng vở](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-hue-2026-c5) | Huế, 2026–2027, Câu 5 | Mỗi lượt bỏ đi vài chồng vở, rồi tách bấy nhiêu chồng khác làm đôi. Ai không đi được nữa thì thua. |
| [Truy tìm tàu ngầm](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-tp-ho-chi-minh-2025-c5) | TP Hồ Chí Minh, 2025–2026, Câu 5 | Tàu ngầm trốn trên bảng 2×9 và mỗi lượt đi một ô, còn bạn mỗi lượt được hỏi vài ô. Đề yêu cầu chứng minh hỏi 4 ô mỗi lượt thì bắt được trong 8 lượt; đáp số tốt nhất là 6. |
| [Tám hộp bi](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2022-c2-2) | Hà Nội, 2022–2023, Câu II, ý 2 | Mỗi lần bỏ 1, 2, 3, 3 viên bi vào bốn trong tám hộp rỗng. Ít nhất mấy lần thì số bi ở tám hộp là tám số liên tiếp? |
| [Ô đen cần ba ô trắng](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2024-c4) | Hà Nội, 2024–2025, Câu IV | Ô đen nào cũng phải chung cạnh với ít nhất ba ô trắng. Bảng 2023×2023 có nhiều nhất bao nhiêu ô đen? Phần chơi dùng bảng từ 3×3 đến 7×7. |
| [32 quân cờ và luật chẵn](https://combina-m17o.onrender.com/?lang=vi#/bai/thpt-nghe-an-2026-b7) | Nghệ An, 2026–2027, Bài 7 | Chỉ được đặt quân vào ô mà cùng hàng, cùng cột có tổng cộng một số chẵn quân. Bàn 8×8 luôn đủ chỗ cho 32 quân. Còn ở bàn 7×7, có thể bị kẹt sớm tới mức nào? |
| [Ma phương 3×3](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-tp-ho-chi-minh-2026-c5) | TP Hồ Chí Minh, 2026–2027, Câu 5 | Điền chín số khác nhau sao cho mọi hàng, cột và đường chéo có cùng một tổng. Tổng nào làm được, tổng nào không bao giờ làm được? |
| [Bảy lục giác đổi màu](https://combina-m17o.onrender.com/?lang=vi#/bai/ts10-ha-noi-2023-b4) | Hà Nội, 2023–2024, Bài 4 | Bấm một lục giác thì nó và mọi ô chung cạnh đổi màu. Hình nào tới được, hình nào không bao giờ tới được? |

</details>

Ba bài kinh điển: [bốc sỏi một đống](https://combina-m17o.onrender.com/?lang=vi#/bai/mot-dong), [Nim](https://combina-m17o.onrender.com/?lang=vi#/bai/nim), [Chomp](https://combina-m17o.onrender.com/?lang=vi#/bai/chomp).

Các bài trên lấy từ đề thi học sinh giỏi THCS (lớp 9) cấp tỉnh, thành phố, từ đề tuyển sinh lớp 10 chuyên (Hà Nội, Huế, TP Hồ Chí Minh), từ đề học sinh giỏi lớp 12 cấp tỉnh (Gia Lai), và từ các đề THPT chọn đội tuyển dự thi học sinh giỏi quốc gia (Lâm Đồng, Cần Thơ, Bình Phước, Hà Tĩnh, Tiền Giang, Nghệ An). Tất cả đã đối chiếu với bản scan đề chính thức. Đề được viết lại và ghi nguồn; lời giải viết riêng cho trang này, không chép lại.

## Chạy trên máy nhà

Cần Node từ bản 22. Không phải cài gì thêm.

```sh
npm start         # http://localhost:8080
npm test          # luật chơi, bộ giải, câu đố, bản dịch, độ tương phản, bảo mật
npm run e2e       # bấm thử trang thật trong Chrome hoặc Edge
npm run shot      # chụp mọi trang vào var/shots/ và kiểm bố cục
npm run images    # tạo lại các ảnh trong README từ chính trang web
```

Bài nháp (chưa duyệt) chỉ hiện khi chạy trên máy nhà.

## Đọc tiếp

- Cách máy suy luận, có ví dụ bấm được: [Máy nghĩ thế nào](https://combina-m17o.onrender.com/?lang=vi#/may-nghi-the-nao)
- Cấu trúc mã và các ghi chú kĩ thuật: [README tiếng Anh](README.md#under-the-hood)
- Kế hoạch, quy trình lấy đề, danh sách bài và ứng viên: [docs/PROJECT.md](docs/PROJECT.md)
- Thay đổi qua từng ngày: [CHANGELOG.md](CHANGELOG.md)

## Giấy phép

Mã nguồn: [Apache-2.0](LICENSE). Font [Be Vietnam Pro](web/fonts/OFL-BeVietnamPro.txt) và [Barlow Condensed](web/fonts/OFL-BarlowCondensed.txt): SIL Open Font License 1.1.

Combina là công trình Trường học trong [Thanh's City](https://thanhcity.onrender.com/#truong-hoc).
