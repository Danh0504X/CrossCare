import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../components/ui/controls";
import { Desk } from "./Desk";
import {
  challenge,
  questions,
  meta,
  profiles,
  result,
  type Case,
  type Attempt,
  type Option,
  type Profile,
} from "./model";
export function Arena({ q, save }: { q: Case; save: (a: Attempt) => void }) {
  const [params] = useSearchParams(),
    initial = params.get("customer") as Profile;
  const [profile, person] = useState<Profile>(
      profiles.includes(initial) ? initial : "medium",
    ),
    [selected, select] = useState<Option>(),
    [done, finish] = useState(false),
    [cycle, restart] = useState(0);
  const ids =
    params
      .get("series")
      ?.split(",")
      .slice(0, 10)
      .filter((id) => questions.some((q) => q.id === id)) || [];
  const pos = ids.indexOf(q.id);
  const nextId = pos >= 0 ? ids[pos + 1] : undefined;
  const sequence = params.has("challenge")
    ? challenge.findIndex((x) => x.id === q.id)
    : -1;
  function submit() {
    if (selected && !done) {
      save(result(q, selected, profile));
      finish(true);
      requestAnimationFrame(() => document.getElementById("debrief")?.focus());
    }
  }
  return (
    <>
      <Link className="back" to={"/labs/" + q.attribute}>
        ← Phòng {q.attribute}
      </Link>
      <small>
        {q.id} · {q.difficulty_label}
        {pos >= 0 && " · Lượt " + (pos + 1) + "/" + ids.length}
        {sequence >= 0 && " · Thử thách " + (sequence + 1) + "/5"}
      </small>
      <h1>{q.title}</h1>
      <nav aria-label="Di chuyển trong hồ sơ" className="desk-nav">
        {[
          ["case-file", "Hồ sơ"],
          ["workbench", "Bàn thực hành"],
          ["decision", "Quyết định"],
          ...(done ? [["debrief", "Kết quả"]] : []),
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              const target = document.getElementById(id);
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({ block: "start" });
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="arena">
        <div>
          <section className="sheet" id="case-file" tabIndex={-1}>
            <h2>Hồ sơ nghiệp vụ</h2>
            <p className="preserve">{q.scenario}</p>
            <h3>Chính sách áp dụng</h3>
            <p>{q.policy}</p>
            {q.attribute !== "RES" && (
              <blockquote>{q.customer_message}</blockquote>
            )}
          </section>
          <Desk key={cycle} q={q} />
        </div>
        <section className="sheet" id="decision" tabIndex={-1}>
          <small>QUYẾT ĐỊNH</small>
          <h2>Phương án xử lý</h2>
          <label>
            Nhóm khách hàng
            <select
              disabled={done}
              value={profile}
              onChange={(e) => person(e.target.value as Profile)}
            >
              {profiles.map((p) => (
                <option key={p} value={p}>
                  {meta.profiles[p].name}
                </option>
              ))}
            </select>
          </label>
          <p>{q.prompt}</p>
          <details>
            <summary>Gợi ý học tập</summary>
            <p>{q.criterion}</p>
          </details>
          <fieldset disabled={done}>
            <legend className="sr-only">Chọn phương án xử lý</legend>
            {q.options.map((o) => (
              <label className="choice" key={o.id}>
                <input
                  type="radio"
                  name="action"
                  checked={selected === o}
                  onChange={() => select(o)}
                />
                {o.text}
              </label>
            ))}
          </fieldset>
          <Button disabled={!selected || done} onClick={submit}>
            {done ? "Đã ghi nhận" : "Xác nhận quyết định"}
          </Button>
        </section>
      </div>
      {done && selected && (
        <section className="sheet" tabIndex={-1} id="debrief">
          <small>DECISION DEBRIEF</small>
          <h2>Kết quả quyết định</h2>
          <p>
            <b>Phương án {selected.id}</b> · {selected.text}
          </p>
          <div className="metrics">
            <div>
              <small>Điểm nghiệp vụ</small>
              <strong>{selected.professional_score}/100</strong>
              {selected.passed ? "Đạt yêu cầu" : "Cần luyện lại"}
            </div>
            <div>
              <small>Hài lòng giả lập</small>
              <strong>{selected.customer_outcomes[profile].score}/100</strong>
              {selected.customer_outcomes[profile].status}
            </div>
          </div>
          <blockquote>{selected.customer_outcomes[profile].reply}</blockquote>
          <p>{selected.rationale}</p>
          {selected.critical && <b>Vi phạm nghiệp vụ nghiêm trọng</b>}
          <h3>Phân tích tiêu chí</h3>
          <div className="criteria">
            {[
              ...meta.axes.map((a) => [
                a.label,
                selected.criteria[a.id] + "/2",
              ]),
              ...meta.experience_axes.map((a) => [
                a.label,
                selected.experience_criteria[a.id] + "/4",
              ]),
            ].map(([l, v]) => (
              <div key={l}>
                {l} <b>{v}</b>
              </div>
            ))}
          </div>
          <h3>So sánh phản ứng khách hàng</h3>
          {profiles.map((p) => (
            <p key={p}>
              <b>
                {meta.profiles[p].name} · {selected.customer_outcomes[p].score}
              </b>{" "}
              — {selected.customer_outcomes[p].reply}
            </p>
          ))}
          <h3>Đối chiếu các phương án</h3>
          {q.options.map((o) => (
            <details key={o.id}>
              <summary>
                {o.id} · {o.professional_score} điểm{" "}
                {o.best && " · Phù hợp nhất"}
              </summary>
              <p>{o.text}</p>
              <p>{o.rationale}</p>
            </details>
          ))}
          <h3>
            {q.implication_id} · {q.implication}
          </h3>
          <p>{q.criterion}</p>
          <div className="actions">
            <Button
              onClick={() => {
                select(undefined);
                finish(false);
                restart((c) => c + 1);
                window.scrollTo(0, 0);
              }}
            >
              Thực hành lại
            </Button>
            <Link
              to={
                nextId
                  ? "/arena/" +
                    nextId +
                    "?series=" +
                    ids.join(",") +
                    "&customer=" +
                    profile
                  : sequence >= 0 && sequence < 4
                    ? "/arena/" +
                      challenge[sequence + 1].id +
                      "?challenge=1&customer=" +
                      profile
                    : "/report"
              }
            >
              {nextId || (sequence >= 0 && sequence < 4)
                ? "Hồ sơ kế tiếp"
                : "Xem báo cáo"}{" "}
              →
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
