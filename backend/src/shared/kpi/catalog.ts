// Operational KPI codes (KPI_RES01…) are deliberately distinct from the
// research-variable codes of the questionnaire (RES1…). Survey-based KPIs name
// the variable codes they read in `variables`; they never use item position.
type KpiDefinition = {
  module: "RES" | "REL" | "SEC" | "TIM" | "TA" | "CS";
  label: string;
  unit: "percent" | "score" | "count" | "contacts" | "days" | "vnd";
  direction: "min" | "max";
  defaultTarget: number;
  minimumSample: number;
  formula: string;
  variables?: readonly string[];
};

export const definitions = {
  KPI_RES01: {
    module: "RES",
    label: "Tỷ lệ cập nhật chủ động",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.8,
    minimumSample: 1,
    formula:
      "Đơn được khách nhận thông báo chủ động từ lúc phát hiện nguy cơ giao trễ / đơn phát hiện nguy cơ giao trễ trong kỳ (theo thời điểm phát hiện). Đơn cũ thiếu thời điểm phát hiện nằm ngoài mẫu.",
  },
  KPI_RES02: {
    module: "RES",
    label: "Tỷ lệ sự cố được cung cấp phương án",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.8,
    minimumSample: 1,
    formula:
      "Sự cố đủ điều kiện có phương án đã duyệt, được chọn hoặc bị khách từ chối / sự cố đủ điều kiện tạo trong kỳ. Sự cố đủ điều kiện là hồ sơ mở từ cảnh báo giao trễ, cảnh báo kiểm chứng trước vận chuyển hoặc phản ánh sai/thiếu đã xác minh.",
  },
  KPI_RES03: {
    module: "RES",
    label: "Số lượt liên hệ trung bình trên hồ sơ đã xử lý",
    unit: "contacts",
    direction: "max",
    defaultTarget: 2,
    minimumSample: 1,
    formula:
      "Lượt liên hệ của khách / hồ sơ hoàn tất trong kỳ (theo thời điểm hoàn tất). Các tin liên tiếp của khách khi chưa có phản hồi của nhân viên tính là một lượt.",
  },
  KPI_REL01: {
    module: "REL",
    label: "Tỷ lệ giao đúng lần đầu",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.95,
    minimumSample: 1,
    formula:
      "Đơn có kết quả nhận hàng xác định trong kỳ được giao đúng lần đầu (khách xác nhận đúng, hoặc phản ánh sai/thiếu được kết luận không xác nhận) / đơn có kết quả xác định. Phản ánh chờ xác minh và đơn chưa có kết quả nằm ngoài mẫu.",
  },
  KPI_REL02: {
    module: "REL",
    label: "Tỷ lệ đơn có sai sót đã xác minh",
    unit: "percent",
    direction: "max",
    defaultTarget: 0.05,
    minimumSample: 1,
    formula:
      "Đơn có phản ánh sai/thiếu được xác minh / đơn có kết quả nhận hàng xác định trong kỳ. Kỳ đo theo thời điểm xác nhận của khách hoặc thời điểm kết luận xác minh.",
  },
  KPI_REL03: {
    module: "REL",
    label: "Chi phí khắc phục trung bình",
    unit: "vnd",
    direction: "max",
    defaultTarget: 100000,
    minimumSample: 1,
    formula:
      "Tổng chi phí phương án được khách chấp nhận / số sự cố sai/thiếu đã xác minh có hồ sơ liên kết hoàn tất trong kỳ. Mỗi đơn là một sự cố.",
  },
  KPI_SEC01: {
    module: "SEC",
    label: "Tỷ lệ truy cập đúng phạm vi được rà soát",
    unit: "percent",
    direction: "min",
    defaultTarget: 1,
    minimumSample: 1,
    formula:
      "Lượt rà soát được đánh dấu đúng phạm vi / tổng lượt rà soát ghi nhận trong kỳ.",
  },
  KPI_SEC02: {
    module: "SEC",
    label: "Số vụ vi phạm đã xác minh",
    unit: "count",
    direction: "max",
    defaultTarget: 0,
    minimumSample: 1,
    formula: "Số báo cáo đã xác minh trong các báo cáo đã kết luận trong kỳ.",
  },
  KPI_SEC03: {
    module: "SEC",
    label: "Điểm cảm nhận an toàn",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula:
      "Trung bình điểm các biến quan sát SEC1–SEC4 của bảng hỏi đang dùng.",
    variables: ["SEC1", "SEC2", "SEC3", "SEC4"],
  },
  KPI_TIM01: {
    module: "TIM",
    label: "Tỷ lệ giao đúng ngày cam kết ban đầu",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.9,
    minimumSample: 1,
    formula:
      "Đơn giao không muộn hơn ngày cam kết ban đầu (theo ngày giờ Việt Nam) / đơn đã giao trong kỳ có ngày cam kết ban đầu. Cam kết là ETA đầu tiên của đơn, không đổi khi sửa ETA; đơn cũ thiếu cam kết nằm ngoài mẫu.",
  },
  KPI_TIM02: {
    module: "TIM",
    label: "Độ lệch chuẩn thời gian giao theo tuyến",
    unit: "days",
    direction: "max",
    defaultTarget: 2,
    minimumSample: 2,
    formula:
      "Độ lệch chuẩn tổng thể số ngày từ tạo đơn đến giao của từng tuyến, theo ngày giao trong kỳ; tuyến cần ít nhất hai đơn. Giá trị báo cáo là tuyến có độ lệch lớn nhất, kèm chi tiết từng tuyến. Đơn chưa có tuyến nằm ngoài mẫu.",
  },
  KPI_TIM03: {
    module: "TIM",
    label: "Điểm phù hợp nhu cầu",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula: "Điểm trung bình biến quan sát TIM2 của bảng hỏi đang dùng.",
    variables: ["TIM2"],
  },
  KPI_TA01: {
    module: "TA",
    label: "Tỷ lệ hình ảnh đạt chuẩn",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.9,
    minimumSample: 1,
    formula:
      "Ảnh đạt ngưỡng 640 × 480 px / các bản nội dung được lưu trong kỳ. Định dạng và dung lượng được kiểm tra khi tải.",
  },
  KPI_TA02: {
    module: "TA",
    label: "Tỷ lệ bản địa hóa đạt chuẩn",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.9,
    minimumSample: 1,
    formula:
      "Bản nội dung đạt bản địa hóa / bản nội dung tạo trong kỳ có kết quả bản địa hóa.",
  },
  KPI_TA03: {
    module: "TA",
    label: "Điểm tính hữu hình",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula:
      "Trung bình điểm các biến quan sát TA1–TA4 của bảng hỏi đang dùng.",
    variables: ["TA1", "TA2", "TA3", "TA4"],
  },
  KPI_CS01: {
    module: "CS",
    label: "Điểm hài lòng sau hỗ trợ",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula:
      "Điểm hài lòng trung bình (1–5) của khảo sát sau hỗ trợ tạo trong kỳ. CSAT được giữ là chỉ tiêu quản trị riêng trong trang Đánh giá dịch vụ.",
  },
  KPI_CS02: {
    module: "CS",
    label: "CES",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula: "Điểm dễ xử lý trung bình sau hỗ trợ. Điểm 5 là dễ nhất.",
  },
  KPI_CS03: {
    module: "CS",
    label: "Điểm hài lòng tổng thể",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula:
      "Tạm dùng điểm trung bình câu hài lòng tổng thể trong khảo sát chất lượng. Định nghĩa duyệt là Mean CS1–CS4; bảng hỏi đang dùng chưa có các biến này (chờ ACAD-01).",
  },
} as const satisfies Record<string, KpiDefinition>;

export type KpiId = keyof typeof definitions;
export const kpiIds = Object.keys(definitions) as KpiId[];
