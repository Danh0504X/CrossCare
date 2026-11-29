import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button, Input, Select } from "@/components/ui/controls";
import { api, ApiError } from "@/services/api";
import { demoPassword } from "../../../../backend/seed/demo-credentials";
import { useAuth } from "./auth";

const autofillDemoPassword =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_AUTOFILL === "true";

const demoAccounts = [
  { role: "Khách hàng", email: "customer@crosscare.test" },
  { role: "Quản lý chất lượng", email: "manager@crosscare.test" },
  { role: "Nhân viên CSKH", email: "support@crosscare.test" },
  { role: "Đối tác vận chuyển", email: "logistics@crosscare.test" },
  { role: "Quản trị viên", email: "admin@crosscare.test" },
];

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
          value={
            demoAccounts.find((account) => account.email === email)?.email ?? ""
          }
          disabled={login.isPending}
          onChange={(event) => {
            setEmail(event.target.value);
            setPassword(autofillDemoPassword ? demoPassword : "");
            login.reset();
          }}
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
          type="password"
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
