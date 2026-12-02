import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  HashRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Button } from "../components/ui/controls";
import { Globe, Icon, LabMark, Tree } from "./Art";
import {
  codes,
  guidance,
  labs,
  levels,
  loadBank,
  loadMissions,
  profileNames,
  profiles,
  searchText,
  useBank,
  useMissions,
  type Lab,
} from "./model";
import { START_SELLER, START_TRUST, TREE_THRESHOLD, trustLabel } from "./score";
import { toggleSound, useSound } from "./sfx";
import { bankStats, caseStats, resolveAttempts } from "./stats";
import {
  attemptsStore,
  boardStore,
  caseStore,
  startRun,
  updatePlayer,
  useStore,
} from "./store";

// Tải dữ liệu song song ngay khi mở ứng dụng; mỗi tệp là một chunk riêng.
void loadMissions();
void loadBank();

const CasePlayer = lazy(() =>
  import("./CasePlayer").then((m) => ({ default: m.CasePlayer })),
);
const Arena = lazy(() => import("./Arena").then((m) => ({ default: m.Arena })));
const Report = lazy(() =>
  import("./Report").then((m) => ({ default: m.Report })),
);
const Profile = lazy(() =>
  import("./Profile").then((m) => ({ default: m.Profile })),
);

const nav = [
  ["/", "home", "Tổng quan"],
  ["/labs", "labs", "Phòng thực hành"],
  ["/report", "report", "Kết quả"],
  ["/research", "research", "Cơ sở nghiên cứu"],
  ["/profile", "profile", "Hồ sơ của tôi"],
] as const;

function useCaseProgress() {
  const m = useMissions();
  const { history } = useStore(caseStore);
  return useMemo(() => caseStats(m, history), [m, history]);
}

/* ---------------- Tổng quan ---------------- */

