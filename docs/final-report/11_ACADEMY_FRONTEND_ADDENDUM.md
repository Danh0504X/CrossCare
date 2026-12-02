# Phụ lục · CrossCare Academy (frontend-only)

Ngày 02/12/2026, SESSION-044. Phụ lục này áp dụng cho phiên bản Academy V2 hiện dùng ở `frontend/src/main.tsx`.

## Phạm vi so với tài liệu 01–10

Các tài liệu 01–10 mô tả portal vận hành ở checkpoint `570e6e8`: MongoDB, 5 vai trò đăng nhập và API REST. Ứng dụng hiện hành là trình mô phỏng học tập tĩnh và không dùng backend:

- Mã backend vẫn còn trong repository nhưng giao diện hiện hành không gọi đến.
- Không có đăng nhập, tài khoản hay cơ sở dữ liệu.
- Tiến độ lưu trong `localStorage` của trình duyệt.
- Bảng xếp hạng chỉ tồn tại trong phiên (`sessionStorage`) và mất khi đóng tab.

Bản PDF/DOCX trong `exports/` chưa được dựng lại theo phụ lục này.

## Số liệu sản phẩm (đã kiểm bằng `scripts/verify-academy.mjs`)

| Hạng mục | Giá trị | Nguồn |
| --- | --- | --- |
| Phòng thực hành | 5: RES, REL, SEC, TIM, TA | `model.ts` |
| Hồ sơ ba giai đoạn | 50 hồ sơ, 10 hồ sơ mỗi phòng. Độ khó theo hồ sơ: Dễ 20, Trung bình 15, Khó 15 | `missions.json`, khớp nguyên văn demo 9.6 |
| Nhiệm vụ trong hồ sơ ba giai đoạn | 150 nhiệm vụ: nhận diện (chọn 3/6), phân loại (2/5), xử lý (2/5). Độ khó theo nhiệm vụ: 50/50/50 | như trên |
| Hồ sơ nhà bán/đối tác | 102/150 nhiệm vụ | như trên |
| Bài chuyên sâu | 150 bài (10 bài cho mỗi phòng × độ khó), 600 phương án, 1.800 phản ứng khách | `bank.json`, khớp nguyên văn demo 2.0 |
| Hướng dẫn | 5 vai trò × 5 phòng × 3 bước, 26 thuật ngữ, căn cứ nghiên cứu của 5 phòng | `guidance.json`, trích nguyên văn 9.6 |

Số liệu nghiên cứu hiển thị trong ứng dụng đều có trong `04_RESEARCH_SOURCE.txt`:

| Phòng | β | Mean | Chỉ báo thấp nhất |
| --- | --- | --- | --- |
| RES | 0,257 | 3,444 | RES3 3,416 · RES4 3,421 |
| REL | 0,272 | 3,671 | REL3 3,648 |
| SEC | 0,225 | 3,601 | SEC2 3,586 · SEC4 3,579 |
| TIM | 0,196 | 3,423 | TIM3 3,406 · TIM4 3,412 |
| TA | 0,142 (f² 0,035) | — | TA1 3,437 · TA4 3,481 |

β là hệ số trong mô hình nghiên cứu, không được dùng làm trọng số chấm điểm.

## Quy tắc chấm hồ sơ ba giai đoạn

`frontend/src/academy/score.ts` giữ nguyên `submit()` của demo 9.6. Script kiểm thử chạy chính hàm gốc của 9.6 trong sandbox và so sánh với `score.ts` trên 20.400 lượt nộp. Kết quả trùng hoàn toàn.

- **Điểm xử lý:** số đáp án đúng đã chọn / số đáp án đúng × 100, trừ 10 cho mỗi phương án sai, giới hạn 0–100. Chỉ gửi được khi đã chọn đủ số phương án.
- **Mức hài lòng:**
  - Bắt đầu ở 55, cộng dồn qua các hồ sơ và chỉ đổi ở bước xử lý.
  - Mức thay đổi (tối ưu / một phần / sai) theo nhóm khách: dễ tính +3/−1/−6, trung bình +2/−3/−9, khó tính +1/−5/−12.
  - Sai liên tiếp ở bước xử lý bị trừ thêm 2.
  - Mỗi lượt chỉ thay đổi trong khoảng −14 đến +3.
- **Quản lý nhà bán:** bắt đầu ở 60 và chỉ đổi ở nhiệm vụ có liên quan đến nhà bán. Mỗi lượt thay đổi trong khoảng −7 đến +3.
- **XP và huy hiệu:** XP mỗi bước là 50/70/110; có thưởng chuỗi đúng, tối đa +50. Có 5 huy hiệu theo điều kiện của 9.6.

## Lỗi số liệu đã sửa so với bản trước V2

1. 27/50 hồ sơ ghi sai độ khó: trước đây lấy độ khó của nhiệm vụ 1 thay vì độ khó của hồ sơ.
2. Được gửi khi chưa chọn đủ số phương án.
3. Chỉ số khởi đầu là 70/70 và đặt lại ở mỗi hồ sơ, thay vì 55/60 cộng dồn như 9.6.
4. Thiếu luật trừ thêm khi sai liên tiếp và thiếu giới hạn mức thay đổi.
5. Không hiển thị hồ sơ nhà bán/đối tác.
6. Không lưu kết quả hồ sơ ba giai đoạn.
7. Báo cáo trộn số lượt chơi với số hồ sơ.

Trang Kết quả, CSV và kiểm thử nay cùng dùng các hàm trong `stats.ts`. Mỗi chỉ số ghi rõ mẫu số. Hồ sơ được đếm một lần, còn lượt được đếm cả khi làm lại.

## Kiểm thử

Tại SESSION-044:

| Kiểm tra | Kết quả |
| --- | --- |
| `npm run build -w frontend` (typecheck và build, không còn cảnh báo kích thước chunk) | PASSED |
| ESLint, Prettier | PASSED |
| `node scripts/verify-academy.mjs`: dữ liệu, chấm điểm so với 9.6, luồng Edge ở 1440/1024/390 px, đối chiếu ô số liệu báo cáo và CSV | PASSED |
| Thử nghiệm với người học thật, trình đọc màn hình | NOT_RUN |
| Thẩm định nội dung bởi chuyên gia | NOT_RUN |
