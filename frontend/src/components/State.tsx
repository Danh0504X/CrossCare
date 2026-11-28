import { Button } from "./ui/controls";
import { Card } from "./ui/surfaces";

export function Loading({
  message = "Đang tải dữ liệu…",
}: {
  message?: string;
}) {
  return (
    <Card className="state" role="status">
      {message}
    </Card>
  );
}

export function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <Card className="state">
      <h2>{title}</h2>
      <p>{detail}</p>
    </Card>
  );
}

export function ErrorState({
  detail,
  retry,
}: {
  detail: string;
  retry: () => void;
}) {
  return (
    <Card className="state">
      <h2>Không thể tải dữ liệu</h2>
      <p role="alert">{detail}</p>
      <Button variant="secondary" onClick={retry}>
        Thử lại
      </Button>
    </Card>
  );
}
