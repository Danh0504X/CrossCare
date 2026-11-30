import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "@/layouts/PortalChrome";
import { Empty, ErrorState, Loading, RefreshWarning } from "@/components/State";
import { Input, Select } from "@/components/ui/controls";
import { Card, Status, Table } from "@/components/ui/surfaces";
import { isOperator, useAuth } from "@/features/auth/auth";
import {
  dateLabel,
  OperationButton,
  OperationForm,
  useOperationQuery,
} from "./operations";

const submittedAt = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});
const kinds = {
  PURCHASE: "Sau mua",
  SUPPORT: "Sau hỗ trợ",
  QUALITY: "Chất lượng dịch vụ",
};
const categoryLabels = {
  RES: "Hỗ trợ",
  REL: "Độ tin cậy",
  SEC: "An toàn",
  TIM: "Vận chuyển",
  TA: "Thông tin sản phẩm",
  OTHER: "Khác",
};
type Kind = keyof typeof kinds;
type Category = keyof typeof categoryLabels;
type Setting = { kind: Kind; active: boolean };
type Question = { id: string; group: string; text: string };
type Questionnaire = {
  id: string;
  label: string;
  official: boolean;
  note: string;
};
type SurveyData = {
  settings: Setting[];
  questionnaire: Questionnaire;
  questions: Question[];
  orders: { id: string; status: string }[];
  tickets: { id: string; subject: string; orderId: string }[];
  responses: {
    id: string;
    kind: Kind;
    orderId: string | null;
    ticketId: string | null;
    satisfaction: number;
    effort: number | null;
    createdAt: string;
    questionnaireVersion: string | null;
  }[];
};
type Summary = {
  settings: Setting[];
  questionnaire: Questionnaire;
  responses: number;
  satisfactionMean: number | null;
  csat: number | null;
  csatCount: number;
  ces: number | null;
  cesCount: number;
  overall: number | null;
  overallCount: number;
  variables: (Question & { mean: number | null; count: number })[];
  categories: { category: Category | null; count: number }[];
};
type Feedback = {
  id: string;
  orderId: string | null;
  subject: string;
  detail: string;
  needsReview?: boolean;
  category: Category | null;
  reply: string | null;
  taskTitle: string | null;
  outcome: string | null;
  createdAt: string;
};

function QuestionnaireNotice({
  questionnaire,
}: {
  questionnaire: Questionnaire;
}) {
  if (questionnaire.official) return null;
  return (
    <p className="operation-warning" role="note">
      <strong>{questionnaire.label}</strong> ({questionnaire.id}).{" "}
      {questionnaire.note}
    </p>
  );
}

function Score({ name, label }: { name: string; label: string }) {
  return (
    <label>
      {label}
      <Select name={name} required defaultValue="">
        <option value="" disabled>
          Chọn điểm
        </option>
        {[1, 2, 3, 4, 5].map((score) => (
          <option key={score} value={score}>
            {score}
          </option>
        ))}
      </Select>
    </label>
  );
}

