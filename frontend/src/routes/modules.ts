import type { Role } from "@/features/auth/auth";

export const modules = [
  {
    path: "res",
    code: "RES",
    title: "Hỗ trợ khách hàng",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
  {
    path: "rel",
    code: "REL",
    title: "Độ tin cậy đơn hàng",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
  {
    path: "sec",
    code: "SEC",
    title: "An toàn và riêng tư",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
  {
    path: "tim",
    code: "TIM",
    title: "Vận chuyển",
    businessRoles: ["MANAGER", "SUPPORT_STAFF", "LOGISTICS_PARTNER"],
  },
  {
    path: "ta",
    code: "TA",
    title: "Thông tin sản phẩm",
    businessRoles: ["MANAGER"],
  },
  {
    path: "cs",
    code: "CS",
    title: "Đánh giá dịch vụ",
    businessRoles: ["MANAGER", "SUPPORT_STAFF"],
  },
] satisfies {
  path: string;
  code: string;
  title: string;
  businessRoles: Role[];
}[];

export function seesModule(role: Role, feature: (typeof modules)[number]) {
  const businessRoles: Role[] = feature.businessRoles;
  return (
    role === "CUSTOMER" || role === "ADMIN" || businessRoles.includes(role)
  );
}
