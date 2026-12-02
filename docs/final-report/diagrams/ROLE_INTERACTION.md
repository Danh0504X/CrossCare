# Phối hợp vai trò

```mermaid
flowchart LR
  A["Admin"] -->|Cấu hình tài khoản và dữ liệu| M["Quản lý"]
  L["Logistics"] -->|Mốc vận chuyển| T["Cảnh báo"]
  T --> S["CSKH"]
  S -->|Đề xuất| M
  M -->|Duyệt| C["Khách hàng"]
  C -->|Chọn và đánh giá| S
```
