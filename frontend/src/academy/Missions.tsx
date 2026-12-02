import { useState } from "react";
import { Button } from "../components/ui/controls";
import { codes, labs, type Lab } from "./model";
import raw from "./data/missions.json?raw";

interface Task {
  id: string;
  caseGroup: string;
  caseTitle: string;
  stageIndex: number;
  attribute: Lab;
  difficulty_label: string;
  scenario: string;
  rule: string;
  prompt: string;
  type: string;
  selectionLimit: number;
  taskLabel: string;
  correctValues: string[];
  caseInsight: string;
  implication: string;
  sellerRelated: boolean;
  options: {
    id: string;
    text: string;
    correct: boolean;
    feedback: string;
    trustImpact: number;
    sellerImpact: number;
  }[];
}
const { questions } = JSON.parse(raw) as { questions: Task[] };
const groups = questions.filter((q) => q.stageIndex === 1);
const clamp = (v: number, max = 100, min = 0) =>
  Math.min(max, Math.max(min, v));
const roles = [
  "Nền tảng",
  "Người bán quốc tế",
  "Chăm sóc khách hàng",
  "Đối tác logistics",
  "Quản trị nội dung",
];
const buyer = {
  easy: [3, -1, -6],
  medium: [2, -3, -9],
  hard: [1, -5, -12],
} as const;

