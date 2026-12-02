# ĐỀ XUẤT THIẾT KẾ LẠI FRONTEND · V2

SESSION-044, 02/12/2026. Checkpoint `5b9ceb9` cùng WIP SESSION-043 chưa commit. Phạm vi là frontend-only (React 19, Vite, Tailwind v4, HashRouter, localStorage). Tài liệu này chỉ đề xuất và chưa sửa mã.

**Trạng thái:** người dùng giao triển khai theo đề xuất, với bảng xếp hạng chỉ trong phiên và không dùng backend. V2-0 → V2-4 đã làm ở SESSION-044. V2-5 là [phụ lục báo cáo](../final-report/11_ACADEMY_FRONTEND_ADDENDUM.md). Các quyết định ở mục 8: giữ hai bộ bài dạng tab, hài lòng và nhà bán cộng dồn như 9.6, bảng xếp hạng chỉ trong phiên, báo cáo bổ sung phụ lục và giữ bản portal làm lịch sử.

Nguồn tham khảo là `Newdemo/CrossCare_Academy_9.6 (1).html` (843 dòng, 1,8 MB). Dung lượng gồm khoảng 755 KB dữ liệu câu hỏi, 947 KB nhạc nền base64 và 73 KB logic.

## 1. Kết quả đối chiếu dữ liệu

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| 150 nhiệm vụ / 50 hồ sơ của 9.6 | Khớp 100% với `data/missions.json` (văn bản, đáp án, phản hồi, trustImpact, sellerImpact, sellerCard) | So sánh bằng script, 0 sai khác |
| Số liệu nghiên cứu (β, mean, f², chỉ báo thấp nhất) | Khớp nguyên văn `04_RESEARCH_SOURCE.txt` | RES 0,257/3,444 · REL 0,272/3,671 · SEC 0,225/3,601 · TIM 0,196/3,423 · TA 0,142, f² 0,035 |
| Phân bố | Bộ 3 giai đoạn: 50 hồ sơ, 10 hồ sơ mỗi phòng. Theo hồ sơ: Dễ 20, Trung bình 15, Khó 15. Theo nhiệm vụ: 50/50/50. Bộ đơn lẻ 2.0 có 150 hồ sơ, 10 hồ sơ cho mỗi phòng × độ khó | `missions.json`, `bank.json` |

### Lỗi số liệu cần sửa trước khi làm giao diện (P0)

