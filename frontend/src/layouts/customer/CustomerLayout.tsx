import { Outlet } from "react-router-dom";
import { Brand } from "../auth/AuthLayout";
import { PortalHeader, PortalNavigation } from "../PortalChrome";

export function CustomerLayout() {
  return (
    <div className="customer-layout">
      <div className="customer-top">
        <Brand />
        <PortalHeader title="Customer Portal" />
      </div>
      <PortalNavigation portal="customer" />
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
