import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Button } from "../components/ui/controls";
import { Icon, LabMark } from "./Art";
import { Desk } from "./Desk";
import { labs, profiles, useBank, type Option, type Profile } from "./model";
import { playSfx } from "./sfx";
import { addAttempt, caseStore, useStore } from "./store";

export function Arena() {
  const { id = "" } = useParams();
  const bank = useBank();
  const q = bank.byId.get(id);
  return q ? (
    <Decision key={id} id={id} />
  ) : (
    <>
      <h1>Không tìm thấy hồ sơ</h1>
      <Link to="/labs?bo=chuyen-sau">Về bài chuyên sâu</Link>
    </>
  );
}

function Decision({ id }: { id: string }) {
  const { byId, meta, challenge, questions } = useBank();
  const q = byId.get(id)!;
  const [params] = useSearchParams();
  const fallback = useStore(caseStore).player.profile;
  const initial = params.get("customer") as Profile;
  const [profile, person] = useState<Profile>(
      profiles.includes(initial) ? initial : fallback,
    ),
    [selected, select] = useState<Option>(),
    [done, finish] = useState(false),
    [cycle, restart] = useState(0);
  const ids =
    params
      .get("series")
      ?.split(",")
      .slice(0, 10)
      .filter((x) => questions.some((q) => q.id === x)) || [];
  const pos = ids.indexOf(q.id);
  const nextId = pos >= 0 ? ids[pos + 1] : undefined;
  const sequence = params.has("challenge")
    ? challenge.findIndex((x) => x.id === q.id)
    : -1;
  function submit() {
    if (!selected || done) return;
    addAttempt({
      qid: q.id,
      option: selected.id,
      profile,
      time: new Date().toISOString(),
    });
    finish(true);
    playSfx(selected.passed ? "correct" : "wrong");
    requestAnimationFrame(() => {
      const el = document.getElementById("debrief");
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "start" });
    });
  }
  const outcome = selected?.customer_outcomes[profile];
  const nextLink = nextId
    ? "/arena/" + nextId + "?series=" + ids.join(",") + "&customer=" + profile
    : sequence >= 0 && sequence < 4
      ? "/arena/" +
        challenge[sequence + 1].id +
        "?challenge=1&customer=" +
        profile
      : "/report";
  return (
    <>
      <Link className="back" to={"/labs/" + q.attribute + "?bo=chuyen-sau"}>
        ← Bài chuyên sâu · {labs[q.attribute][1]}
      </Link>
      <div className="case-head">
        <LabMark code={q.attribute} />
        <div>
          <small>
            {q.id} · BÀI CHUYÊN SÂU
            {pos >= 0 && " · Lượt " + (pos + 1) + "/" + ids.length}
            {sequence >= 0 && " · Thử thách " + (sequence + 1) + "/5"}
          </small>
          <h1>{q.title}</h1>
        </div>
        <span className={"chip level-" + q.difficulty}>
          {q.difficulty_label}
        </span>
      </div>
      <nav aria-label="Di chuyển trong hồ sơ" className="desk-nav">
        {[
          ["case-file", "Hồ sơ"],
          ["workbench", "Bàn thực hành"],
          ["decision", "Quyết định"],
          ...(done ? [["debrief", "Kết quả"]] : []),
        ].map(([target, label]) => (
          <button
            key={target}
            onClick={() => {
              const el = document.getElementById(target);
              el?.focus({ preventScroll: true });
              el?.scrollIntoView({ block: "start" });
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="play">
        <div className="case-col">
          <section className="sheet" id="case-file" tabIndex={-1}>
            <small>HỒ SƠ NGHIỆP VỤ</small>
            <p className="scenario preserve">{q.scenario}</p>
            <p className="rule">
              <b>Chính sách áp dụng:</b> {q.policy}
            </p>
            {q.attribute !== "RES" && (
              <blockquote>{q.customer_message}</blockquote>
            )}
          </section>
          <Desk key={cycle} q={q} />
        </div>
        <section className="sheet decide-col" id="decision" tabIndex={-1}>
          <div className="decide-top">
            <small>QUYẾT ĐỊNH</small>
            <label className="inline-field">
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
          </div>
          <h2>{q.prompt}</h2>
          <details>
            <summary>Gợi ý học tập</summary>
            <p>{q.criterion}</p>
          </details>
          <fieldset disabled={done}>
            <legend>Chọn một phương án xử lý</legend>
            {q.options.map((o) => (
              <label
                className="option"
                key={o.id}
                data-verdict={
                  done
                    ? o.best
                      ? "hit"
                      : selected === o
                        ? "wrong"
                        : "none"
                    : undefined
                }
              >
                <input
                  type="radio"
                  name="action"
                  checked={selected === o}
                  onChange={() => {
                    select(o);
                    playSfx("select");
                  }}
                />
                <span className="letter">{o.id}</span>
                <span>{o.text}</span>
              </label>
            ))}
          </fieldset>
          {!done && (
            <div className="submit-bar">
              <span>
                {selected
                  ? "Đã chọn phương án " + selected.id
                  : "Chưa chọn phương án"}
              </span>
              <Button data-sfx="answer" disabled={!selected} onClick={submit}>
                Xác nhận quyết định
              </Button>
            </div>
          )}
        </section>
      </div>
      {done && selected && outcome && (
        <section
          className={"sheet result " + (selected.passed ? "good" : "bad")}
          tabIndex={-1}
          id="debrief"
        >
          <small>DECISION DEBRIEF</small>
          <h2>Kết quả quyết định</h2>
          <p>
            <b>Phương án {selected.id}</b> · {selected.text}
          </p>
          <div className="impact">
            <div>
              <small>Điểm nghiệp vụ</small>
              <b>{selected.professional_score}/100</b>
              <span>{selected.passed ? "Đạt yêu cầu" : "Cần luyện lại"}</span>
            </div>
            <div>
              <small>Hài lòng giả lập</small>
              <b>{outcome.score}/100</b>
              <span>{outcome.status}</span>
            </div>
          </div>
          <blockquote>{outcome.reply}</blockquote>
          <p>{selected.rationale}</p>
          {selected.critical && (
            <p className="warn-note">
              Vi phạm nghiệp vụ nghiêm trọng: điểm tối đa 40.
            </p>
          )}
          <h3>Phân tích tiêu chí</h3>
          <div className="criteria">
            {[
              ...meta.axes.map(
                (a) => [a.label, selected.criteria[a.id], 2] as const,
              ),
              ...meta.experience_axes.map(
                (a) =>
                  [a.label, selected.experience_criteria[a.id], 4] as const,
              ),
            ].map(([l, v, max]) => (
              <div key={l}>
                <span>{l}</span>
                <meter min={0} max={max} value={v} aria-label={l} />
                <b>
                  {v}/{max}
                </b>
              </div>
            ))}
          </div>
          <h3>So sánh phản ứng khách hàng</h3>
          <ul className="feedback">
            {profiles.map((p) => (
              <li key={p} data-verdict={p === profile ? "hit" : "none"}>
                <b>
                  {meta.profiles[p].name} ·{" "}
                  {selected.customer_outcomes[p].score}/100
                </b>
                <span>{selected.customer_outcomes[p].reply}</span>
              </li>
            ))}
          </ul>
          <h3>Đối chiếu các phương án</h3>
          {q.options.map((o) => (
            <details key={o.id}>
              <summary>
                {o.id} · {o.professional_score} điểm
                {o.best && " · Phù hợp nhất"}
                {o === selected && " · Bạn chọn"}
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
              variant="secondary"
              onClick={() => {
                select(undefined);
                finish(false);
                restart((c) => c + 1);
                window.scrollTo({ top: 0 });
              }}
            >
              Thực hành lại
            </Button>
            <Link className="cta" to={nextLink}>
              {nextId || (sequence >= 0 && sequence < 4)
                ? "Hồ sơ kế tiếp"
                : "Xem kết quả"}
              <Icon name="arrow" size={18} />
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
