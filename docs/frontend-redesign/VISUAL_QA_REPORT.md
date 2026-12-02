# VISUAL QA REPORT

SESSION-044 chạy `node scripts/verify-academy.mjs` trên bản production build tĩnh bằng Edge headless, ở các viewport 1440×960, 1024×850 và 390×850.

Các bước đã kiểm:
1. Mở prototype 2.0.
2. Tổng quan và thanh trạng thái 55/60.
3. Thư viện 50 hồ sơ, gồm nhãn độ khó theo hồ sơ và lọc "Khó" còn 15 hồ sơ.
4. Chơi trọn một hồ sơ:
   - Nút gửi bị khóa khi chưa chọn đủ.
   - Tải lại trang giữa chừng vẫn tiếp tục đúng bước.
   - Điểm, XP, mức hài lòng và nhà bán trên màn hình khớp `score.ts` và localStorage.
5. Năm bàn thực hành chuyên sâu và thử thách tổng hợp.
6. Trang Kết quả: các ô số liệu, bảng nhiệt, CSV đủ dòng và cột.
7. Bảng xếp hạng phiên: có trong tab hiện tại, trống ở tab mới.
8. Phím tắt đến nội dung chính và menu mobile.
9. Âm thanh (SESSION-045):
   - Chưa mở trước cử chỉ đầu tiên, mở ngay ở lần bấm đầu.
   - Nút nhạc nền phát rồi tạm dừng, âm lượng được lưu.
   - Tệp nhạc trong bản build trùng từng byte với 9.6.

Ảnh chụp nằm trong `screenshots/`. Chưa thử với người dùng thật hay trình đọc màn hình.
