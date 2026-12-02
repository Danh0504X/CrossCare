import { useEffect, useState } from "react";
import {
  HashRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useParams,
  useNavigate,
} from "react-router-dom";
import { Button, Select } from "../components/ui/controls";
import { Icon, Globe, LabMark } from "./Art";
import { Arena } from "./Arena";
import { Missions } from "./Missions";
import {
  questions,
  meta,
  labs,
  codes,
  profiles,
  challenge,
  key,
  readAttempts,
  type Attempt,
} from "./model";
const nav = [
  ["/", "home", "Tổng quan"],
  ["/labs", "labs", "Phòng thực hành"],
  ["/report", "report", "Kết quả thực hành"],
  ["/research", "research", "Cơ sở nghiên cứu"],
];
function Home({ history }: { history: Attempt[] }) {
  const seen = new Set(history.map((x) => x.qid));
  const q = questions.find((q) => !seen.has(q.id)) || questions[0];
  return (
    <>
      <section className="hero">
        <div>
          <small>CBEC VIRTUAL INTERNSHIP SIMULATOR</small>
          <h1>
            Trung tâm thực hành
            <br />
            nghiệp vụ CBEC
          </h1>
          <p>
            Nhập vai chuyên viên thương mại xuyên biên giới, phân tích hồ sơ và
            ra quyết định trong doanh nghiệp giả lập.
          </p>
          <Link className="cta" to="/labs">
            Vào phòng thực hành <Icon name="arrow" />
          </Link>
        </div>
        <Globe />
      </section>
      <div className="dashboard">
        <section>
          <small>CHƯƠNG TRÌNH THỰC TẬP</small>
          <h2>Phòng thực hành nghiệp vụ</h2>
          <div className="list">
            {codes.map((c) => (
              <Link className="labrow" key={c} to={"/labs/" + c}>
                <LabMark code={c} />
                <div>
                  <small>
                    {c} · {labs[c][0]}
                  </small>
                  <h3>{labs[c][1]}</h3>
                  <p>{labs[c][2]}</p>
                </div>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
        </section>
        <aside>
          <div className="sheet">
            <small>HỒ SƠ CÁ NHÂN</small>
            <h2>Tiến độ thực tập</h2>
            <strong className="big">
              {seen.size}
              <em> / {questions.length} hồ sơ</em>
            </strong>
            <progress
              aria-label="Tiến độ tổng thể"
              value={seen.size}
              max={questions.length}
            />
            <p>{history.length} lượt thực hành đã ghi nhận</p>
            <Link to="/report">Chi tiết kết quả →</Link>
          </div>
          <div className="sheet">
            <small>HỒ SƠ ĐỀ XUẤT</small>
            <h3>{q.title}</h3>
            <p>
              {q.id} · {q.difficulty_label}
            </p>
            <Link to={"/arena/" + q.id}>Mở hồ sơ →</Link>
          </div>
          <Link className="challenge" to="/challenge">
            <Icon name="challenge" /> Thử thách tổng hợp →
          </Link>
        </aside>
      </div>
    </>
  );
}
function searchText(value: string) {
  return value
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
}
function Library({ history }: { history: Attempt[] }) {
  const navigate = useNavigate();
  const { code } = useParams(),
    c = codes.find((x) => x === code),
    [level, filter] = useState(""),
    [status, setStatus] = useState(""),
    [query, setQuery] = useState(""),
    [profile, setProfile] = useState("medium"),
    seen = new Set(history.map((x) => x.qid));
  const list = questions.filter(
    (q) =>
      (!c || q.attribute === c) &&
      searchText(q.id + " " + q.title).includes(searchText(query)) &&
      (!level || q.difficulty === level) &&
      (!status || seen.has(q.id) === (status === "done")),
  );
  return (
    <>
      <small>PRACTICE LABS</small>
      <h1>{c ? labs[c][1] : "Thư viện tình huống"}</h1>
      <p>
        {c
          ? labs[c][2]
          : "Chọn phòng nghiệp vụ, mức độ và nhóm khách hàng để bắt đầu thực tập."}
      </p>
      <div className="tabs">
        <NavLink end to="/labs">
          Tất cả
        </NavLink>
        {codes.map((c) => (
          <NavLink key={c} to={"/labs/" + c}>
            {c}
          </NavLink>
        ))}
      </div>
      {c && (
        <details>
          <summary>Mục tiêu và hàm ý quản trị</summary>
          {Object.entries(meta.implications)
            .filter(([k]) => k.startsWith(c))
            .map(([k, i]) => (
              <p key={k}>
                <b>{i.title}</b> · {i.criterion}
              </p>
            ))}
        </details>
      )}
      <div className="filters">
        <label className="search-field">
          Tìm hồ sơ
          <input
            type="search"
            placeholder="Tên tình huống hoặc mã hồ sơ"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Độ khó
          <Select value={level} onChange={(e) => filter(e.target.value)}>
            {[
              ["", "Tất cả"],
              ["E", "Dễ"],
              ["M", "Trung bình"],
              ["H", "Khó"],
            ].map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </Select>
        </label>
        <label>
          Tiến độ
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tất cả</option>
            <option value="done">Đã thực hành</option>
            <option value="new">Chưa thực hành</option>
          </Select>
        </label>
        <label>
          Khách hàng
          <Select value={profile} onChange={(e) => setProfile(e.target.value)}>
            {profiles.map((p) => (
              <option key={p} value={p}>
                {meta.profiles[p].name}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="sectionline">
        <h2>{list.length} hồ sơ</h2>
        {list.length > 0 && (
          <Button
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
            Luyện ngẫu nhiên · {Math.min(10, list.length)} hồ sơ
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
            <span>{seen.has(q.id) ? "Đã thực hành" : "Mở hồ sơ"} →</span>
          </Link>
        ))}
      </div>
      {!list.length && (
        <div className="sheet">
          <p>Chưa có hồ sơ phù hợp với bộ lọc.</p>
          <Button
            onClick={() => {
              setQuery("");
              filter("");
              setStatus("");
            }}
          >
            Xóa bộ lọc
          </Button>
        </div>
      )}
    </>
  );
}
function Report({ history }: { history: Attempt[] }) {
  const avg = (k: "op" | "score") =>
    history.length
      ? Math.round(history.reduce((s, x) => s + x[k], 0) / history.length)
      : "—";
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          "\ufeffID,Profile,Option,Business,Satisfaction,Time\n" +
            history
              .map((x) =>
                [x.qid, x.profile, x.option, x.op, x.score, x.time].join(","),
              )
              .join("\n"),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "crosscare_history.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <small>PERFORMANCE REPORT</small>
      <h1>Kết quả thực hành</h1>
      <div className="metrics">
        {[
          ["Lượt thực hành", history.length],
          ["Nghiệp vụ trung bình", avg("op")],
          ["Hài lòng trung bình", avg("score")],
        ].map(([l, v]) => (
          <div key={l}>
            <small>{l}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <section className="sheet">
        <h2>Tiến độ theo phòng</h2>
        {codes.map((c) => {
          const n = new Set(
            history.filter((x) => x.qid.startsWith(c + "-")).map((x) => x.qid),
          ).size;
          return (
            <div className="track" key={c}>
              <span>{labs[c][1]}</span>
              <progress aria-label={labs[c][1]} value={n} max="30" />
              {n}/30
            </div>
          );
        })}
      </section>
      {history.length > 0 && (
        <section className="sheet">
          <h2>Tiêu chí cần củng cố</h2>
          <p>Số lượt đạt dưới mức tối đa của từng tiêu chí nghiệp vụ.</p>
          {meta.axes.map((axis) => {
            const count = history.filter(
              (a) =>
                (questions
                  .find((q) => q.id === a.qid)
                  ?.options.find((o) => o.id === a.option)?.criteria[axis.id] ??
                  2) < 2,
            ).length;
            return (
              <div className="track" key={axis.id}>
                <span>{axis.label}</span>
                <progress
                  aria-label={axis.label}
                  value={count}
                  max={history.length}
                />
                {count}/{history.length}
              </div>
            );
          })}
        </section>
      )}
      <section className="sheet">
        <h2>Lịch sử quyết định</h2>
        {!history.length ? (
          <p>
            Hoàn thành một hồ sơ để xem điểm, nhận xét và tình huống cần luyện
            lại. <Link to="/labs">Chọn hồ sơ →</Link>
          </p>
        ) : (
          <>
            <Button onClick={download}>Xuất lịch sử CSV</Button>
            {history
              .slice()
              .reverse()
              .map((a, i) => {
                const q = questions.find((q) => q.id === a.qid)!,
                  o = q.options.find((o) => o.id === a.option)!;
                return (
                  <details key={i}>
                    <summary>
                      {q.id} · {q.title} · {a.op}/100{" "}
                      {o.passed ? "· Đạt" : "· Cần luyện lại"}
                    </summary>
                    <p>
                      {new Date(a.time).toLocaleString("vi-VN")} ·{" "}
                      {meta.profiles[a.profile].name} · Hài lòng {a.score}/100
                    </p>
                    <p>{o.text}</p>
                    <p>{o.rationale}</p>
                    <Link to={"/arena/" + q.id}>Thực hành lại →</Link>
                  </details>
                );
              })}
          </>
        )}
      </section>
    </>
  );
}
function Research() {
  return (
    <>
      <small>RESEARCH FOUNDATION</small>
      <h1>Từ nghiên cứu đến thực hành</h1>
      <section className="sheet">
        <h2>Phương pháp chấm điểm</h2>
        <p>{meta.professional_rule}</p>
        <p>{meta.customer_rule}</p>
        <blockquote>{meta.disclaimer}</blockquote>
      </section>
      <div className="research-grid">
        {codes.map((c) => (
          <section className="sheet" key={c}>
            <div className="research-label">
              <LabMark code={c} />
              <small>{c}</small>
            </div>
            <h2>{labs[c][0]}</h2>
            {Object.entries(meta.implications)
              .filter(([id]) => id.startsWith(c))
              .map(([id, x]) => (
                <p key={id}>
                  <b>
                    {id} · {x.title}
                  </b>
                  <br />
                  {x.criterion} <small>Nguồn · dòng {x.source_lines}</small>
                </p>
              ))}
            <Link to={"/labs/" + c}>Mở phòng thực hành →</Link>
          </section>
        ))}
      </div>
    </>
  );
}
function Simulation({ save }: { save: (a: Attempt) => void }) {
  const { id } = useParams(),
    q = questions.find((q) => q.id === id);
  return q ? <Arena key={id} q={q} save={save} /> : <Missing />;
}
function Missing() {
  return (
    <>
      <h1>Không tìm thấy hồ sơ</h1>
      <Link to="/labs">Về thư viện tình huống</Link>
    </>
  );
}
function Shell() {
  const [history, set] = useState(readAttempts),
    [warning, warn] = useState(false),
    { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  const title =
    nav.find(([path]) =>
      path === "/" ? pathname === "/" : pathname.startsWith(path),
    )?.[2] ||
    (pathname === "/challenge" ? "Thử thách tổng hợp" : "Hồ sơ thực hành");
  function save(a: Attempt) {
    const next = [...(warning ? history : readAttempts()), a];
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  return (
    <div className="layout">
      <aside className="rail">
        <Link to="/" className="brand">
          <span>✣</span>
          <div>
            CrossCare<small>ACADEMY</small>
          </div>
        </Link>
        <small>KHÔNG GIAN THỰC TẬP</small>
        <nav aria-label="Điều hướng học viện">
          {nav.map(([url, icon, n]) => (
            <NavLink key={url} end={url === "/"} to={url}>
              <Icon name={icon} />
              {n}
            </NavLink>
          ))}
          <NavLink to="/challenge">
            <Icon name="challenge" />
            Thử thách tổng hợp
          </NavLink>
          <NavLink to="/missions">
            <Icon name="REL" />
            Hồ sơ ba giai đoạn
          </NavLink>
        </nav>
        <div className="railfoot">
          <Icon name="research" />
          <span>
            CrossCare Academy
            <br />
            <small>Mô phỏng học thuật CBEC</small>
          </span>
        </div>
      </aside>
      <div className="body">
        <header>
          Học viện <span>/</span> <b>{title}</b>
        </header>
        <main>
          {warning && (
            <p role="alert">
              Bộ nhớ trình duyệt không khả dụng. Lượt chơi được giữ trong phiên
              này.
            </p>
          )}
          <Routes>
            <Route path="/" element={<Home history={history} />} />
            <Route
              path="/labs/:code?"
              element={<Library history={history} />}
            />
            <Route path="/arena/:id" element={<Simulation save={save} />} />
            <Route path="/missions" element={<Missions />} />
            <Route path="/research" element={<Research />} />
            <Route path="/report" element={<Report history={history} />} />
            <Route
              path="/challenge"
              element={
                <>
                  <small>INTEGRATED CHALLENGE</small>
                  <h1>Thử thách tổng hợp</h1>
                  <p>
                    Xử lý năm hồ sơ trung bình liên tiếp, mỗi hồ sơ thuộc một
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
                    <Link
                      className="cta"
                      to={"/arena/" + challenge[0].id + "?challenge=1"}
                    >
                      Bắt đầu thử thách →
                    </Link>
                  </section>
                </>
              }
            />
            <Route path="*" element={<Missing />} />
          </Routes>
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
