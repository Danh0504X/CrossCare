import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/controls";
import { Icon, LabMark, Mood, Tree } from "./Art";
import {
  guidance,
  labs,
  profileNames,
  profiles,
  termsIn,
  useMissions,
  type CaseFile,
  type Task,
} from "./model";
import { TREE_THRESHOLD, trustLabel, sellerLabel, type Profile } from "./score";
import { playSfx } from "./sfx";
import {
  advanceRun,
  caseStore,
  startRun,
  submitTask,
  updatePlayer,
  useStore,
  type TaskRecord,
} from "./store";

const stageNames = [
  "Nhận diện vấn đề",
  "Phân loại lỗi và trách nhiệm",
  "Xử lý tình huống",
];
const signed = (n: number) => (n > 0 ? "+" : "") + n;

function focusSoon(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "start" });
  });
}

export function CasePlayer() {
  const { group = "" } = useParams();
  const m = useMissions();
  const state = useStore(caseStore);
  const file = m.caseById.get(group);
  if (!file)
    return (
      <>
        <h1>Không tìm thấy hồ sơ</h1>
        <Link to="/labs">Về phòng thực hành</Link>
      </>
    );
  const run = state.run?.caseGroup === file.group ? state.run : null;
  return (
    <>
      <Link className="back" to={"/labs/" + file.attribute}>
        ← Phòng {labs[file.attribute][1]}
      </Link>
      <div className="case-head">
        <LabMark code={file.attribute} />
        <div>
          <small>
            {file.group} · {file.attribute} · {labs[file.attribute][0]}
          </small>
          <h1>{file.title}</h1>
        </div>
        <span className={"chip level-" + file.difficulty}>
          Hồ sơ {file.difficultyLabel.toLowerCase()}
        </span>
      </div>
      <Stepper run={run} />
      {!run ? (
        <Intro file={file} />
      ) : run.done ? (
        <Finish file={file} />
      ) : (
        <Stage
          key={run.step}
          file={file}
          task={file.tasks[run.step]}
          record={run.records[run.step]}
        />
      )}
    </>
  );
}

