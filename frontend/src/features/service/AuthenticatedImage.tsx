import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/auth";
import { apiBlob } from "@/services/api";

export function AuthenticatedImage({
  path,
  alt,
}: {
  path: string;
  alt: string;
}) {
  const { token } = useAuth();
  const [src, setSrc] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    let url: string | undefined;
    void apiBlob(path, token, controller.signal)
      .then((blob) => {
        if (!controller.signal.aborted) {
          url = URL.createObjectURL(blob);
          setSrc(url);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [path, token]);
  if (failed) return <p role="status">Không thể hiển thị hình ảnh.</p>;
  return src ? (
    <img
      className="product-content-image"
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  ) : (
    <p role="status">Đang tải ảnh…</p>
  );
}
