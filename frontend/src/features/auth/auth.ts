import { createContext, useContext } from "react";

export const roleLabels = {
  ADMIN: "Quản trị viên",
  MANAGER: "Quản lý",
  SUPPORT_STAFF: "Nhân viên CSKH",
  LOGISTICS_PARTNER: "Đối tác vận chuyển",
  CUSTOMER: "Khách hàng",
} as const;

export type Role = keyof typeof roleLabels;
export type Portal = "business" | "customer";
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

// ADMIN-01: Admin configures and oversees; Manager and operational roles act on business records.
export const isOperator = (role?: Role) =>
  role === "MANAGER" ||
  role === "SUPPORT_STAFF" ||
  role === "LOGISTICS_PARTNER";

export const portalFor = (role: Role): Portal =>
  role === "CUSTOMER" ? "customer" : "business";

export const AuthContext = createContext<{
  token: string | null;
  user?: User;
  pending: boolean;
  error: boolean;
  refreshFailed: boolean;
  refreshing: boolean;
  retry: () => void;
  setToken: (token: string | null) => void;
} | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthProvider is missing");
  return auth;
}
