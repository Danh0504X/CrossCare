# Báo cáo tổng kết CrossCare

Ngày 29/11/2026, giờ Việt Nam. CrossCare đã triển khai bảy phase trong phạm vi nguyên mẫu trình diễn khóa luận. Hai portal dùng chung API, xác thực và SQLite. Phase 7 xác minh bản build phục vụ frontend và API cùng origin trên loopback, đồng thời diễn tập phục hồi một bản sao SQLite. Việc chạy trên máy chủ bên ngoài phụ thuộc vào môi trường triển khai được cấp.

## Kết quả theo phase

| Phase                     | Công việc đã hoàn thành                                                                                            | Kiểm chứng tiêu biểu                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| 1 · Nền tảng              | React và NestJS, hai portal, thiết kế UI, năm role, JWT, SQLite, migration, Swagger, seed và Project Memory        | Build, health, login, DB sau restart, Edge cho cả hai portal                                                      |
| 2 · Dữ liệu và xác thực   | Trạng thái tài khoản, dữ liệu ETA/giao thực tế, ràng buộc theo sở hữu và phân công                                 | Hai khách hàng cách ly đơn; kiểm tra năm role và JWT khi vô hiệu hóa                                              |
| 3 · TIM & RES             | Hành trình, cảnh báo trễ, phương thức giao nhận, ticket, phân công, thông báo, phương án phục hồi                  | HTTP và Edge xác nhận yêu cầu giao nhận, duyệt, chọn phương án và hoàn tất giả lập                                |
| 4 · REL & SEC             | Kiểm chứng đơn, điều chỉnh, báo đúng/sai/thiếu, chất lượng nhà bán, consent theo phiên bản và xử lý sự cố          | Chặn vận chuyển khi chưa khớp; kiểm tra quyền người gửi và quản lý trên cả hai portal                             |
| 5 · TA & CS               | Upload và duyệt ảnh, nội dung tiếng Việt, phiên bản bố cục, khảo sát 25 mục demo, góp ý và cải thiện               | PNG, công bố, khảo sát, công thức và góp ý qua HTTP và Edge                                                       |
| 6 · KPI                   | 18 chỉ số liên module, công thức, cỡ mẫu, ngưỡng, lọc, biểu đồ, CSV và rà soát quyền                               | Dữ liệu fixture khớp cả 18 giá trị; Edge xác minh báo cáo và phân quyền                                           |
| 7 · Ổn định và triển khai | Bộ dữ liệu trình diễn lặp lại, chạy bản build cùng origin, kiểm thử phát hành, sao lưu và phục hồi SQLite, runbook | Bản build trên Edge nạp hai portal, sáu module và đủ mẫu cho 18 KPI; bản phục hồi cho kết quả báo cáo giống nguồn |

Các session nguyên bản ghi kết quả theo từng thời điểm. [Project Memory](../project-memory/PROJECT_STATE.md) · [Commit History](../project-memory/COMMIT_HISTORY.md)

## Kiểm tra phát hành

- Jest đạt 15/15 kiểm tra API, quyền, quy trình nghiệp vụ và số liệu KPI. Build, typecheck, ESLint và Prettier đều đạt.
- Bài kiểm tra phát hành áp dụng sáu migration trên DB mới, seed trình diễn hai lần, khởi động bản production trên loopback và dùng Edge kiểm tra hai portal.
- Diễn tập sao lưu chạy trong lúc SQLite có ghi dữ liệu ở WAL. Kiểm tra từ chối ghi đè và đối chiếu báo cáo trên backend khởi động từ tệp phục hồi.

## Dependency

Cài sạch từ lockfile và chạy audit toàn bộ lẫn bỏ dev đều cho kết quả 0 mục tại thời điểm kiểm tra. Bản vá thay các gói gián tiếp effect, glob và minimatch. Một số package cha vẫn khai báo dải cũ, nên `npm ls` báo phiên bản override nằm ngoài dải. Kiểm thử Prisma CLI, Jest có coverage và bản phát hành được dùng để kiểm tra khả năng tương thích trong dự án. [Effect advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw) · [Glob advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) · [Minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249)

## Các giới hạn ảnh hưởng đến cách trình diễn

- Dữ liệu, chi phí và vận chuyển đều được mô phỏng. KPI cho biết kết quả của bộ dữ liệu demo.
- Hai mươi lăm câu khảo sát dùng câu chữ demo. Đối chiếu với bảng hỏi gốc khi có tài liệu tham chiếu.
- Thông tin bằng chứng RES và hướng dẫn sản phẩm lưu dạng văn bản. Hình TA được kiểm tra metadata và duyệt bằng thao tác của người có quyền.
- Triển khai trực tuyến cần một máy chủ có TLS và ổ bền vững. Quy trình được mô tả trong runbook.

[Runbook triển khai và phục hồi](DEPLOYMENT.md) · [Nhật ký Phase 7](../project-memory/sessions/SESSION-007.md)
