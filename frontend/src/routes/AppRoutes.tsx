import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { PageHeading } from "@/layouts/PortalChrome";
import { lazy, Suspense } from "react";
import { Empty, ErrorState, Loading } from "@/components/State";
import { portalFor, useAuth, type Portal } from "@/features/auth/auth";
import { Login } from "@/features/auth/Login";
import { AdminUsers } from "@/features/auth/AdminUsers";
import { AdminData } from "@/features/admin/AdminData";
import { Dashboard } from "@/features/dashboard/Dashboard";
import { Orders } from "@/features/orders/Orders";
import { ShipmentPage } from "@/features/service/ShipmentPage";
import { ReliabilityPage } from "@/features/service/ReliabilityPage";
import { SecurityPage } from "@/features/service/SecurityPage";
import { ProductQualityPage } from "@/features/service/ProductQualityPage";
import { SatisfactionPage } from "@/features/service/SatisfactionPage";
import { SupportPage } from "@/features/service/SupportPage";
import { AuthLayout } from "@/layouts/auth/AuthLayout";
import { BusinessLayout } from "@/layouts/business/BusinessLayout";
import { CustomerLayout } from "@/layouts/customer/CustomerLayout";
import { modules, seesModule } from "./modules";

import { NotificationCenter } from "@/features/service/Notifications";

const KpiPage = lazy(() =>
  import("@/features/service/KpiPage").then((module) => ({
    default: module.KpiPage,
  })),
);

function Protected({ portal }: { portal: Portal }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return portalFor(user.role) === portal ? (
    <Outlet />
  ) : (
    <Navigate to={"/" + portalFor(user.role)} replace />
  );
}

function ModulePage({ feature }: { feature: (typeof modules)[number] }) {
  const { user } = useAuth();
  if (!user || !seesModule(user.role, feature))
    return (
      <Empty
        title="Không có quyền truy cập"
        detail="Module này nằm ngoài phạm vi tài khoản."
      />
    );
  const page = {
    tim: <ShipmentPage />,
    res: <SupportPage />,
    rel: <ReliabilityPage />,
    sec: <SecurityPage />,
    ta: <ProductQualityPage />,
    cs: <SatisfactionPage />,
  }[feature.path];
  if (page)
    return (
      <>
        {user.role === "ADMIN" && (
          <p className="operation-warning" role="note">
            Quản trị viên xem module để giám sát và chỉ chỉnh cấu hình hệ thống.
            Phê duyệt và xử lý nghiệp vụ do Quản lý và nhân sự vận hành thực
            hiện.
          </p>
        )}
        {page}
      </>
    );
  return (
    <>
      <h1>{feature.title}</h1>
      <Empty
        title="Chưa triển khai"
        detail="Module sẽ được phát triển trong các phase nghiệp vụ."
      />
    </>
  );
}

// Inside a portal the layout already renders <main> (ISS-18).
function NotFound({ inPortal = false }: { inPortal?: boolean }) {
  const content = (
    <>
      <h1>Không tìm thấy trang</h1>
      <Link to="/">Về trang chính</Link>
    </>
  );
  return inPortal ? content : <main className="page">{content}</main>;
}

export function AppRoutes() {
  const { user, pending, error, retry, setToken } = useAuth();
  const home = user ? "/" + portalFor(user.role) : "/login";
  if (pending)
    return (
      <main className="page">
        <Loading message="Đang kiểm tra phiên đăng nhập…" />
      </main>
    );
  if (error)
    return (
      <main className="page">
        <ErrorState
          detail="Không thể xác minh phiên đăng nhập."
          retry={retry}
        />
        <button className="text-action" onClick={() => setToken(null)}>
          Về trang đăng nhập
        </button>
      </main>
    );

  return (
    <Routes>
      <Route path="/" element={<Navigate to={home} replace />} />
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={user ? <Navigate to={home} replace /> : <Login />}
        />
      </Route>
      {(["business", "customer"] as const).map((portal) => (
        <Route
          key={portal}
          path={portal}
          element={<Protected portal={portal} />}
        >
          <Route
            element={
              portal === "business" ? <BusinessLayout /> : <CustomerLayout />
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="notifications" element={<NotificationCenter />} />
            {portal === "business" && (
              <Route
                path="admin/users"
                element={
                  user?.role === "ADMIN" ? (
                    <AdminUsers />
                  ) : (
                    <Navigate to={home} replace />
                  )
                }
              />
            )}
            {portal === "business" && (
              <Route
                path="admin/data"
                element={
                  user?.role === "ADMIN" ? (
                    <AdminData />
                  ) : (
                    <Navigate to={home} replace />
                  )
                }
              />
            )}
            {portal === "business" && (
              <Route
                path="kpi"
                element={
                  <Suspense fallback={<Loading />}>
                    <KpiPage />
                  </Suspense>
                }
              />
            )}
            <Route
              path="orders"
              element={
                <>
                  <PageHeading
                    title="Danh sách đơn hàng"
                    description="Đơn hàng trong phạm vi tài khoản, kèm trạng thái và tổng tiền."
                  />
                  <Orders />
                </>
              }
            />
            {modules.map((feature) => (
              <Route
                key={feature.path}
                path={feature.path}
                element={<ModulePage feature={feature} />}
              />
            ))}
            <Route path="*" element={<NotFound inPortal />} />
          </Route>
        </Route>
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