function Stepper({
  run,
}: {
  run: { step: number; records: TaskRecord[] } | null;
}) {
  return (
    <ol className="stepper" aria-label="Ba giai đoạn của hồ sơ">
      {stageNames.map((label, i) => {
        const rec = run?.records[i];
        const current = run && run.step === i;
        return (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            data-state={
              rec ? (rec.exact ? "good" : "miss") : current ? "now" : "todo"
            }
          >
            <span className="dot">
              {rec ? rec.exact ? <Icon name="check" size={16} /> : "!" : i + 1}
            </span>
            <span>
              <small>Bước {i + 1}</small>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ProfilePicker({ disabled }: { disabled?: boolean }) {
  const { profile } = useStore(caseStore).player;
  return (
    <label className="inline-field">
      Nhóm khách hàng
      <select
        value={profile}
        disabled={disabled}
        onChange={(e) => updatePlayer({ profile: e.target.value as Profile })}
      >
        {profiles.map((p) => (
          <option key={p} value={p}>
            {profileNames[p]}
          </option>
        ))}
      </select>
    </label>
  );
}

function Intro({ file }: { file: CaseFile }) {
  const first = file.tasks[0];
  return (
    <section className="sheet intro-sheet">
      <h2>Trước khi bắt đầu</h2>
      <p className="lede">{first.scenario.split(/(?<=\.)\s/)[0]}</p>
      <ul className="facts">
        <li>
          <b>3 bước bắt buộc</b> theo thứ tự: nhận diện (chọn 3/6), phân loại
          (2/5), xử lý (2/5).
        </li>
        <li>
          Chỉ gửi được khi chọn <b>đủ số phương án</b>. Mỗi phương án sai trừ 10
          điểm xử lý.
        </li>
        <li>
          Mức hài lòng chỉ đổi ở bước xử lý và phụ thuộc nhóm khách. Điểm nhà
          bán chỉ đổi ở bước có hồ sơ nhà bán/đối tác.
        </li>
      </ul>
      <div className="intro-actions">
        <ProfilePicker />
        <Button
          data-sfx="select"
          onClick={() => {
            startRun(file.group);
            playSfx("select");
          }}
        >
          Bắt đầu hồ sơ <Icon name="arrow" size={18} />
        </Button>
      </div>
    </section>
  );
}

function RoleCard({ task }: { task: Task }) {
  const role = useStore(caseStore).player.role;
  const r = guidance.roles[role] || guidance.roles.platform;
  const g = (guidance.roleGuidance[role] || guidance.roleGuidance.platform)[
    task.attribute
  ];
  return (
    <section className="role-card-task">
      <span className="role-glyph">
        <Icon name={role} />
      </span>
      <div>
        <small>GÓC NHÌN VAI TRÒ · {g.scope}</small>
        <h3>{r.title}</h3>
        <p>
          <b>{stageNames[task.stageIndex - 1]}:</b>{" "}
          {g.stages[task.stageIndex - 1]}
        </p>
        <p className="muted">
          <b>Phối hợp với:</b> {g.partners}
        </p>
        <details>
          <summary>Chỉ số theo dõi vận hành gợi ý</summary>
          <p>{g.kpi}</p>
          <p className="muted">
            Gợi ý theo dõi khi triển khai quản trị, không phải biến đo lường của
            nghiên cứu.
          </p>
        </details>
      </div>
    </section>
  );
}

function SellerPanel({ task }: { task: Task }) {
  const s = task.sellerCard;
  if (!s) return null;
  return (
    <section
      className="seller-panel"
      aria-label="Hồ sơ nhà bán hàng hoặc đối tác"
    >
      <div className="seller-top">
        <div>
          <small>
            {s.entityLabel || "HỒ SƠ NHÀ BÁN HÀNG"} · DỮ LIỆU GIẢ LẬP
          </small>
          <b>{s.name}</b>
        </div>
        <span
          className={
            "chip risk-" +
            (/cao/i.test(s.risk)
              ? "high"
              : /trung/i.test(s.risk)
                ? "mid"
                : "low")
          }
        >
          {s.risk}
        </span>
      </div>
      <dl>
        {s.metrics.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="muted">{s.note}</p>
    </section>
  );
}

function Stage({
  file,
  task,
  record,
}: {
  file: CaseFile;
  task: Task;
  record?: TaskRecord;
}) {
  const [picked, pick] = useState<string[]>(record?.selected ?? []);
  const selected = record?.selected ?? picked;
  const terms = termsIn(task);
  const limit = task.selectionLimit;
  const isLast = task.stageIndex === 3;
  useEffect(() => {
    if (!record) window.scrollTo({ top: 0 });
  }, [record]);
  function submit() {
    const rec = submitTask(task, picked);
    if (!rec) return;
    playSfx(rec.exact ? "correct" : "wrong");
    focusSoon("stage-result");
  }
  return (
    <>
      <div className="play">
        <div className="case-col">
          <RoleCard task={task} />
          <section className="sheet" aria-labelledby="scenario-title">
            <small id="scenario-title">TÌNH HUỐNG</small>
            <p className="scenario">{task.scenario}</p>
            {terms.length > 0 && (
              <details className="glossary">
                <summary>
                  Giải thích {terms.length} thuật ngữ trong tình huống
                </summary>
                <dl>
                  {terms.map((t) => (
                    <div key={t.term}>
                      <dt>{t.label}</dt>
                      <dd>{t.desc}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            <SellerPanel task={task} />
            <p className="rule">
              <b>Điều cần chú ý:</b> {task.rule}
            </p>
          </section>
        </div>
        <section className="sheet decide-col" aria-labelledby="question-title">
          <div className="decide-top">
            <small>
              CÂU HỎI {task.stageIndex}/3 · {task.taskLabel.toUpperCase()}
            </small>
            {isLast && <ProfilePicker disabled={!!record} />}
          </div>
          <h2 id="question-title">{task.prompt}</h2>
          <fieldset disabled={!!record}>
            <legend>
              Chọn {limit} trong {task.options.length} phương án
            </legend>
            {task.options.map((o) => {
              const on = selected.includes(o.id);
              const verdict = record
                ? o.correct
                  ? on
                    ? "hit"
                    : "missed"
                  : on
                    ? "wrong"
                    : "none"
                : undefined;
              return (
                <label className="option" key={o.id} data-verdict={verdict}>
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={!on && selected.length >= limit}
                    onChange={() => {
                      pick(
                        on
                          ? picked.filter((x) => x !== o.id)
                          : [...picked, o.id],
                      );
                      if (!on) playSfx("select");
                    }}
                  />
                  <span className="letter">{o.id}</span>
                  <span>{o.text}</span>
                </label>
              );
            })}
          </fieldset>
          {!record && (
            <div className="submit-bar">
              <span aria-live="polite">
                Đã chọn{" "}
                <b>
                  {picked.length}/{limit}
                </b>
                {picked.length < limit &&
                  ` · cần thêm ${limit - picked.length}`}
              </span>
              <Button
                data-sfx="answer"
                disabled={picked.length !== limit}
                onClick={submit}
              >
                Gửi câu trả lời
              </Button>
            </div>
          )}
        </section>
      </div>
      {record && <StageResult file={file} task={task} r={record} />}
    </>
  );
}

const verdictText = {
  hit: "Đã chọn đúng",
  missed: "Đáp án đúng – bạn bỏ sót",
  wrong: "Đã chọn nhầm",
  none: "Phương án không phù hợp",
};

function StageResult({
  file,
  task,
  r,
}: {
  file: CaseFile;
  task: Task;
  r: TaskRecord;
}) {
  const isLast = task.stageIndex === 3;
  const need = task.correctValues.length;
  return (
    <section
      className={
        "sheet result " + (r.exact ? "good" : r.partial ? "part" : "bad")
      }
      id="stage-result"
      tabIndex={-1}
      aria-live="polite"
    >
      <div className="result-head">
        <div>
          <small>KẾT QUẢ · CÂU HỎI {task.stageIndex}/3</small>
          <h2>
            {r.exact
              ? "Bạn xử lý chính xác"
              : r.partial
                ? "Đúng một phần"
                : "Cần xem lại quyết định"}
          </h2>
          <p>
            {r.exact
              ? "Bạn đã chọn đúng toàn bộ phương án theo dữ kiện."
              : `Bạn chọn đúng ${r.hit}/${need} phương án và có ${r.miss} lựa chọn gây nhiễu.`}
          </p>
        </div>
        {isLast && <Mood delta={r.trustDelta} />}
      </div>
      <div className="impact">
        <div>
          <small>Điểm xử lý</small>
          <b>{r.business}/100</b>
          <span>
            {r.hit}/{need} đúng · −{r.miss * 10} do chọn nhầm
          </span>
        </div>
        <div>
          <small>Mức hài lòng khách hàng</small>
          <b>
            {r.trustDelta ? `${r.trustBefore} → ${r.trustAfter}` : "Không đổi"}
          </b>
          <span>
            {r.trustDelta ? signed(r.trustDelta) + " · " : ""}
            {isLast
              ? "Nhóm khách " + profileNames[r.profile].toLowerCase()
              : "Chỉ đổi ở bước xử lý"}
          </span>
        </div>
        <div>
          <small>Quản lý nhà bán hàng</small>
          <b>
            {r.sellerDelta
              ? `${r.sellerBefore} → ${r.sellerAfter}`
              : "Không đổi"}
          </b>
          <span>
            {r.sellerDelta
              ? signed(r.sellerDelta)
              : task.sellerRelated
                ? "Không đổi"
                : "Bước này không đánh giá nhà bán"}
          </span>
        </div>
        <div>
          <small>Điểm kinh nghiệm</small>
          <b>+{r.xp} XP</b>
          <span>
            {r.exact
              ? "Đáp án tối ưu"
              : r.partial
                ? "Theo tỷ lệ điểm"
                : "Điểm tham gia"}
          </span>
        </div>
      </div>
      {r.newBadges.length > 0 && (
        <p className="badge-note">
          <Icon name="trophy" size={18} /> Mở huy hiệu: {r.newBadges.join(", ")}
        </p>
      )}
      <p className="rule">
        <b>Vì sao?</b> {task.caseInsight}
      </p>
      {isLast && (
        <p className="rule">
          <b>Tác động đến khách hàng:</b> {task.customerEffect}
        </p>
      )}
      {task.sellerRelated && (
        <p className="rule">
          <b>Đánh giá nhà bán hàng/đối tác:</b>{" "}
          {r.sellerDelta > 0
            ? "Đánh giá dựa trên chứng cứ và phạm vi nhà bán hàng/đối tác kiểm soát."
            : "Cần xem lại việc quy trách nhiệm hoặc mức biện pháp; không phạt khi chưa đủ căn cứ."}
        </p>
      )}
      <h3>Phản hồi từng phương án</h3>
      <ul className="feedback">
        {task.options.map((o) => {
          const on = r.selected.includes(o.id);
          const v = o.correct ? (on ? "hit" : "missed") : on ? "wrong" : "none";
          return (
            <li key={o.id} data-verdict={v}>
              <b>
                {o.id} · {verdictText[v]}
              </b>
              <span>{o.feedback}</span>
            </li>
          );
        })}
      </ul>
      <div className="actions">
        <Button
          data-sfx={isLast ? "finish" : undefined}
          onClick={() => {
            advanceRun(file.title);
            if (isLast) playSfx("finish");
            window.scrollTo({ top: 0 });
          }}
        >
          {isLast
            ? "Hoàn thành hồ sơ"
            : `Tiếp tục câu hỏi ${task.stageIndex + 1}/3`}
          <Icon name="arrow" size={18} />
        </Button>
      </div>
    </section>
  );
}

function Finish({ file }: { file: CaseFile }) {
  const navigate = useNavigate();
  const m = useMissions();
  const state = useStore(caseStore);
  const run = state.run!;
  const recs = run.records;
  const xp = recs.reduce((n, r) => n + r.xp, 0);
  const correct = recs.filter((r) => r.exact).length;
  const { trust, seller } = state.player;
  const doneIds = new Set(state.history.map((r) => r.id));
  const next = m.cases.find(
    (c) =>
      c.attribute === file.attribute &&
      c.group !== file.group &&
      !c.tasks.every((t) => doneIds.has(t.id)),
  );
  return (
    <section className="sheet finish" id="finish" tabIndex={-1}>
      <small>ĐÃ HOÀN THÀNH HỒ SƠ</small>
      <h2>
        +{xp.toLocaleString("vi-VN")} XP · {correct}/3 câu đạt đáp án tối ưu
      </h2>
      <div className="impact">
        <div>
          <small>Điểm xử lý trung bình</small>
          <b>{Math.round(recs.reduce((n, r) => n + r.business, 0) / 3)}/100</b>
          <span>Trung bình 3 bước</span>
        </div>
        <div>
          <small>Mức hài lòng khách hàng</small>
          <b>
            {run.trustStart} → {trust}
          </b>
          <span>
            {signed(trust - run.trustStart)} · {trustLabel(trust)}
          </span>
        </div>
        <div>
          <small>Quản lý nhà bán hàng</small>
          <b>
            {run.sellerStart} → {seller}
          </b>
          <span>
            {signed(seller - run.sellerStart)} · {sellerLabel(seller)}
          </span>
        </div>
      </div>
      <div className="tree-row">
        <Tree value={trust} />
        <p>
          {trust >= TREE_THRESHOLD
            ? "Cây đang xanh tốt. Hãy duy trì những quyết định giúp khách hàng hài lòng."
            : `Cây đang héo vì mức hài lòng dưới ${TREE_THRESHOLD}. Cần nhiều quyết định phù hợp và nhất quán để cây phục hồi.`}
          <br />
          <span className="muted">
            Kết quả đã lưu trên trình duyệt này và được ghi vào bảng xếp hạng
            của phiên.
          </span>
        </p>
      </div>
      <div className="actions">
        {next && (
          <Button onClick={() => navigate("/case/" + next.group)}>
            Hồ sơ kế tiếp: {next.title} <Icon name="arrow" size={18} />
          </Button>
        )}
        <Button variant="secondary" onClick={() => startRun(file.group)}>
          Làm lại hồ sơ
        </Button>
        <Link to="/profile#bang-xep-hang">Xem bảng xếp hạng phiên →</Link>
        <Link to={"/labs/" + file.attribute}>Về phòng thực hành →</Link>
      </div>
    </section>
  );
}
