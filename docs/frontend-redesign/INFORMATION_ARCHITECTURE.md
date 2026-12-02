# INFORMATION ARCHITECTURE

Ứng dụng dùng hash routing để tải lại trực tiếp được trên static host.

| Đường dẫn | Nội dung |
| --- | --- |
| `#/` | Tổng quan |
| `#/labs` hoặc `#/labs/:code` | Phòng thực hành: tab hồ sơ ba giai đoạn (mặc định) và bài chuyên sâu (`?bo=chuyen-sau`) |
| `#/case/:group` | Chơi hồ sơ ba giai đoạn. Tải lại trang vẫn tiếp tục đúng bước |
| `#/arena/:id` | Bài chuyên sâu, gồm bàn thực hành và debrief |
| `#/report` | Kết quả |
| `#/research` | Cơ sở nghiên cứu và cách chấm |
| `#/profile` | Hồ sơ của tôi và bảng xếp hạng phiên |
| `#/challenge` | Thử thách tổng hợp |

Đường dẫn cũ `#/missions` tự chuyển về `#/labs`. Hai ngân hàng dữ liệu là tệp JSON tĩnh, được tải song song lúc mở ứng dụng.