function Home() {
  const m = useMissions();
  const bank = useBank();
  const state = useStore(caseStore);
  const raw = useStore(attemptsStore);
  const cs = useCaseProgress();
  const bs = useMemo(
    () => bankStats(bank, resolveAttempts(bank, raw)),
    [bank, raw],
  );
  const active =
    state.run && !state.run.done
      ? m.caseById.get(state.run.caseGroup)
      : undefined;
  const suggestion =
    m.cases.find((c) => cs.progress(c.group).status !== "done") ?? m.cases[0];
  const { player } = state;
  return (
    <>
      <section className="hero">
        <div>
          <small>CBEC VIRTUAL INTERNSHIP SIMULATOR</small>
          <h1>Mỗi quyết định đều tạo ra kết quả</h1>
          <p>
            Nhập vai chuyên viên thương mại điện tử xuyên biên giới: đọc dữ
            kiện, nhận diện vấn đề, phân loại trách nhiệm và chọn cách xử lý
            trong doanh nghiệp giả lập.
          </p>
          <div className="hero-actions">
            {active ? (
              <Link className="cta" to={"/case/" + active.group}>
                Tiếp tục: {active.title} · bước {state.run!.step + 1}/3
                <Icon name="arrow" size={18} />
              </Link>
            ) : (
              <Link className="cta" to={"/case/" + suggestion.group}>
                {cs.answers ? "Hồ sơ đề xuất" : "Bắt đầu ca trực"}:{" "}
                {suggestion.title}
                <Icon name="arrow" size={18} />
              </Link>
            )}
            <span>5 phòng · 50 hồ sơ ba giai đoạn · 150 bài chuyên sâu</span>
          </div>
        </div>
        <Globe />
      </section>

      <div className="tiles">
        <div>
          <small>Hồ sơ ba giai đoạn</small>
          <strong>
            {cs.doneCases}
            <em>/{cs.totalCases}</em>
          </strong>
          <progress
            value={cs.doneCases}
            max={cs.totalCases}
            aria-label="Hồ sơ ba giai đoạn hoàn thành"
          />
          <span>
            {cs.doneTasks}/{cs.totalTasks} nhiệm vụ đã làm
          </span>
        </div>
        <div>
          <small>Bài chuyên sâu</small>
          <strong>
            {bs.unique}
            <em>/{bs.total}</em>
          </strong>
          <progress
            value={bs.unique}
            max={bs.total}
            aria-label="Bài chuyên sâu đã làm"
          />
          <span>{bs.attempts} lượt thực hành</span>
        </div>
        <div>
          <small>Điểm kinh nghiệm</small>
          <strong>{player.xp.toLocaleString("vi-VN")}</strong>
          <span>
            {player.badges.length}/5 huy hiệu · chuỗi đúng {player.streak}
          </span>
        </div>
      </div>

      <div className="home-grid">
        <section
          className={
            "sheet tree-card " +
            (player.trust < TREE_THRESHOLD ? "wilted" : "healthy")
          }
        >
          <Tree value={player.trust} />
          <div>
            <small>CÂY HÀI LÒNG KHÁCH HÀNG</small>
            <strong className="tree-score">
              {player.trust}
              <em>/100</em>
            </strong>
            <div className="bar-track">
              <i style={{ width: player.trust + "%" }} />
            </div>
            <p>
              {trustLabel(player.trust)}. Dưới {TREE_THRESHOLD} cây héo, từ{" "}
              {TREE_THRESHOLD} cây xanh, từ 90 cây ra hoa. Chỉ số bắt đầu ở{" "}
              {START_TRUST} và chỉ đổi ở bước xử lý.
            </p>
            <p className="muted">
              Chỉ số của trò chơi, không phải kết quả khảo sát sự hài lòng.
            </p>
          </div>
        </section>
        <section className="sheet">
          <small>CHỌN GÓC NHÌN THỰC HÀNH</small>
          <h2>Bạn đang đảm nhiệm vai trò nào?</h2>
          <div className="roles" role="radiogroup" aria-label="Vai trò">
            {Object.entries(guidance.roles).map(([k, r]) => (
              <button
                key={k}
                role="radio"
                aria-checked={player.role === k}
                onClick={() => updatePlayer({ role: k })}
              >
                <span className="role-glyph">
                  <Icon name={k} />
                </span>
                <span>
                  <b>{r.title}</b>
                  <small>{r.scope}</small>
                </span>
              </button>
            ))}
          </div>
          <p className="muted">
            {guidance.roles[player.role]?.desc} Vai trò chỉ đổi góc nhìn và
            hướng dẫn, không đổi đáp án hay cách chấm.
          </p>
        </section>
      </div>

      <div className="sectionline">
        <h2>Chọn phòng thực hành</h2>
        <Link to="/challenge" className="chip-link">
          <Icon name="challenge" size={18} /> Thử thách tổng hợp 5 phòng →
        </Link>
      </div>
      <div className="room-grid">
        {codes.map((c) => (
          <RoomCard
            key={c}
            code={c}
            done={cs.perLab[c].done}
            deep={bs.perLab[c].done}
          />
        ))}
      </div>
      <p className="notice">
        Doanh nghiệp, nhà bán hàng, đối tác, đơn hàng và số liệu đều là giả lập
        để học tập. Hài lòng, nhà bán, XP và bảng xếp hạng chỉ lưu trên trình
        duyệt này.
      </p>
    </>
  );
}

function RoomCard({
  code,
  done,
  deep,
}: {
  code: Lab;
  done: number;
  deep: number;
}) {
  return (
    <Link className="room-card" to={"/labs/" + code}>
      <LabMark code={code} />
      <div>
        <small>
          {code} · {labs[code][0]}
        </small>
        <h3>{labs[code][1]}</h3>
        <p>{labs[code][2]}</p>
        <div className="bar-track" aria-hidden="true">
          <i style={{ width: done * 10 + "%" }} />
        </div>
        <span className="room-meta">
          {done}/10 hồ sơ ba giai đoạn · {deep}/30 bài chuyên sâu
        </span>
      </div>
    </Link>
  );
}

/* ---------------- Phòng thực hành ---------------- */

