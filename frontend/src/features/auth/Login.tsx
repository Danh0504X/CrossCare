import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button, Input, Select } from "@/components/ui/controls";
import { api, ApiError } from "@/services/api";
import { demoPasswords } from "../../../../backend/seed/demo-credentials";
import { useAuth } from "./auth";

const demoAccounts = [
  { role: "Khách hàng", id: "customer", email: "customer@crosscare.test" },
  {
    role: "Quản lý chất lượng",
    id: "manager",
    email: "manager@crosscare.test",
  },
  { role: "Nhân viên CSKH", id: "support", email: "support@crosscare.test" },
  {
    role: "Đối tác vận chuyển",
    id: "logistics",
    email: "logistics@crosscare.test",
  },
  { role: "Quản trị viên", id: "admin", email: "admin@crosscare.test" },
] as const;

export function Login() {
  const { setToken } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useMutation({
    mutationFn: () =>
      api<{ accessToken: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    onSuccess: ({ accessToken }) => setToken(accessToken),
  });

  const selected = demoAccounts.find((account) => account.email === email);
  const showsDemoPassword =
    selected !== undefined && password === demoPasswords[selected.id];

  function choose(value: string) {
    setEmail(value);
    const account = demoAccounts.find((account) => account.email === value);
    setPassword(account ? demoPasswords[account.id] : "");
    login.reset();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate();
  }

  return (
    <form className="login-form" onSubmit={submit}>
      <h1>Đăng nhập</h1>
      <label>
        Bạn muốn đăng nhập bằng tài khoản demo nào?
        <Select
          value={selected?.email ?? ""}
          disabled={login.isPending}
          onChange={(event) => choose(event.target.value)}
        >
          <option value="" disabled>
            Chọn vai trò demo
          </option>
          {demoAccounts.map(({ role, email }) => (
            <option key={email} value={email}>
              {role} · {email}
            </option>
          ))}
        </Select>
      </label>
      <table className="demo-accounts">
        <caption>Tài khoản demo công khai</caption>
        <thead>
          <tr>
            <th scope="col">Vai trò</th>
            <th scope="col">Email · Mật khẩu</th>
          </tr>
        </thead>
        <tbody>
          {demoAccounts.map(({ role, id, email: accountEmail }) => (
            <tr
              key={id}
              aria-current={accountEmail === email ? "true" : undefined}
            >
              <th scope="row">
                <button
                  type="button"
                  className="link-button"
                  disabled={login.isPending}
                  onClick={() => choose(accountEmail)}
                >
                  {role}
                </button>
              </th>
              <td>
                <code>{accountEmail}</code>
                <code>{demoPasswords[id]}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <label>
        Email
        <Input
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          required
        />
      </label>
      <label>
        Mật khẩu
        <Input
          type={showsDemoPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          maxLength={128}
          required
        />
      </label>
      {login.isError && (
        <p className="form-error" role="alert">
          {login.error instanceof ApiError
            ? login.error.message
            : "Không thể kết nối đến máy chủ."}
        </p>
      )}
      <Button type="submit" disabled={login.isPending}>
        {login.isPending ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
    </form>
  );
}
