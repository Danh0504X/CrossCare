import type { Role } from "@/features/auth/auth";

export const modules = [
  {
    path: "res",
    code: "RES",
    title: "Hỗ trợ khách hàng",
    businessHint: "Hồ sơ hỗ trợ, bằng chứng và phương án phục hồi",
    customerHint: "Gửi yêu cầu hỗ trợ và chọn phương án xử lý",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
  {
    path: "rel",
    code: "REL",
    title: "Độ tin cậy đơn hàng",
    businessHint: "Kiểm chứng đóng gói và phản ánh nhận hàng",
    customerHint: "Xác nhận nhận hàng và yêu cầu điều chỉnh đơn",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
  {
    path: "sec",
    code: "SEC",
    title: "An toàn và riêng tư",
    businessHint: "Chính sách dữ liệu và báo cáo sự cố an toàn",
    customerHint: "Quản lý đồng ý sử dụng dữ liệu và báo sự cố",
    businessRoles: ["MANAGER"],
  },
  {
    path: "tim",
    code: "TIM",
    title: "Vận chuyển",
    businessHint: "Hành trình, thời gian giao dự kiến và điều phối giao nhận",
    customerHint: "Theo dõi hành trình và đổi phương thức giao",
    businessRoles: ["MANAGER", "SUPPORT_STAFF", "LOGISTICS_PARTNER"],
  },
  {
    path: "ta",
    code: "TA",
    title: "Thông tin sản phẩm",
    businessHint: "Nội dung tiếng Việt, hình ảnh và phiên bản hiển thị",
    customerHint: "Xem thông tin sản phẩm và góp ý hình ảnh",
    businessRoles: ["MANAGER"],
  },
  {
    path: "cs",
    code: "CS",
    title: "Đánh giá dịch vụ",
    businessHint: "Khảo sát, góp ý và nhiệm vụ cải thiện",
    customerHint: "Đánh giá trải nghiệm và gửi góp ý",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
] satisfies {
  path: string;
  code: string;
  title: string;
  businessHint: string;
  customerHint: string;
  businessRoles: Role[];
}[];

export function seesModule(role: Role, feature: (typeof modules)[number]) {
  const businessRoles: Role[] = feature.businessRoles;
  return (
    role === "CUSTOMER" || role === "ADMIN" || businessRoles.includes(role)
  );
}