1. **Sai nhãn độ khó hồ sơ.** [Missions.tsx:169](../../frontend/src/academy/Missions.tsx#L169) hiển thị `difficulty_label` của nhiệm vụ 1 thay cho `caseDifficultyLabel`. Có 27/50 hồ sơ bị ghi sai độ khó.
2. **Cho gửi khi chưa chọn đủ.** Bản 9.6 chỉ cho gửi khi chọn đủ `selectionLimit` (3/6, 2/5, 2/5). [Missions.tsx:263](../../frontend/src/academy/Missions.tsx#L263) cho gửi khi mới chọn 1 phương án. Chọn ít đi sẽ tránh được điểm phạt `miss × 10` nên điểm không còn so được với 9.6.
3. **Chỉ số khởi đầu khác 9.6.** Bản 9.6 bắt đầu với hài lòng 55 và nhà bán 60, rồi cộng dồn qua các hồ sơ. Mã hiện tại đặt lại 70/70 ở mỗi hồ sơ ([Missions.tsx:68](../../frontend/src/academy/Missions.tsx#L68)). Ngưỡng 70 của cây hài lòng mất ý nghĩa khi mọi hồ sơ đều bắt đầu ngay tại ngưỡng.
4. **Thiếu quy tắc phạt chuỗi sai.** Bản 9.6 trừ thêm 2 khi sai liên tiếp ở bước xử lý và giới hạn mức thay đổi trong [−14, +3]. Mã hiện tại chưa có quy tắc này.
5. **Thiếu hồ sơ nhà bán/đối tác.** 102/150 nhiệm vụ có `sellerCard` (chỉ số, mức rủi ro, ghi chú), nhưng giao diện chưa hiển thị. Người học không có dữ kiện để phân loại trách nhiệm, trong khi điểm "Quản lý nhà bán hàng" vẫn thay đổi.
6. **Kết quả 3 giai đoạn không được lưu.** Mã chưa ghi localStorage và trang Kết quả không đọc được. Tải lại trang là mất tiến độ.
7. **Báo cáo trộn lượt chơi và hồ sơ.** "Nghiệp vụ/Hài lòng trung bình" trong [App.tsx:268](../../frontend/src/academy/App.tsx#L268) tính trên mọi lượt, kể cả làm lại. Trong khi đó "Tiến độ" đếm hồ sơ duy nhất. `01_PROJECT_CONTEXT` yêu cầu phân biệt rõ hai cách đếm.
8. **Bộ hồ sơ nghiệm thu đã lỗi thời.** `docs/final-report/` (checkpoint `570e6e8`) mô tả portal MongoDB/5 vai trò và không nhắc Academy. Sản phẩm hiện tại chỉ là frontend tĩnh, nên báo cáo và HTML đang mô tả hai sản phẩm khác nhau.

Những điểm của 9.6 không nên chép:
- Nhãn phiên bản lệch nhau: meta ghi 9.2, tiêu đề ghi 9.3, header ghi 9.6.
- Bảng xếp hạng cộng XP của một lượt với hài lòng cộng dồn (`xp + trust×2 + seller`). Thông báo trống còn nhắc "10 tình huống", trong khi mỗi lượt chỉ có 1 hồ sơ.
- Nhạc nền nhúng base64 gần 1 MB.
- Cỡ chữ 20–23 px cho toàn trang.

## 2. Nguyên tắc thiết kế

- **Một nguồn số liệu.** Mọi con số trên giao diện, trong báo cáo và trong CSV đều tính từ cùng các hàm thuần trong `model`. Mỗi chỉ số ghi rõ mẫu số và có mục "Cách tính".
- **Dễ đọc trước, trang trí sau.** Thân bài 17 px. Đoạn hồ sơ 18 px, line-height 1,7, rộng tối đa khoảng 72 ký tự. Thông tin xếp theo thứ tự đọc: dữ kiện → quy tắc → câu hỏi → phản hồi.
- **Mượt nhưng tiết chế.** Chuyển cảnh 150–200 ms. Bỏ chuyển động khi người dùng bật `prefers-reduced-motion`. Kích thước khối giữ ổn định để trang không giật khi nộp bài.
- **Ghi rõ là giả lập.** Hài lòng, nhà bán, XP và xếp hạng đều gắn nhãn "giả lập · lưu trên trình duyệt này".

## 3. Kiến trúc thông tin mới

Điều hướng hiện có 6 mục, cùng hai bộ bài tách rời là "Phòng thực hành" (2.0) và "Hồ sơ ba giai đoạn" (9.6). Đề xuất gộp lại theo phòng:

```
Tổng quan · Phòng thực hành · Kết quả · Cơ sở nghiên cứu · Hồ sơ của tôi
                 │
                 └─ /labs/:code
                     ├─ Tab "Hồ sơ 3 giai đoạn" (10 hồ sơ, mặc định)
                     └─ Tab "Bài chuyên sâu" (30 hồ sơ với bàn thực hành Desk)
```

Thử thách tổng hợp chuyển thành một thẻ trên Tổng quan. `#/missions` chuyển hướng về `#/labs`, nên đường dẫn cũ vẫn mở được.

## 4. Phác thảo màn hình

**Thanh trạng thái** (trên cùng, chỉ hiện khi có dữ liệu): `Vai trò: Nền tảng ▾ | 😊 Hài lòng 55/100 ▬▬▬ | 🏪 Nhà bán 60/100 ▬▬▬ | ✦ 320 XP`. Bản 9.6 có thanh này. Thanh thu gọn trên mobile.

**Tổng quan**
```
┌ Hero gọn: tiêu đề + "Tiếp tục: REL-C04 · bước 2/3" ───────────┐
├ Tiến độ: 12/50 hồ sơ · 41/150 nhiệm vụ · 18 lượt bài chuyên sâu┤
├ Cây hài lòng (SVG nhỏ) │ Chọn vai trò (5 thẻ có minh họa)      ┤
├ Lưới 5 phòng: mỗi thẻ có  ■■■□□ 3/10 hồ sơ · chip Dễ/TB/Khó   ┤
└ Thẻ Thử thách tổng hợp · Huy hiệu gần nhất ────────────────────┘
```

**Trang phòng**: dải căn cứ nghiên cứu (β, mean, chỉ báo thấp nhất, kèm câu "β không phải trọng số chấm điểm"), bộ lọc (độ khó hồ sơ, tiến độ, tìm không dấu) và thẻ hồ sơ có trạng thái `Chưa bắt đầu / 1–2/3 / Hoàn thành`.

**Màn chơi hồ sơ 3 giai đoạn**
```
┌ Stepper: ① Nhận diện ─ ② Phân loại ─ ③ Xử lý      [Khó] ┐
├ Cột trái (cuộn)              │ Cột phải (dính)          ┤
│ Minh họa phòng + Góc nhìn    │ Câu hỏi 2/3              │
│ vai trò (phối hợp, KPI gợi ý)│ Chọn 2 trong 5           │
│ Tình huống                   │ [A] thẻ lựa chọn         │
│ Thuật ngữ (26 mục, tự lọc)   │ [B] ...                  │
│ Hồ sơ nhà bán: lưới chỉ số   │ ───────────────────────  │
│ Điều cần chú ý (rule)        │ Đã chọn 1/2  [Gửi] (khóa)│
└──────────────────────────────┴──────────────────────────┘
```
Khu kết quả hiện 4 trạng thái cho mỗi phương án: *Đã chọn đúng / Đúng nhưng bỏ sót / Chọn nhầm / Không phù hợp*. Kèm theo là khuôn mặt khách, chỉ số `55 → 57 (+2)`, lý do thay đổi điểm nhà bán và nút "Tiếp tục 3/3".

**Kết quả**
- 4 ô chỉ số: hồ sơ duy nhất đã xong, lượt chơi, điểm xử lý lần gần nhất, điểm tốt nhất. Mỗi ô có mẫu số.
- Ma trận nhiệt 5 phòng × 3 độ khó.
- Độ chính xác theo bước Nhận diện / Phân loại / Xử lý.
- Đường diễn biến hài lòng và nhà bán theo thời gian.
- Tiêu chí cần củng cố (bộ chuyên sâu).
- CSV gộp hai bộ, tiêu đề cột tiếng Việt, có cột phòng/độ khó/bước. Có bản in A4.

**Hồ sơ của tôi**: biệt danh, XP, chuỗi đúng, huy hiệu (5 huy hiệu theo điều kiện của 9.6), xuất/nhập JSON tiến độ, và nút đặt lại có hộp xác nhận.

## 5. Chức năng lấy từ 9.6

| Chức năng | Đề xuất | Ghi chú |
| --- | --- | --- |
| Hồ sơ nhà bán, thuật ngữ, góc nhìn vai trò (5 × 5 × 3 hướng dẫn), căn cứ nghiên cứu | Lấy | Dữ liệu tĩnh. Tách ra `data/guidance.ts` |
| Chọn đủ mới được gửi, phản hồi 4 trạng thái, chỉ số trước → sau | Lấy | Sửa P0 #2 |
| Hài lòng và nhà bán cộng dồn, cây hài lòng, khuôn mặt khách | Lấy | Khởi tạo 55/60 theo 9.6, có nút đặt lại |
| XP, chuỗi đúng, huy hiệu | Lấy | Công thức giữ nguyên 9.6, ghi trong Cơ sở nghiên cứu |
| Bảng xếp hạng Top 10 cục bộ | Cần quyết định | Nếu giữ thì sửa công thức theo lượt |
| Hiệu ứng âm thanh WebAudio | Tùy chọn, mặc định tắt | Không thêm tệp |
| Nhạc nền base64 947 KB | Không lấy | Làm chậm tải trang |

## 6. Hiệu năng và độ mượt

- Hai tệp JSON (khoảng 2,1 MB) đang được nhúng vào bundle chính qua `?raw`, gây cảnh báo kích thước chunk của Vite. Đề xuất chuyển sang `import()` động theo bộ bài và `React.lazy` theo route. Lúc chờ tải thì hiện skeleton.
- Phân tích JSON một lần, lập chỉ mục `Map` theo id, thay cho các vòng `questions.find` lặp trong báo cáo.
- Cuộn mượt khi chuyển bước, trừ khi người dùng bật reduced-motion. Kết quả nhận focus để trình đọc màn hình đọc được.

## 7. Lộ trình đề xuất

| Bước | Nội dung | Kiểm tra |
| --- | --- | --- |
| V2-0 | Sửa P0 #1–#6, lưu kết quả 3 giai đoạn (`crosscare-academy-missions-v1`) | Test tính lại điểm so với công thức 9.6 trên fixture |
| V2-1 | Tokens và typography mới, thanh trạng thái, gộp IA, chuyển hướng `#/missions` | Edge 1440/1024/390 |
| V2-2 | Màn chơi mới: hồ sơ nhà bán, thuật ngữ, vai trò, phản hồi 4 trạng thái | Ảnh trước/sau |
| V2-3 | Trang Kết quả và CSV dùng một nguồn số liệu, Hồ sơ của tôi | Số trên trang = số trong CSV = số tính lại độc lập |
| V2-4 | Tách chunk, lazy JSON, tinh chỉnh chuyển động | Hết cảnh báo chunk, đo thời gian tải |
| V2-5 | Cập nhật `docs/final-report/` theo sản phẩm Academy | Rà chéo số liệu báo cáo với `verify-academy.mjs` |

## 8. Quyết định cần chủ dự án

1. Có giữ bộ chuyên sâu 2.0 song song với bộ 3 giai đoạn 9.6 không (đề xuất: giữ, dưới dạng tab)?
2. Hài lòng và nhà bán cộng dồn toàn hồ sơ người chơi như 9.6, hay tính riêng từng hồ sơ?
3. Có làm bảng xếp hạng cục bộ không?
4. `docs/final-report/` nên viết lại cho Academy hay thêm phụ lục, giữ bản portal làm lịch sử?