function InteractionSurvey({
  kind,
  contexts,
  preferredContext,
}: {
  kind: "PURCHASE" | "SUPPORT";
  contexts: { id: string; label: string }[];
  preferredContext?: string | null;
}) {
  if (!contexts.length)
    return (
      <p>
        Chưa có {kind === "PURCHASE" ? "đơn đã giao" : "hồ sơ đã hoàn tất"} cần
        đánh giá.
      </p>
    );
  return (
    <OperationForm
      label={"Gửi đánh giá " + kinds[kind].toLowerCase()}
      submit={(form) => ({
        path: "/cs/surveys",
        data: {
          kind,
          contextId: form.get("context"),
          satisfaction: Number(form.get("satisfaction")),
          ...(kind === "SUPPORT" ? { effort: Number(form.get("effort")) } : {}),
        },
      })}
    >
      <label>
        {kind === "PURCHASE" ? "Đơn đã giao" : "Hồ sơ đã hoàn tất"}
        <Select
          key={preferredContext}
          name="context"
          required
          defaultValue={
            contexts.find((item) => item.id === preferredContext)?.id ?? ""
          }
        >
          <option value="" disabled>
            Chọn mục đánh giá
          </option>
          {contexts.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </Select>
      </label>
      <Score name="satisfaction" label="Mức độ hài lòng (1 thấp, 5 cao)" />
      {kind === "SUPPORT" && (
        <Score name="effort" label="Mức độ dễ xử lý (1 rất khó, 5 rất dễ)" />
      )}
    </OperationForm>
  );
}

function CustomerSurveys({ data }: { data: SurveyData }) {
  const [searchParams] = useSearchParams();
  const enabled = (kind: Kind) =>
    data.settings.some((setting) => setting.kind === kind && setting.active);
  const answered = (kind: Kind, id: string) =>
    data.responses.some(
      (row) => row.kind === kind && (row.orderId === id || row.ticketId === id),
    );
  const qualityDone = data.responses.some((row) => row.kind === "QUALITY");
  return (
    <>
      <Card className="operation-card">
        <h2>Khảo sát sau tương tác</h2>
        <section className="operation-section">
          <h3>Sau mua</h3>
          {enabled("PURCHASE") ? (
            <InteractionSurvey
              kind="PURCHASE"
              preferredContext={searchParams.get("order")}
              contexts={data.orders
                .filter(
                  (order) =>
                    order.status === "DELIVERED" &&
                    !answered("PURCHASE", order.id),
                )
                .map((order) => ({ id: order.id, label: order.id }))}
            />
          ) : (
            <p>Khảo sát đang đóng.</p>
          )}
        </section>
        <section className="operation-section">
          <h3>Sau hỗ trợ</h3>
          {enabled("SUPPORT") ? (
            <InteractionSurvey
              kind="SUPPORT"
              preferredContext={searchParams.get("ticket")}
              contexts={data.tickets
                .filter((ticket) => !answered("SUPPORT", ticket.id))
                .map((ticket) => ({ id: ticket.id, label: ticket.subject }))}
            />
          ) : (
            <p>Khảo sát đang đóng.</p>
          )}
        </section>
      </Card>
      <Card className="operation-card">
        <h2>Khảo sát chất lượng dịch vụ</h2>
        <QuestionnaireNotice questionnaire={data.questionnaire} />
        {!enabled("QUALITY") ? (
          <p>Khảo sát đang đóng.</p>
        ) : qualityDone ? (
          <p>Bạn đã hoàn thành khảo sát.</p>
        ) : (
          <>
            <p>
              Đánh giá mỗi phát biểu từ 1 (hoàn toàn không đồng ý) đến 5 (hoàn
              toàn đồng ý).
            </p>
            <OperationForm
              label="Gửi khảo sát chất lượng"
              submit={(form) => ({
                path: "/cs/surveys",
                data: {
                  kind: "QUALITY",
                  satisfaction: Number(form.get("satisfaction")),
                  questionnaireVersion: data.questionnaire.id,
                  answers: Object.fromEntries(
                    data.questions.map((question) => [
                      question.id,
                      Number(form.get(question.id)),
                    ]),
                  ),
                },
              })}
            >
              <div className="survey-questions">
                {Object.entries(categoryLabels)
                  .filter(([group]) => group !== "OTHER")
                  .map(([group, label]) => (
                    <fieldset key={group}>
                      <legend>{label}</legend>
                      {data.questions
                        .filter((question) => question.group === group)
                        .map((question) => (
                          <Score
                            key={question.id}
                            name={question.id}
                            label={question.text}
                          />
                        ))}
                    </fieldset>
                  ))}
                <Score
                  name="satisfaction"
                  label="Mức hài lòng tổng thể (1 thấp, 5 cao)"
                />
              </div>
            </OperationForm>
          </>
        )}
      </Card>
      {data.responses.length > 0 && (
        <Card className="operation-card">
          <h2>Lịch sử đánh giá</h2>
          <ul className="operation-list">
            {data.responses.map((row) => {
              const ticket = data.tickets.find(
                (entry) => entry.id === row.ticketId,
              );
              const orderId = row.orderId ?? ticket?.orderId;
              return (
                <li key={row.id}>
                  <div className="operation-heading">
                    <strong>{kinds[row.kind]}</strong>
                    <Status tone="positive">Đã gửi</Status>
                  </div>
                  <p>
                    {orderId && <>Đơn {orderId} · </>}
                    <time dateTime={row.createdAt}>
                      {submittedAt.format(new Date(row.createdAt))}
                    </time>
                  </p>
                  {row.ticketId && (
                    <p>
                      Hồ sơ {row.ticketId}
                      {ticket && " · " + ticket.subject}
                    </p>
                  )}
                  <p>Điểm hài lòng {row.satisfaction}/5</p>
                  {row.effort != null && <p>Mức độ dễ xử lý {row.effort}/5</p>}
                  <small>
                    Phiên bản bảng hỏi{" "}
                    {row.questionnaireVersion ?? "Chưa đủ dữ liệu"}
                  </small>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}

const score = (value: number | null) =>
  value === null ? "Chưa đủ dữ liệu" : value.toFixed(2);
const percent = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 1,
});

function BusinessSummary({ data }: { data: Summary }) {
  const { user } = useAuth();
  const admin = user?.role === "ADMIN";
  return (
    <Card className="operation-card">
      <h2>Kết quả khảo sát</h2>
      <div className="operation-facts">
        <p>
          Phản hồi <strong>{data.responses}</strong>
        </p>
        <p>
          Hài lòng trung bình <strong>{score(data.satisfactionMean)}</strong>
        </p>
        <p>
          Tỷ lệ hài lòng (CSAT){" "}
          <strong>
            {data.csat == null ? "Chưa đủ dữ liệu" : percent.format(data.csat)}
          </strong>{" "}
          · {data.csatCount} phản hồi
        </p>
        <p>
          Điểm dễ thực hiện (CES) <strong>{score(data.ces)}</strong> ·{" "}
          {data.cesCount} phản hồi
        </p>
        <p>
          Hài lòng tổng thể <strong>{score(data.overall)}</strong> ·{" "}
          {data.overallCount} phản hồi
        </p>
      </div>
      <section className="operation-section">
        <h3>Quản lý khảo sát</h3>
        {!admin && <small>Quản trị viên mở hoặc đóng khảo sát.</small>}
        <ul className="operation-list">
          {data.settings.map((item) => (
            <li key={item.kind}>
              <strong>
                {kinds[item.kind]} · {item.active ? "Đang mở" : "Đang đóng"}
              </strong>
              {admin && (
                <OperationButton
                  path={"/cs/settings/" + item.kind}
                  data={{ active: !item.active }}
                >
                  {item.active ? "Đóng khảo sát" : "Mở khảo sát"}
                </OperationButton>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="operation-section">
        <h3>
          Biến quan sát · {data.questionnaire.label} ({data.variables.length}{" "}
          biến)
        </h3>
        <QuestionnaireNotice questionnaire={data.questionnaire} />
        <p>
          Mã biến (ví dụ SEC2) dùng cho bảng hỏi; mã KPI vận hành có dạng
          KPI_SEC03 và được xem tại Báo cáo KPI.
        </p>
        <Table aria-label="Thống kê các biến quan sát">
          <thead>
            <tr>
              <th scope="col">Mã biến</th>
              <th scope="col">Phát biểu</th>
              <th scope="col">Điểm TB</th>
              <th scope="col">Phản hồi</th>
            </tr>
          </thead>
          <tbody>
            {data.variables.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.id}</th>
                <td>{row.text}</td>
                <td>{score(row.mean)}</td>
                <td>{row.count}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
      <section className="operation-section">
        <h3>Góp ý theo nhóm</h3>
        {data.categories.length ? (
          <ul className="operation-list">
            {data.categories.map((row) => (
              <li key={row.category ?? "NEW"}>
                {row.category ? categoryLabels[row.category] : "Chưa phân loại"}{" "}
                · {row.count}
              </li>
            ))}
          </ul>
        ) : (
          <p>Chưa có góp ý.</p>
        )}
      </section>
    </Card>
  );
}

function FeedbackCard({ feedback }: { feedback: Feedback }) {
  const path = "/cs/feedback/" + feedback.id;
  const { user } = useAuth();
  const operator = isOperator(user?.role);
  return (
    <Card className="operation-card">
      <div className="operation-heading">
        <h2>{feedback.subject}</h2>
        <small>
          {feedback.outcome
            ? "Đã hoàn tất"
            : feedback.taskTitle
              ? "Đang cải thiện"
              : feedback.category
                ? "Đã phân loại"
                : feedback.needsReview
                  ? "Cần xem xét"
                  : "Đã tiếp nhận"}
        </small>
      </div>
      <small>
        {dateLabel(feedback.createdAt)}
        {feedback.orderId && " · " + feedback.orderId}
      </small>
      <p>{feedback.detail}</p>
      {feedback.category && (
        <p>
          Nhóm vấn đề <strong>{categoryLabels[feedback.category]}</strong>
        </p>
      )}
      {feedback.reply && (
        <p>
          <strong>Phản hồi</strong> · {feedback.reply}
        </p>
      )}
      {feedback.taskTitle && (
        <p>
          <strong>Nhiệm vụ cải thiện</strong> · {feedback.taskTitle}
        </p>
      )}
      {feedback.outcome && (
        <p>
          <strong>Kết quả</strong> · {feedback.outcome}
        </p>
      )}
      {operator && !feedback.outcome && (
        <OperationForm
          key={feedback.reply ?? ""}
          label="Lưu phân loại và phản hồi"
          submit={(form) => ({
            path: path + "/classify",
            data: { category: form.get("category"), reply: form.get("reply") },
          })}
        >
          <label>
            Nhóm vấn đề
            <Select name="category" defaultValue={feedback.category ?? "OTHER"}>
              {Object.entries(categoryLabels).map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Phản hồi cho khách hàng
            <Input
              name="reply"
              defaultValue={feedback.reply ?? ""}
              maxLength={1000}
              required
            />
          </label>
        </OperationForm>
      )}
      {operator && feedback.category && !feedback.taskTitle && (
        <OperationForm
          label="Tạo nhiệm vụ cải thiện"
          submit={(form) => ({
            path: path + "/task",
            data: { title: form.get("title") },
          })}
        >
          <label>
            Tên nhiệm vụ
            <Input name="title" maxLength={120} required />
          </label>
        </OperationForm>
      )}
      {operator && feedback.taskTitle && !feedback.outcome && (
        <OperationForm
          label="Hoàn tất nhiệm vụ"
          submit={(form) => ({
            path: path + "/complete",
            data: { outcome: form.get("outcome") },
          })}
        >
          <label>
            Kết quả xử lý
            <Input name="outcome" maxLength={1000} required />
          </label>
        </OperationForm>
      )}
    </Card>
  );
}

export function SatisfactionPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const selectedFeedback = params.get("feedback");
  const customer = user?.role === "CUSTOMER";
  const reviewOnly = !customer && params.get("review") === "1";
  const manager = user?.role === "ADMIN" || user?.role === "MANAGER";
  const surveys = useOperationQuery<SurveyData>("/cs/surveys", customer);
  const summary = useOperationQuery<Summary>("/cs/summary", manager);
  const feedback = useOperationQuery<Feedback[]>("/cs/feedback");
  const queries = [
    feedback,
    ...(customer ? [surveys] : manager ? [summary] : []),
  ];
  if (queries.some((query) => query.isPending)) return <Loading />;
  if (queries.some((query) => query.isLoadingError))
    return (
      <ErrorState
        detail="Không thể tải dữ liệu đánh giá."
        retry={() => {
          for (const query of queries) if (query.isError) void query.refetch();
        }}
      />
    );
  const queue =
    feedback.data?.filter((item) => item.needsReview && !item.outcome) ?? [];
  const shownFeedback = selectedFeedback
    ? feedback.data?.filter((item) => item.id === selectedFeedback)
    : reviewOnly
      ? queue
      : feedback.data;
  return (
    <>
      <RefreshWarning queries={queries} />
      <PageHeading
        title="Đánh giá dịch vụ"
        description={
          customer
            ? "Đánh giá trải nghiệm mua hàng và hỗ trợ, hoặc gửi góp ý để CrossCare cải thiện."
            : "Kết quả khảo sát, góp ý cần xem xét và nhiệm vụ cải thiện."
        }
      />
      {customer && surveys.data && <CustomerSurveys data={surveys.data} />}
      {manager && summary.data && <BusinessSummary data={summary.data} />}
      {customer && (
        <Card className="operation-card">
          <h2>Gửi góp ý</h2>
          <OperationForm
            label="Gửi góp ý"
            submit={(form) => ({
              path: "/cs/feedback",
              data: {
                orderId: form.get("order") || undefined,
                subject: form.get("subject"),
                detail: form.get("detail"),
                needsReview: form.has("needsReview"),
              },
            })}
          >
            <label>
              Đơn liên quan
              <Select name="order">
                <option value="">Góp ý chung</option>
                {surveys.data?.orders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.id}
                  </option>
                ))}
              </Select>
            </label>
            <label className="operation-check">
              <input type="checkbox" name="needsReview" /> Tôi muốn nhân viên
              xem xét vấn đề này
            </label>
            <label>
              Tiêu đề góp ý<Input name="subject" maxLength={120} required />
            </label>
            <label>
              Nội dung góp ý
              <textarea
                className="control"
                name="detail"
                rows={3}
                maxLength={2000}
                required
              />
            </label>
          </OperationForm>
        </Card>
      )}
      {!customer && (
        <p>
          {reviewOnly || selectedFeedback ? (
            <Link to="/business/cs">Xem tất cả góp ý</Link>
          ) : (
            <Link to="/business/cs?review=1">Cần xem xét ({queue.length})</Link>
          )}
        </p>
      )}
      {shownFeedback?.length ? (
        shownFeedback.map((item) => (
          <FeedbackCard key={item.id} feedback={item} />
        ))
      ) : (
        <Empty
          title={
            selectedFeedback
              ? "Phản hồi không khả dụng"
              : reviewOnly
                ? "Chưa có phản hồi cần xem xét"
                : "Chưa có góp ý"
          }
          detail="Góp ý thuộc phạm vi tài khoản sẽ xuất hiện ở đây."
        />
      )}
    </>
  );
}
