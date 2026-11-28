# Commit History

Ghi các checkpoint triển khai xác minh bằng Git. Các commit tài liệu ghi nhận hash được tạo sau checkpoint tương ứng.

| Commit hash                                | Message                                                          | Phase | Session                  | Nội dung                                                              | Giới hạn                                                   |
| ------------------------------------------ | ---------------------------------------------------------------- | ----- | ------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| `d4d2bbcc5f97c242d5a872cb41b672ff6943796d` | feat(foundation): initialize CrossCare portals and API           | 1     | SESSION-001              | Nền tảng, DB, auth, hai portal và Project Memory                      | Module nghiệp vụ ở mức khung                               |
| `bae5360f71046f32f30871c30d577394a7baa8f8` | feat(service): add core data, delivery coordination and recovery | 2–3   | SESSION-002, SESSION-003 | Trạng thái tài khoản, TIM, RES, thông báo và quyền sở hữu             | Chi phí giả lập, bằng chứng dạng văn bản                   |
| `5a7f74a47d5821ac71e9d62972646dc03b887773` | feat(quality): add order verification and privacy workflows      | 4     | SESSION-004              | REL và SEC, kiểm chứng trước vận chuyển và phân quyền báo cáo         | Mã nhận và chính sách mô phỏng, thống kê theo mẫu phản hồi |
| `d8fffc969f42e2d0a9c7813d86e5b0e053605a30` | feat(experience): add product review and satisfaction workflows  | 5     | SESSION-005              | TA, nội dung và phiên bản hình ảnh; CS, khảo sát và cải thiện         | Bảng hỏi demo, kiểm duyệt trực quan thủ công               |
| `5600c912ef8f084cfb5358e57383371ca9e96952` | feat(kpi): integrate operational quality metrics and reporting   | 6     | SESSION-006              | 18 KPI, dữ liệu đo, ngưỡng, biểu đồ, lọc và CSV                       | Báo cáo demo trực tiếp, trường đo lịch sử có thể trống     |
| `55f484bca9d3deeec3800e7b8189801153b5f084` | feat(release): verify CrossCare demo deployment and recovery     | 7     | SESSION-007              | Bản build, demo seed, Edge, backup/restore, audit và báo cáo cả dự án | Triển khai loopback, máy chủ bên ngoài chờ hạ tầng         |
