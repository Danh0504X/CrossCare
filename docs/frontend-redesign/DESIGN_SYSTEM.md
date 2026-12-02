# DESIGN SYSTEM

Tất cả token nằm trong `frontend/src/academy/academy.css`. Cùng một hệ được dùng cho mọi trang.

**Màu sắc**
- Rail và hero màu navy, hành động chính màu teal, nền giấy sáng, panel trắng viền xám.
- Màu trạng thái good / part / bad luôn đi kèm chữ, không dùng màu đơn thuần.
- Hai chuỗi dữ liệu dùng xanh `#257de0` (hài lòng) và cam `#f47230` (nhà bán) theo bảng tham chiếu dataviz. Cam dưới 3:1 nên luôn có nhãn trực tiếp và bảng số.
- Bảng nhiệt dùng thang xanh một màu.

**Chữ và bố cục**
- Thân bài 16 px. Tình huống 17,5 px, line-height 1,75, rộng tối đa khoảng 76 ký tự.
- Phương án là thẻ có chữ cái. Sau khi nộp, thẻ đổi trạng thái: chọn đúng, đúng nhưng bỏ sót (viền nét đứt), chọn nhầm.
- Cột câu hỏi dính khi cuộn, có thanh đếm "Đã chọn x/y". Bố cục đổi ở 1050 px và 760 px.

**Chuyển động và in**
- Chuyển cảnh 180–250 ms. Bỏ chuyển động khi người dùng bật `prefers-reduced-motion`.
- Có bản in cho trang Kết quả.