function Library() {
  const { code } = useParams();
  const c = codes.find((x) => x === code);
  const [params, setParams] = useSearchParams();
  const deep = params.get("bo") === "chuyen-sau";
  const setMode = (d: boolean) => {
    const next = new URLSearchParams(params);
    if (d) next.set("bo", "chuyen-sau");
    else next.delete("bo");
    setParams(next, { replace: true });
  };
  const basis = c && guidance.researchBasis[c];
  return (
    <>
      <small>PRACTICE LABS</small>
      <h1>{c ? labs[c][1] : "Phòng thực hành"}</h1>
      <p className="lede">
        {c
          ? labs[c][2]
          : "Chọn phòng nghiệp vụ, rồi chọn hồ sơ ba giai đoạn hoặc bài chuyên sâu."}
      </p>
      <nav className="tabs" aria-label="Phòng">
        <NavLink end to={"/labs" + (deep ? "?bo=chuyen-sau" : "")}>
          Tất cả
        </NavLink>
        {codes.map((x) => (
          <NavLink key={x} to={"/labs/" + x + (deep ? "?bo=chuyen-sau" : "")}>
            {x} · {labs[x][1]}
          </NavLink>
        ))}
      </nav>
      {basis && c && (
        <section className="basis">
          <div>
            <small>CĂN CỨ NGHIÊN CỨU · {labs[c][0].toUpperCase()}</small>
            <b>{basis.stat}</b>
          </div>
          <div>
            <b>Chỉ báo cần chú ý: {basis.focus}</b>
            <p>{basis.note}</p>
            <p className="muted">
              β phản ánh mức liên hệ trong mô hình nghiên cứu, không phải trọng
              số chấm điểm trong mô phỏng.
            </p>
          </div>
        </section>
      )}
      <div className="segmented" role="tablist" aria-label="Bộ bài">
        <button role="tab" aria-selected={!deep} onClick={() => setMode(false)}>
          <Icon name="stages" size={18} /> Hồ sơ ba giai đoạn
          <em>{c ? 10 : 50}</em>
        </button>
        <button role="tab" aria-selected={deep} onClick={() => setMode(true)}>
          <Icon name="labs" size={18} /> Bài chuyên sâu
          <em>{c ? 30 : 150}</em>
        </button>
      </div>
      {deep ? <DeepList lab={c} /> : <CaseList lab={c} />}
    </>
  );
}

