import { Outlet } from "react-router-dom";
import { Brand } from "../auth/AuthLayout";
import {
  PortalHeader,
  PortalNavigation,
  PortalSessionWarning,
} from "../PortalChrome";

export function BusinessLayout() {
  return (
    <div className="business-layout">
      <aside className="business-sidebar">
        <Brand />
        <PortalNavigation portal="business" />
      </aside>
      <div className="portal-body">
        <PortalHeader portal="business" />
        <main className="page">
          <PortalSessionWarning />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
