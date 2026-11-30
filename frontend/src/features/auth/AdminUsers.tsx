import { useState } from "react";
import { PageHeading } from "@/layouts/PortalChrome";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Input, Select } from "@/components/ui/controls";
import { Card } from "@/components/ui/surfaces";
import {
  OperationForm,
  useOperationQuery,
} from "@/features/service/operations";
import { roleLabels, useAuth, type User } from "./auth";

type Account = User & { isActive: boolean };
const roles = Object.entries(roleLabels);

function AccountForm({ account }: { account?: Account }) {
  const { user } = useAuth();
  const ownAccount = Boolean(account && account.id === user?.id);
  return (
    <OperationForm
      label={account ? "Lưu tài khoản" : "Tạo tài khoản"}
      confirm={(form) => {
        if (!account || ownAccount) return;
        const role = form.get("role") as Account["role"];
        const changedRole = role !== account.role;
        const disabled = account.isActive && form.get("status") === "disabled";
        if (!changedRole && !disabled) return;
        return {
          action: disabled ? "Vô hiệu hóa tài khoản" : "Thay đổi vai trò",
          subject: account.email,
          consequence: [
            disabled && "Tài khoản sẽ mất quyền truy cập hệ thống.",
            changedRole &&
              "Quyền truy cập sẽ chuyển sang vai trò " + roleLabels[role] + ".",
          ]
            .filter(Boolean)
            .join(" "),
        };
      }}
      submit={(form) => ({
        path: account ? `/admin/users/${account.id}` : "/admin/users",
        data: {
          name: form.get("name"),
          email: form.get("email"),
          role: ownAccount ? account?.role : form.get("role"),
          ...(account
            ? { isActive: ownAccount || form.get("status") === "active" }
            : { password: form.get("password") }),
        },
      })}
    >
      <label>
        Họ tên{" "}
        <Input
          name="name"
          defaultValue={account?.name}
          maxLength={120}
          required
        />
      </label>
      <label>
        Email{" "}
        <Input
          name="email"
          type="email"
          defaultValue={account?.email}
          maxLength={254}
          required
        />
      </label>
      <label>
        Vai trò
        <Select
          name="role"
          defaultValue={account?.role ?? "CUSTOMER"}
          disabled={ownAccount}
        >
          {roles.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </label>
      {account ? (
        <label>
          Trạng thái
          <Select
            name="status"
            defaultValue={account.isActive ? "active" : "disabled"}
            disabled={ownAccount}
          >
            <option value="active">Đang hoạt động</option>
            <option value="disabled">Đã vô hiệu hóa</option>
          </Select>
        </label>
      ) : (
        <label>
          Mật khẩu ban đầu (tối thiểu 12 ký tự)
          <Input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </label>
      )}
    </OperationForm>
  );
}

export function AdminUsers() {
  const accounts = useOperationQuery<Account[]>("/admin/users");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  if (accounts.isPending) return <Loading />;
  if (!accounts.data)
    return (
      <ErrorState
        detail="Không thể tải tài khoản."
        retry={() => void accounts.refetch()}
      />
    );
  const text = search.trim().toLocaleLowerCase("vi");
  const shown = accounts.data.filter(
    (entry) =>
      (!role || entry.role === role) &&
      (!status || entry.isActive === (status === "active")) &&
      [entry.name, entry.email].some((value) =>
        value.toLocaleLowerCase("vi").includes(text),
      ),
  );
  return (
    <>
      <RefreshWarning queries={[accounts]} />
      <PageHeading
        title="Quản lý tài khoản"
        description="Tạo tài khoản, đổi vai trò và kích hoạt hoặc vô hiệu hóa. Tài khoản có dữ liệu nghiệp vụ được giữ lại."
      />
      <Card className="operation-card">
        <h2>Tạo tài khoản</h2>
        <AccountForm />
      </Card>
      <Card className="operation-card">
        <h2>Danh sách tài khoản</h2>
        <div className="operation-form">
          <label>
            Tìm theo tên hoặc email{" "}
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            Lọc vai trò
            <Select
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <option value="">Tất cả vai trò</option>
              {roles.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Lọc trạng thái
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="disabled">Đã vô hiệu hóa</option>
            </Select>
          </label>
        </div>
        {shown.length ? (
          <ul className="operation-list">
            {shown.map((account) => (
              <li key={account.id}>
                <details>
                  <summary>
                    {account.name} · {account.email} ·{" "}
                    {roleLabels[account.role]} ·{" "}
                    {account.isActive ? "Đang hoạt động" : "Đã vô hiệu hóa"}
                  </summary>
                  <AccountForm
                    key={JSON.stringify(account)}
                    account={account}
                  />
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <Empty
            title="Không có tài khoản phù hợp"
            detail="Thử đổi bộ lọc hoặc từ khóa."
          />
        )}
      </Card>
    </>
  );
}
