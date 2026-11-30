import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { RefreshWarning } from "@/components/State";
import { Button } from "@/components/ui/controls";
import { Notifications } from "@/features/service/Notifications";
import { roleLabels, useAuth, type Portal } from "@/features/auth/auth";
import { modules, seesModule } from "@/routes/modules";

export const portalLabels: Record<Portal, string> = {
  business: "Cổng nghiệp vụ",
  customer: "Cổng khách hàng",
};

function NavGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="nav-label" aria-hidden="true">
        {label}
      </span>
      {children}
    </>
  );
}

export function PortalNavigation({ portal }: { portal: Portal }) {
  const { user } = useAuth();
  if (!user) return null;
  const root = "/" + portal;
  const business = portal === "business";
  const features = modules.filter((feature) => seesModule(user.role, feature));
  return (
    <nav aria-label="Điều hướng portal" className="portal-nav">
      <NavGroup label="Chung">
        <NavLink end to={root}>
          Tổng quan
        </NavLink>
        <NavLink to={root + "/orders"}>Đơn hàng</NavLink>
        {business && (user.role === "ADMIN" || user.role === "MANAGER") && (
          <NavLink to={root + "/kpi"}>Báo cáo KPI</NavLink>
        )}
      </NavGroup>
      <NavGroup label={business ? "Nghiệp vụ" : "Dịch vụ"}>
        {features.map((feature) => (
          <NavLink key={feature.path} to={root + "/" + feature.path}>
            {business && <span className="module-code">{feature.code}</span>}
            {feature.title}
          </NavLink>
        ))}
      </NavGroup>
      {business && user.role === "ADMIN" && (
        <NavGroup label="Quản trị">
          <NavLink to={root + "/admin/users"}>Quản lý tài khoản</NavLink>
          <NavLink to={root + "/admin/data"}>Dữ liệu nền</NavLink>
        </NavGroup>
      )}
    </nav>
  );
}

export function PortalHeader({ portal }: { portal: Portal }) {
  const { user, setToken } = useAuth();
  if (!user) return null;
  const role = roleLabels[user.role];
  return (
    <header className="portal-header">
      <span className="portal-title">{portalLabels[portal]}</span>
      <div className="header-actions">
        <Notifications />
        <div className="profile">
          <span className="avatar" aria-hidden="true">
            {user.name.trim().charAt(0).toUpperCase()}
          </span>
          <span className="profile-text">
            <strong>{user.name}</strong>
            {/* Demo accounts are named after their role; avoid repeating it. */}
            {user.name !== role && <small>{role}</small>}
          </span>
        </div>
        <Button variant="secondary" onClick={() => setToken(null)}>
          Đăng xuất
        </Button>
      </div>
    </header>
  );
}

export function PortalSessionWarning() {
  const { refreshFailed, refreshing, retry } = useAuth();
  return (
    <RefreshWarning
      queries={[
        {
          isRefetchError: refreshFailed,
          isFetching: refreshing,
          refetch: retry,
        },
      ]}
    />
  );
}

export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="operation-actions">{actions}</div>}
    </div>
  );
}
