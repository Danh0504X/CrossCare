import { Link } from "react-router-dom";
import { Card } from "@/components/ui/surfaces";
import { Orders } from "@/features/orders/Orders";
import { portalFor, useAuth } from "@/features/auth/auth";
import { modules, seesModule } from "@/routes/modules";

export function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  const portal = portalFor(user.role);
  return (
    <>
      <div className="page-heading">
        <h1>
          {portal === "business"
            ? "Tổng quan chất lượng dịch vụ"
            : "Tổng quan đơn hàng"}
        </h1>
        <p>Dữ liệu vận hành giả lập của CrossCare.</p>
      </div>
      <Orders />
      <section className="module-section">
        <h2>
          {portal === "customer" ? "Dịch vụ khách hàng" : "Module nghiệp vụ"}
        </h2>
        <div className="module-grid">
          {modules
            .filter((feature) => seesModule(user.role, feature))
            .map((feature) => (
              <Card key={feature.path} className="module-card">
                <span className="module-code">{feature.code}</span>
                <Link to={feature.path}>{feature.title}</Link>
                {(feature.path === "ta" || feature.path === "cs") && (
                  <small>Chưa triển khai</small>
                )}
              </Card>
            ))}
        </div>
      </section>
    </>
  );
}
