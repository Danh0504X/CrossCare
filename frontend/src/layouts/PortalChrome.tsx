import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/controls";
import { Notifications } from "@/features/service/Notifications";
import { roleLabels, useAuth, type Portal } from "@/features/auth/auth";
import { modules, seesModule } from "@/routes/modules";

export function PortalNavigation({ portal }: { portal: Portal }) {
  const { user } = useAuth();
  if (!user) return null;
  const root = "/" + portal;
  return (
    <nav aria-label="Điều hướng portal" className="portal-nav">
      <NavLink end to={root}>
        Tổng quan
      </NavLink>
      <NavLink to={root + "/orders"}>Đơn hàng</NavLink>
      {portal === "business" && user.role === "ADMIN" && (
        <>
          <NavLink to={root + "/admin/users"}>Quản lý tài khoản</NavLink>
          <NavLink to={root + "/admin/data"}>Dữ liệu nền</NavLink>
        </>
      )}
      {portal === "business" &&
        (user.role === "ADMIN" || user.role === "MANAGER") && (
          <NavLink to={root + "/kpi"}>Báo cáo KPI</NavLink>
        )}
      <div className="nav-divider" />
      {modules
        .filter((feature) => seesModule(user.role, feature))
        .map((feature) => (
          <NavLink key={feature.path} to={root + "/" + feature.path}>
            {portal === "business" && (
              <span className="module-code">{feature.code}</span>
            )}
            {feature.title}
          </NavLink>
        ))}
    </nav>
  );
}

export function PortalHeader({ title }: { title: string }) {
  const { user, setToken } = useAuth();
  if (!user) return null;
  return (
    <header className="portal-header">
      <span className="portal-title">{title}</span>
      <div className="header-actions">
        <Notifications />
        <div className="profile">
          <strong>{user.name}</strong>
          <small>{roleLabels[user.role]}</small>
        </div>
        <Button variant="secondary" onClick={() => setToken(null)}>
          Đăng xuất
        </Button>
      </div>
    </header>
  );
}
