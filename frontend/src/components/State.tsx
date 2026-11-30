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

type RefreshQuery = {
  isRefetchError: boolean;
  isFetching: boolean;
  refetch: () => void | Promise<unknown>;
};

export function RefreshWarning({ queries }: { queries: RefreshQuery[] }) {
  const failed = queries.filter((query) => query.isRefetchError);
  if (!failed.length) return null;
  return (
    <div className="refresh-warning">
      <p role="status">
        Không thể làm mới. Dữ liệu đang hiển thị có thể chưa cập nhật.
      </p>
      <Button
        variant="secondary"
        disabled={failed.some((query) => query.isFetching)}
        onClick={() => {
          for (const query of failed) void query.refetch();
        }}
      >
        Thử lại
      </Button>
    </div>
  );
}
