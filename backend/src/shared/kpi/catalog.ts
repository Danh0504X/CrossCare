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
      "Đơn có ít nhất một thông báo chủ động / số đơn được tạo trong kỳ.",
  },
  KPI_RES02: {
    module: "RES",
    label: "Tỷ lệ cung cấp phương án thay thế",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.8,
    minimumSample: 1,
    formula:
      "Hồ sơ có phương án đã duyệt, được chọn hoặc bị khách từ chối / số hồ sơ tạo trong kỳ.",
  },
  KPI_RES03: {
    module: "RES",
    label: "Số lần liên hệ trung bình",
    unit: "contacts",
    direction: "max",
    defaultTarget: 2,
    minimumSample: 1,
    formula:
      "Tổng lượt nhắn của khách, kể cả tin mở hồ sơ / số hồ sơ tạo trong kỳ.",
  },
  KPI_REL01: {
    module: "REL",
    label: "Tỷ lệ giao đúng lần đầu",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.95,
    minimumSample: 1,
    formula:
      "Kết quả nhận đúng / phản hồi nhận hàng trong kỳ. Một phản hồi được lưu cho mỗi đơn.",
  },
  KPI_REL02: {
    module: "REL",
    label: "Tỷ lệ sai sót đơn hàng",
    unit: "percent",
    direction: "max",
    defaultTarget: 0.05,
    minimumSample: 1,
    formula: "Kết quả sai hoặc thiếu / phản hồi nhận hàng trong kỳ.",
  },
  KPI_REL03: {
    module: "REL",
    label: "Chi phí khắc phục sai sót",
    unit: "vnd",
    direction: "max",
    defaultTarget: 100000,
    minimumSample: 1,
    formula:
      "Tổng chi phí phương án đã chọn của hồ sơ hoàn tất trên đơn có báo sai hoặc thiếu.",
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
      "Điểm trung bình biến quan sát SEC2 (cảm nhận an toàn khi cung cấp dữ liệu) của bảng hỏi đang dùng.",
    variables: ["SEC2"],
  },
  KPI_TIM01: {
    module: "TIM",
    label: "Tỷ lệ giao đúng hạn",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.9,
    minimumSample: 1,
    formula:
      "Đơn giao không muộn hơn ETA / đơn có cả ETA và ngày giao thực tế trong kỳ.",
  },
  KPI_TIM02: {
    module: "TIM",
    label: "Độ lệch chuẩn thời gian giao",
    unit: "days",
    direction: "max",
    defaultTarget: 2,
    minimumSample: 2,
    formula:
      "Độ lệch chuẩn tổng thể của số ngày từ tạo đơn đến giao, tính theo ngày giao trong kỳ. Cần ít nhất hai đơn.",
  },
  KPI_TIM03: {
    module: "TIM",
    label: "Điểm phù hợp nhu cầu",
    unit: "score",
    direction: "min",
    defaultTarget: 4,
    minimumSample: 1,
    formula:
      "Điểm trung bình biến quan sát TIM4 (phương thức giao phù hợp) của bảng hỏi đang dùng.",
    variables: ["TIM4"],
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
      "Trung bình điểm của các biến quan sát TA1–TA5 trong bảng hỏi đang dùng.",
    variables: ["TA1", "TA2", "TA3", "TA4", "TA5"],
  },
  KPI_CS01: {
    module: "CS",
    label: "CSAT",
    unit: "percent",
    direction: "min",
    defaultTarget: 0.8,
    minimumSample: 1,
    formula:
      "Phản hồi sau mua hoặc hỗ trợ có điểm hài lòng 4–5 / tổng phản hồi của hai nhóm.",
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
      "Điểm trung bình câu hài lòng tổng thể trong khảo sát chất lượng của bảng hỏi đang dùng.",
  },
} as const satisfies Record<string, KpiDefinition>;

export type KpiId = keyof typeof definitions;
export const kpiIds = Object.keys(definitions) as KpiId[];
