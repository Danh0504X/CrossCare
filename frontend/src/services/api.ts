const baseUrl = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://127.0.0.1:3000/api")
).replace(/\/+$/, "");

// Validation errors arrive as a list of English messages; show a short
// Vietnamese summary instead of hiding them behind a generic failure.
function errorMessage(status: number, body: { message?: unknown } | null) {
  if (typeof body?.message === "string") return body.message;
  if (Array.isArray(body?.message) && body.message.length)
    return "Dữ liệu chưa hợp lệ, vui lòng kiểm tra các trường đã nhập.";
  if (status === 401) return "Phiên đăng nhập đã hết hạn.";
  if (status === 403) return "Tài khoản không có quyền thực hiện thao tác này.";
  if (status === 413) return "Tệp vượt quá dung lượng cho phép.";
  if (status >= 500) return "Máy chủ đang gặp sự cố, vui lòng thử lại.";
  return "Yêu cầu không thành công";
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<Response> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", "Bearer " + token);
  const response = await fetch(baseUrl + path, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, errorMessage(response.status, body));
  }
  return response;
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await request(path, options, token);
  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

export async function apiBlob(
  path: string,
  token: string,
  signal: AbortSignal,
) {
  const response = await request(path, { signal }, token);
  return response.blob();
}
