// Demo wording. Keep identifiers and order stable for already stored answers.
const groups = {
  RES: [
    "Dễ tìm kênh hỗ trợ",
    "Phản hồi nhanh khi cần giúp",
    "Được cập nhật chủ động",
    "Nhân viên hiểu yêu cầu",
    "Có phương án khi gặp vấn đề",
  ],
  REL: [
    "Thông tin đơn chính xác",
    "Nhận đúng sản phẩm",
    "Nhận đủ số lượng",
    "Cam kết dịch vụ được thực hiện",
    "Sai sót được xử lý đáng tin cậy",
  ],
  SEC: [
    "Hiểu mục đích dùng dữ liệu",
    "Cảm thấy an toàn khi cung cấp dữ liệu",
    "Dễ quản lý lựa chọn riêng tư",
    "Dữ liệu cá nhân được bảo vệ",
    "Dễ báo cáo sự cố an toàn",
  ],
  TIM: [
    "Dễ theo dõi tiến độ",
    "ETA được cập nhật kịp thời",
    "Đơn đến đúng hạn",
    "Phương thức giao phù hợp",
    "Được báo sớm khi có chậm trễ",
  ],
  TA: [
    "Hình ảnh sản phẩm rõ nét",
    "Thông tin tiếng Việt dễ hiểu",
    "Thông số và kích thước dễ tìm",
    "Bố cục dễ sử dụng",
    "Hình ảnh phù hợp nội dung sản phẩm",
  ],
};

export const questions = Object.entries(groups).flatMap(([group, labels]) =>
  labels.map((text, index) => ({ id: group + (index + 1), group, text })),
);

export function mean(values: number[]) {
  return values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : null;
}
