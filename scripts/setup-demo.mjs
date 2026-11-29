// One-step local demo setup: create backend/.env when missing, connect to MongoDB,
// then seed the five demo accounts and the showcase data used by the 18 KPIs.
// Seeds keep existing records. Foundation seed updates the local demo credentials.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const backend = fileURLToPath(new URL("../backend/", import.meta.url));
const envFile = backend + ".env";
const require = createRequire(backend + "package.json");

function readEnv() {
  return Object.fromEntries(
    readFileSync(envFile, "utf8")
      .split(/\r?\n/)
      .filter((line) => /^[A-Z_]+=/.test(line))
      .map((line) => [
        line.slice(0, line.indexOf("=")),
        line.slice(line.indexOf("=") + 1),
      ]),
  );
}

function setValue(text, key, value) {
  const pattern = new RegExp("^" + key + "=.*$", "m");
  return pattern.test(text)
    ? text.replace(pattern, key + "=" + value)
    : text.trimEnd() + "\n" + key + "=" + value + "\n";
}

if (process.env.NODE_ENV === "production") {
  console.error(
    "demo:setup chỉ dùng cho môi trường local/demo (NODE_ENV khác production).",
  );
  process.exit(1);
}

if (!existsSync(envFile)) {
  copyFileSync(backend + ".env.example", envFile);
  const text = setValue(
    readFileSync(envFile, "utf8"),
    "JWT_SECRET",
    randomBytes(32).toString("hex"),
  );
  writeFileSync(envFile, text, { mode: 0o600 });
  console.log("Đã tạo backend/.env (Git bỏ qua tệp này).");
}

const env = readEnv();
if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
  console.error("backend/.env cần JWT_SECRET (≥ 32 ký tự).");
  process.exit(1);
}

// Values already exported in the shell (for example MONGO_URL) take precedence, as with dotenv.
if (!process.env.MONGO_URL && !env.MONGO_URL) {
  const text = setValue(
    readFileSync(envFile, "utf8"),
    "MONGO_URL",
    "mongodb://127.0.0.1:27018/crosscare_demo?replicaSet=crosscareLocal",
  );
  writeFileSync(envFile, text, { mode: 0o600 });
}
const options = {
  cwd: backend,
  stdio: "inherit",
  env: { ...process.env },
};
const tsx = require.resolve("tsx/cli");
console.log("\n[1/2] Seed tài khoản và dữ liệu nền…");
execFileSync(process.execPath, [tsx, "seed/seed.ts"], options);
console.log("\n[2/2] Seed dữ liệu trình diễn cho 18 KPI…");
execFileSync(process.execPath, [tsx, "seed/demo.ts"], options);

console.log(`
Hoàn tất. Cấu hình database được đọc qua MONGO_URL.

Tài khoản demo:
  admin@crosscare.test      Quản trị viên       Business Portal
  manager@crosscare.test    Quản lý             Business Portal
  support@crosscare.test    Nhân viên CSKH      Business Portal
  logistics@crosscare.test  Đối tác vận chuyển  Business Portal
  customer@crosscare.test   Khách hàng          Customer Portal
Màn hình đăng nhập tự điền mật khẩu cho tài khoản demo local khi chọn vai trò.
Chạy: "npm run dev -w backend" và, ở terminal khác, "npm run dev -w frontend".`);
