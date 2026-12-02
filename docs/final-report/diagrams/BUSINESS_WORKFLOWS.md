# Sơ đồ quy trình

## WF-01

```mermaid
flowchart LR
  N0["Cập nhật ETA"]
  N1["Phát hiện nguy cơ và thông báo"]
  N2["Mở hồ sơ hỗ trợ"]
  N3["Đề xuất và duyệt"]
  N4["Khách chọn"]
  N5["Hoàn tất và mời khảo sát"]
  N0 --> N1 --> N2 --> N3 --> N4 --> N5
```

## WF-02

```mermaid
flowchart LR
  N0["Kiểm chứng đóng gói"]
  N1["Ghi sai lệch và chặn bàn giao"]
  N2["Điều chỉnh và kiểm chứng lại"]
  N3["Ghi mốc bàn giao"]
  N0 --> N1 --> N2 --> N3
```

## WF-03

```mermaid
flowchart LR
  N0["Báo sai hoặc thiếu"]
  N1["Liên kết hồ sơ và thêm bằng chứng"]
  N2["Ghi kết luận"]
  N3["Duyệt và chọn phương án"]
  N4["Hoàn tất và cập nhật chất lượng"]
  N0 --> N1 --> N2 --> N3 --> N4
```

## WF-04

```mermaid
flowchart LR
  N0["Khai ngày cần nhận"]
  N1["So sánh phương thức"]
  N2["Gửi yêu cầu"]
  N3["Xem xét"]
  N4["Thông báo kết quả"]
  N0 --> N1 --> N2 --> N3 --> N4
```

## WF-05

```mermaid
flowchart LR
  N0["Xem chính sách"]
  N1["Lưu lựa chọn hoặc báo sự cố"]
  N2["Quản lý xác minh"]
  N3["Khách xem kết quả"]
  N0 --> N1 --> N2 --> N3
```

## WF-06

```mermaid
flowchart LR
  N0["Tải ảnh và lưu nháp"]
  N1["Kiểm tra kỹ thuật"]
  N2["Duyệt nội dung và bản địa hóa"]
  N3["Công bố"]
  N4["Khách xem và góp ý"]
  N0 --> N1 --> N2 --> N3 --> N4
```

## WF-07

```mermaid
flowchart LR
  N0["Giao hàng hoặc xử lý xong"]
  N1["Mời đánh giá"]
  N2["Khách gửi khảo sát"]
  N3["Chuyển diện xem xét"]
  N4["Phân loại và theo dõi nhiệm vụ"]
  N0 --> N1 --> N2 --> N3 --> N4
```

## WF-08

```mermaid
flowchart LR
  N0["Admin đăng nhập"]
  N1["Quản lý tài khoản"]
  N2["Cấu hình dữ liệu nền"]
  N3["Kiểm tra quyền và theo dõi"]
  N0 --> N1 --> N2 --> N3
```
