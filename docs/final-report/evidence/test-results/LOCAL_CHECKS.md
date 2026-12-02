# Kết quả thực chạy trên checkpoint 570e6e8

Ngày 01/12/2026, giờ Việt Nam. Node v24.12.0, Windows, Edge và MongoDB local. Không dùng URI hosted. Fixture tự sinh riêng cho các bộ kiểm thử.

| Lệnh | Mã thoát | Kết quả |
| --- | --- | --- |
| `npm run build` dưới sandbox | 1 | Vite/esbuild: Error: spawn EPERM |
| `VITE_API_URL=/api` + `npm run build` với quyền thực thi | 0 | Vite: 987 modules transformed, built in 7.35s. Backend tsc đạt |
| `npm run typecheck` | 0 | TypeScript cả hai workspace |
| `npm run lint` | 0 | ESLint toàn repo tại thời điểm chạy |
| `npx --no-install prettier --check frontend/src backend/src scripts` | 0 | All matched files use Prettier code style |
| `npm test` | 0 | 2 suites, 28 passed, 28 total, 0 failed, 0 skipped; 23.398 s |
| `npm run test:release` | 0 | Release verified: production assets, portal access, six modules, 18 KPIs and MongoDB persistence across restart |
| `npm run ui:capture -- docs/final-report/evidence/screenshots` | 0 | UI captured; 92 PNG và 1 manifest |
| Lượt Edge bổ sung cuối | 0 | Release verified; Audit logout assertion passed; 7 PNG tình huống |
| Hosted | — | BLOCKED do chưa biết URL bản hiện hành |
| Reset/restore | — | NOT_RUN cho thao tác khôi phục; release kiểm tra màn khi thiếu snapshot |

Lượt Edge bổ sung dùng bản sao tạm của kịch bản release, chèn phép chụp ảnh trước/sau và xác minh Admin đăng xuất rồi truy cập lại Business phải chuyển về Đăng nhập. Một lượt chụp trung gian hết thời gian chờ vì script chụp phương án trên trang kiểm chứng thay vì trang hồ sơ. Lượt chạy lại đã mở đúng hồ sơ và đạt. Lượt lỗi để lại một fixture local cô lập theo cơ chế giữ dữ liệu khi lỗi của bộ release. Các lệnh trên chạy độc lập với trang quản trị hosted.