function Filters({
  query,
  setQuery,
  level,
  setLevel,
  status,
  setStatus,
  statuses,
}: {
  query: string;
  setQuery: (v: string) => void;
  level: string;
  setLevel: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
  statuses: [string, string][];
}) {
  const { profile } = useStore(caseStore).player;
  return (
    <div className="filters">
      <label className="search-field">
        Tìm hồ sơ
        <input
          type="search"
          placeholder="Tên tình huống hoặc mã hồ sơ (gõ không dấu được)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <label>
        Độ khó
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">Tất cả</option>
          {levels.map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tiến độ
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả</option>
          {statuses.map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nhóm khách hàng
        <select
          value={profile}
          onChange={(e) =>
            updatePlayer({ profile: e.target.value as typeof profile })
          }
        >
          {profiles.map((p) => (
            <option key={p} value={p}>
              {profileNames[p]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

const statusText = {
  new: "Chưa bắt đầu",
  started: "Đang làm",
  done: "Hoàn thành",
};

function CaseList({ lab }: { lab?: Lab }) {
  const m = useMissions();
  const cs = useCaseProgress();
  const state = useStore(caseStore);
  const navigate = useNavigate();
  const [query, setQuery] = useState(""),
    [level, setLevel] = useState(""),
    [status, setStatus] = useState("");
  const doneIds = useMemo(
    () => new Set(state.history.map((r) => r.id)),
    [state.history],
  );
  const list = m.cases.filter(
    (x) =>
      (!lab || x.attribute === lab) &&
      (!level || x.difficulty === level) &&
      (!status || cs.progress(x.group).status === status) &&
      searchText(x.group + " " + x.title).includes(searchText(query)),
  );
  return (
    <>
      <Filters
        {...{ query, setQuery, level, setLevel, status, setStatus }}
        statuses={Object.entries(statusText)}
      />
      <div className="sectionline">
        <h2>{list.length} hồ sơ</h2>
        <span className="muted">Mỗi hồ sơ gồm 3 câu hỏi làm theo thứ tự</span>
      </div>
      <div className="case-grid">
        {list.map((x) => {
          const p = cs.progress(x.group);
          const resume = state.run?.caseGroup === x.group && !state.run.done;
          return (
            <article className="case-card" key={x.group} data-status={p.status}>
              <div className="case-card-top">
                <LabMark code={x.attribute} />
                <span className={"chip level-" + x.difficulty}>
                  {x.difficultyLabel}
                </span>
                <span className={"chip status-" + p.status}>
                  {statusText[p.status]}
                </span>
              </div>
              <small>{x.group}</small>
              <h3>{x.title}</h3>
              <div
                className="stage-dots"
                aria-label={`${p.done}/3 nhiệm vụ đã làm`}
              >
                {["Nhận diện", "Phân loại", "Xử lý"].map((s, i) => (
                  <span key={s} data-done={doneIds.has(x.tasks[i].id)}>
                    {s}
                  </span>
                ))}
              </div>
              <Button
                variant={
                  p.status === "done" && !resume ? "secondary" : "primary"
                }
                onClick={() => {
                  if (
                    !resume &&
                    state.run?.caseGroup === x.group &&
                    state.run.done
                  )
                    startRun(x.group);
                  navigate("/case/" + x.group);
                }}
              >
                {resume
                  ? "Tiếp tục"
                  : p.status === "done"
                    ? "Làm lại"
                    : "Mở hồ sơ"}
              </Button>
            </article>
          );
        })}
      </div>
      {!list.length && (
        <EmptyFilter
          onClear={() => {
            setQuery("");
            setLevel("");
            setStatus("");
          }}
        />
      )}
    </>
  );
}

function EmptyFilter({ onClear }: { onClear: () => void }) {
  return (
    <div className="sheet empty">
      <p>Chưa có hồ sơ phù hợp với bộ lọc.</p>
      <Button variant="secondary" onClick={onClear}>
        Xóa bộ lọc
      </Button>
    </div>
  );
}

function DeepList({ lab }: { lab?: Lab }) {
  const bank = useBank();
  const raw = useStore(attemptsStore);
  const { profile } = useStore(caseStore).player;
  const navigate = useNavigate();
  const seen = useMemo(() => new Set(raw.map((a) => a.qid)), [raw]);
  const [query, setQuery] = useState(""),
    [level, setLevel] = useState(""),
    [status, setStatus] = useState("");
  const list = bank.questions.filter(
    (q) =>
      (!lab || q.attribute === lab) &&
      searchText(q.id + " " + q.title).includes(searchText(query)) &&
      (!level || q.difficulty === level) &&
      (!status || seen.has(q.id) === (status === "done")),
  );
  return (
    <>
      <Filters
        {...{ query, setQuery, level, setLevel, status, setStatus }}
        statuses={[
          ["done", "Đã thực hành"],
          ["new", "Chưa thực hành"],
        ]}
      />
      <div className="sectionline">
        <h2>{list.length} bài chuyên sâu</h2>
        {list.length > 0 && (
          <Button
            variant="secondary"
            onClick={() => {
              const pool = [...list];
              for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
              }
              const ids = pool.slice(0, 10).map((q) => q.id);
              navigate(
                "/arena/" +
                  ids[0] +
                  "?series=" +
                  ids.join(",") +
                  "&customer=" +
                  profile,
              );
            }}
          >
            Luyện ngẫu nhiên · {Math.min(10, list.length)} bài
          </Button>
        )}
      </div>
      <div className="list">
        {list.map((q) => (
          <Link
            className="labrow"
            key={q.id}
            to={"/arena/" + q.id + "?customer=" + profile}
          >
            <LabMark code={q.attribute} />
            <div>
              <small>
                {q.id} · {q.difficulty_label}
              </small>
              <h3>{q.title}</h3>
            </div>
            <span
              className={"chip status-" + (seen.has(q.id) ? "done" : "new")}
            >
              {seen.has(q.id) ? "Đã thực hành" : "Mở bài"}
            </span>
          </Link>
        ))}
      </div>
      {!list.length && (
        <EmptyFilter
          onClear={() => {
            setQuery("");
            setLevel("");
            setStatus("");
          }}
        />
      )}
    </>
  );
}

/* ---------------- Cơ sở nghiên cứu ---------------- */

function Research() {
  const { meta } = useBank();
  return (
    <>
      <small>RESEARCH FOUNDATION</small>
      <h1>Từ nghiên cứu đến thực hành</h1>
      <p className="lede">{meta.disclaimer}</p>
      <div className="research-grid">
        {codes.map((c) => {
          const b = guidance.researchBasis[c];
          return (
            <section className="sheet" key={c}>
              <div className="research-label">
                <LabMark code={c} />
                <div>
                  <small>{c}</small>
                  <h2>{labs[c][0]}</h2>
                </div>
              </div>
              <p className="stat-line">{b.stat}</p>
              <p>
                <b>Chỉ báo cần chú ý:</b> {b.focus}. {b.note}
              </p>
              {Object.entries(meta.implications)
                .filter(([id]) => id.startsWith(c))
                .map(([id, x]) => (
                  <p key={id}>
                    <b>
                      {id} · {x.title}
                    </b>
                    <br />
                    {x.criterion}{" "}
                    <span className="muted">· nguồn dòng {x.source_lines}</span>
                  </p>
                ))}
              <Link to={"/labs/" + c}>Mở phòng thực hành →</Link>
            </section>
          );
        })}
      </div>
      <section className="sheet">
        <h2>Cách chấm hồ sơ ba giai đoạn</h2>
        <p className="muted">
          Giữ nguyên quy tắc của bản demo 9.6. Đây là luật trò chơi, không phải
          trọng số nghiên cứu.
        </p>
        <div className="table-scroll">
          <table className="data">
            <tbody>
              <tr>
                <th scope="row">Điểm xử lý</th>
                <td>
                  Số đáp án đúng đã chọn / số đáp án đúng × 100, trừ 10 cho mỗi
                  phương án sai; giới hạn 0–100. Chỉ gửi khi chọn đủ 3/6, 2/5,
                  2/5. Đạt tối ưu khi chọn đúng toàn bộ.
                </td>
              </tr>
              <tr>
                <th scope="row">Mức hài lòng</th>
                <td>
                  Bắt đầu {START_TRUST}, cộng dồn, chỉ đổi ở bước xử lý. Dễ tính
                  +3/−1/−6, trung bình +2/−3/−9, khó tính +1/−5/−12 (tối ưu/một
                  phần/sai). Sai liên tiếp ở bước xử lý trừ thêm 2. Mỗi lượt
                  thay đổi trong khoảng −14…+3.
                </td>
              </tr>
              <tr>
                <th scope="row">Quản lý nhà bán</th>
                <td>
                  Bắt đầu {START_SELLER}, chỉ đổi ở nhiệm vụ có hồ sơ nhà
                  bán/đối tác: tối ưu +2 (phân loại) hoặc +3 (xử lý), một phần
                  +1, sai theo tác động của phương án đã chọn; trong khoảng
                  −7…+3.
                </td>
              </tr>
              <tr>
                <th scope="row">XP</th>
                <td>
                  Nhận diện 50, phân loại 70, xử lý 110 khi tối ưu; một phần
                  theo tỷ lệ điểm xử lý; sai nhận 10. Chuỗi đúng cộng thêm 10
                  mỗi câu từ câu thứ hai, tối đa +50.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="sheet">
        <h2>Cách chấm bài chuyên sâu</h2>
        <p>{meta.professional_rule}</p>
        <p>{meta.customer_rule}</p>
      </section>
    </>
  );
}

/* ---------------- Thử thách ---------------- */

function Challenge() {
  const { challenge } = useBank();
  return (
    <>
      <small>INTEGRATED CHALLENGE</small>
      <h1>Thử thách tổng hợp</h1>
      <p className="lede">
        Xử lý năm bài chuyên sâu mức trung bình liên tiếp, mỗi bài thuộc một
        phòng nghiệp vụ.
      </p>
      <section className="sheet challenge-sheet">
        <ol>
          {challenge.map((q) => (
            <li key={q.id}>
              <LabMark code={q.attribute} />
              <div>
                <small>
                  {q.id} · {labs[q.attribute][1]}
                </small>
                <b>{q.title}</b>
              </div>
            </li>
          ))}
        </ol>
        <Link className="cta" to={"/arena/" + challenge[0].id + "?challenge=1"}>
          Bắt đầu thử thách <Icon name="arrow" size={18} />
        </Link>
      </section>
    </>
  );
}

/* ---------------- Khung ---------------- */

function StatusBar() {
  const { player } = useStore(caseStore);
  const board = useStore(boardStore);
  const sound = useSound();
  return (
    <div className="statusbar">
      <label className="role-chip">
        <span className="sr-only">Vai trò</span>
        <Icon name={player.role} size={18} />
        <select
          value={player.role}
          onChange={(e) => updatePlayer({ role: e.target.value })}
        >
          {Object.entries(guidance.roles).map(([k, r]) => (
            <option key={k} value={k}>
              {r.title}
            </option>
          ))}
        </select>
      </label>
      <Meter label="Hài lòng" value={player.trust} kind="s1" />
      <Meter label="Nhà bán" value={player.seller} kind="s2" />
      <Link
        className="xp"
        to="/profile"
        title={board.length + " hồ sơ trong bảng xếp hạng phiên"}
      >
        ✦ {player.xp.toLocaleString("vi-VN")} XP
      </Link>
      <button
        className="sound"
        aria-pressed={sound}
        onClick={toggleSound}
        title={sound ? "Tắt hiệu ứng âm thanh" : "Bật hiệu ứng âm thanh"}
      >
        <span aria-hidden="true">♫</span>
        <span className="sr-only">Hiệu ứng âm thanh</span>
      </button>
    </div>
  );
}

function Meter({
  label,
  value,
  kind,
}: {
  label: string;
  value: number;
  kind: string;
}) {
  return (
    <div className={"meter " + kind} title={`${label} giả lập: ${value}/100`}>
      <span>
        {label} <b>{value}</b>
      </span>
      <div className="bar-track" aria-hidden="true">
        <i style={{ width: value + "%" }} />
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="skeleton" role="status" aria-label="Đang tải dữ liệu">
      <i />
      <i />
      <i />
    </div>
  );
}

function Shell() {
  const [menuOpen, setMenuOpen] = useState(false),
    { pathname } = useLocation();
  useStore(caseStore);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    setMenuOpen(false);
  }, [pathname]);
  const title =
    nav.find(([path]) =>
      path === "/" ? pathname === "/" : pathname.startsWith(path),
    )?.[2] ||
    (pathname.startsWith("/challenge")
      ? "Thử thách tổng hợp"
      : pathname.startsWith("/case")
        ? "Hồ sơ ba giai đoạn"
        : pathname.startsWith("/arena")
          ? "Bài chuyên sâu"
          : "Học viện");
  const storageOk = caseStore.ok() && attemptsStore.ok();
  return (
    <div className="layout">
      <button
        className="skip-main"
        onClick={() => document.getElementById("academy-main")?.focus()}
      >
        Đến nội dung chính
      </button>
      <aside className="rail" data-expanded={menuOpen}>
        <Link to="/" className="brand">
          <span>✣</span>
          <div>
            CrossCare<small>ACADEMY</small>
          </div>
        </Link>
        <button
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="academy-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Đóng menu" : "Menu"}
        </button>
        <nav id="academy-navigation" aria-label="Điều hướng học viện">
          {nav.map(([url, icon, n]) => (
            <NavLink key={url} end={url === "/"} to={url}>
              <Icon name={icon} />
              {n}
            </NavLink>
          ))}
        </nav>
        <div className="railfoot">
          <Icon name="research" />
          <span>
            Mô phỏng học thuật CBEC
            <br />
            <small>Dữ liệu giả lập · lưu trên trình duyệt</small>
          </span>
        </div>
      </aside>
      <div className="body">
        <header>
          <span className="crumb">
            Học viện <span>/</span> <b>{title}</b>
          </span>
          <StatusBar />
        </header>
        <main id="academy-main" tabIndex={-1}>
          {!storageOk && (
            <p role="alert" className="warn-note">
              Bộ nhớ trình duyệt không khả dụng. Tiến độ chỉ giữ trong lần mở
              trang này.
            </p>
          )}
          <Suspense fallback={<Loading />}>
            <div className="page" key={pathname}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/labs/:code?" element={<Library />} />
                <Route path="/case/:group" element={<CasePlayer />} />
                <Route path="/arena/:id" element={<Arena />} />
                <Route
                  path="/missions"
                  element={<Navigate to="/labs" replace />}
                />
                <Route path="/research" element={<Research />} />
                <Route path="/report" element={<Report />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/challenge" element={<Challenge />} />
                <Route
                  path="*"
                  element={
                    <>
                      <h1>Không tìm thấy trang</h1>
                      <Link to="/">Về tổng quan</Link>
                    </>
                  }
                />
              </Routes>
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export function Academy() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
