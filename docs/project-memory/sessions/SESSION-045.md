# SESSION-045 · Nhạc nền và âm thanh thao tác

03/12/2026. Checkpoint đầu phiên `97123f0`, nối tiếp SESSION-044.

## Yêu cầu

- Lấy nhạc của demo 9.6 dùng cho dự án và đặt nút phát nhạc ở header.
- Tiếng thao tác khi bấm nút không cần bật hay xin phép, luôn có từ lần bấm đầu tiên.

## Đã làm

- Tách nhạc nền từ `<audio id="ccBackgroundMusic">` của 9.6 thành `frontend/src/academy/assets/background-music.mp3` (710.530 byte, MP3 256 kbps, 44,1 kHz). Tệp chỉ tải khi bấm phát (`preload="none"`) và phát lặp.
- `sfx.ts`:
  - AudioContext mở ở `pointerdown`/`keydown` đầu tiên.
  - Mọi nút, liên kết và tab có tiếng click. Phần tử có `data-sfx` tự phát âm riêng (chọn, trả lời, hoàn thành).
  - Bỏ công tắc âm thanh và khóa `crosscare-academy-sound`.
- `Music.tsx`: nút Nhạc nền (bật/tạm dừng, trạng thái và lỗi) và thanh âm lượng. Âm lượng lưu ở `crosscare-academy-music-volume`, mặc định 28.
- Header thay nút âm thanh cũ bằng nút nhạc. Thanh âm lượng hiện ở màn hình từ 1181 px khi đang phát.
- Hồ sơ của tôi có nút nhạc kèm âm lượng và chú thích.
- `verify-academy.mjs` kiểm tra:
  - Tệp nhạc trong mã nguồn và bản build trùng từng byte với 9.6.
  - Âm thanh chưa mở trước cử chỉ đầu tiên và mở sau đó.
  - Nút header phát rồi tạm dừng được, âm lượng được lưu.

## Kiểm tra

PASSED:
- `npm run lint` và Prettier.
- Build frontend chạy bằng PowerShell, không có cảnh báo chunk.
- `node scripts/verify-academy.mjs` toàn bộ, kể cả phần nhạc nền.

NOT_RUN: nghe thử bằng loa thật. Edge headless chỉ xác nhận trạng thái phát.

## Giới hạn

Tệp nhạc không có metadata nên chưa rõ nguồn gốc và giấy phép. Tệp được lấy nguyên từ demo 9.6 của người dùng.

## Kết quả

Commit `bc30125` đã xác minh bằng `git rev-parse`. Project Memory, `docs/final-report/`, `Newdemo/`, SESSION-040/043/044/045 để ở working tree chờ review.
