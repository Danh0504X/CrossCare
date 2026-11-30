import { Outlet } from "react-router-dom";
import { Brand } from "../auth/AuthLayout";
import {
  PortalHeader,
  PortalNavigation,
  PortalSessionWarning,
} from "../PortalChrome";

export function CustomerLayout() {
  return (
    <div className="customer-layout">
      <div className="customer-top">
        <Brand />
        <PortalHeader portal="customer" />
      </div>
      <PortalNavigation portal="customer" />
      <main className="page">
        <PortalSessionWarning />
        <Outlet />
      </main>
    </div>
  );
}
