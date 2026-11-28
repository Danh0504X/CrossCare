const baseUrl = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://127.0.0.1:3000/api")
).replace(/\/+$/, "");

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
    throw new ApiError(
      response.status,
      typeof body?.message === "string"
        ? body.message
        : "Yêu cầu không thành công",
    );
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
