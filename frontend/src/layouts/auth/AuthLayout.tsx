import { Outlet } from "react-router-dom";

export function Brand() {
  return (
    <span className="brand">
      <span aria-hidden="true" className="brand-mark">
        +
      </span>{" "}
      CrossCare
    </span>
  );
}

export function AuthLayout() {
  return (
    <main className="auth-layout">
      <aside className="auth-brand">
        <Brand />
        <p>Quản trị chất lượng dịch vụ thương mại điện tử xuyên biên giới.</p>
      </aside>
      <div className="auth-content">
        <Outlet />
      </div>
    </main>
  );
}