export function Missions() {
  const [lab, filter] = useState(""),
    [group, start] = useState(""),
    [step, advance] = useState(0);
  const [selected, select] = useState<string[]>([]),
    [scores, score] = useState<number[]>([]);
  const [role, chooseRole] = useState(roles[0]),
    [profile, chooseProfile] = useState<keyof typeof buyer>("medium");
  const [trust, setTrust] = useState(70),
    [seller, setSeller] = useState(70);
  const q = questions.find(
    (q) => q.caseGroup === group && q.stageIndex === step + 1,
  );
  const submitted = scores.length > step;
  function begin(id: string) {
    start(id);
    advance(0);
    select([]);
    score([]);
    setTrust(70);
    setSeller(70);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function submit(task: Task) {
    if (submitted || !selected.length) return;
    const chosen = task.options.filter((o) => selected.includes(o.id));
    const hit = chosen.filter((o) => o.correct).length,
      miss = chosen.length - hit;
    const value = clamp(
      Math.round((hit / task.correctValues.length) * 100 - miss * 10),
    );
    const exact = hit === task.correctValues.length && miss === 0,
      partial = !exact && value >= 35;
    const [good, part, bad] = buyer[profile];
    if (task.stageIndex === 3)
      setTrust((v) =>
        clamp(
          v +
            (exact || chosen.some((o) => !o.correct && o.trustImpact > 0)
              ? good
              : partial
                ? part
                : bad),
        ),
      );
    if (task.sellerRelated)
      setSeller((v) =>
        clamp(
          v +
            clamp(
              exact
                ? task.stageIndex === 2
                  ? 2
                  : 3
                : partial
                  ? 1
                  : chosen.reduce((n, o) => n + o.sellerImpact, 0),
              3,
              -7,
            ),
        ),
      );
    score([...scores, value]);
    requestAnimationFrame(() =>
      document.getElementById("mission-feedback")?.focus(),
    );
  }
  if (!group)
    return (
      <>
        <h1>Hồ sơ ba giai đoạn</h1>
        <p>
          Nhận diện dấu hiệu, phân loại trách nhiệm rồi chọn cách xử lý trong 50
          hồ sơ nghiệp vụ.
        </p>
        <div className="filters">
          <label>
            Phòng
            <select value={lab} onChange={(e) => filter(e.target.value)}>
              <option value="">Tất cả</option>
              {codes.map((c) => (
                <option key={c} value={c}>
                  {labs[c][1]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Vai trò
            <select value={role} onChange={(e) => chooseRole(e.target.value)}>
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Nhóm khách
            <select
              value={profile}
              onChange={(e) =>
                chooseProfile(e.target.value as keyof typeof buyer)
              }
            >
              <option value="easy">Dễ tính</option>
              <option value="medium">Trung bình</option>
              <option value="hard">Khó tính</option>
            </select>
          </label>
        </div>
        <div className="list">
          {groups
            .filter((q) => !lab || q.attribute === lab)
            .map((q) => (
              <button
                className="labrow mission-row"
                key={q.id}
                onClick={() => begin(q.caseGroup)}
              >
                <div>
                  <small>
                    {q.caseGroup} · {q.difficulty_label}
                  </small>
                  <h3>{q.caseTitle}</h3>
                </div>
                <span>Mở hồ sơ →</span>
              </button>
            ))}
        </div>
      </>
    );
  return (
    <>
      <button className="back" onClick={() => begin("")}>
        ← Danh sách hồ sơ
      </button>
      <h1>
        {q?.caseTitle || groups.find((x) => x.caseGroup === group)?.caseTitle}
      </h1>
      <ol className="mission-steps">
        {["Nhận diện", "Phân loại", "Xử lý"].map((label, i) => (
          <li key={label} aria-current={step === i ? "step" : undefined}>
            {label}
            {scores.length > i && " ✓"}
          </li>
        ))}
      </ol>
      {!q ? (
        <section className="sheet">
          <h2>Đã hoàn thành hồ sơ</h2>
          <div className="metrics">
            {[
              [
                "Điểm xử lý trung bình",
                Math.round(scores.reduce((a, b) => a + b, 0) / 3),
              ],
              ["Hài lòng giả lập", trust],
              ["Quản lý nhà bán hàng", seller],
            ].map(([l, v]) => (
              <div key={l}>
                <small>{l}</small>
                <strong>{v}/100</strong>
              </div>
            ))}
          </div>
          <Button onClick={() => begin(group)}>Thực hành lại</Button>
        </section>
      ) : (
        <>
          <div className="arena">
            <section className="sheet">
              <small>Vai trò · {role}</small>
              <h2>Hồ sơ nghiệp vụ</h2>
              <p className="preserve">{q.scenario}</p>
              <h3>Nguyên tắc xử lý</h3>
              <p>{q.rule}</p>
            </section>
            <section className="sheet">
              <h2>{q.taskLabel}</h2>
              <p>{q.prompt}</p>
              <fieldset disabled={submitted}>
                <legend>
                  {q.type === "multi"
                    ? "Chọn tối đa " +
                      q.selectionLimit +
                      " · Đã chọn " +
                      selected.length
                    : "Chọn một phương án"}
                </legend>
                {q.options.map((o) => (
                  <label className="choice" key={o.id}>
                    <input
                      type={q.type === "multi" ? "checkbox" : "radio"}
                      name="mission-choice"
                      checked={selected.includes(o.id)}
                      disabled={
                        q.type === "multi" &&
                        selected.length >= q.selectionLimit &&
                        !selected.includes(o.id)
                      }
                      onChange={() =>
                        select(
                          q.type !== "multi"
                            ? [o.id]
                            : selected.includes(o.id)
                              ? selected.filter((id) => id !== o.id)
                              : [...selected, o.id],
                        )
                      }
                    />
                    {o.text}
                  </label>
                ))}
              </fieldset>
              <Button
                disabled={submitted || !selected.length}
                onClick={() => submit(q)}
              >
                {submitted ? "Đã ghi nhận" : "Xác nhận lựa chọn"}
              </Button>
            </section>
          </div>
          {submitted && (
            <section className="sheet" id="mission-feedback" tabIndex={-1}>
              <h2>
                Kết quả bước {step + 1} · {scores[step]}/100
              </h2>
              <p>{q.caseInsight}</p>
              <p>{q.implication}</p>
              <p>
                Hài lòng giả lập <b>{trust}/100</b> · Quản lý nhà bán hàng{" "}
                <b>{seller}/100</b>
              </p>
              {q.options.map((o) => (
                <details key={o.id}>
                  <summary>
                    {o.id} · {o.correct ? "Có căn cứ" : "Chưa phù hợp"}
                    {selected.includes(o.id) && " · Đã chọn"}
                  </summary>
                  <p>{o.feedback}</p>
                </details>
              ))}
              <Button
                onClick={() => {
                  advance(step + 1);
                  select([]);
                  window.scrollTo({ top: 0, behavior: "instant" });
                }}
              >
                {step === 2 ? "Hoàn thành hồ sơ" : "Tiếp tục"}
              </Button>
            </section>
          )}
        </>
      )}
    </>
  );
}
