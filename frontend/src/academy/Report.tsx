import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/controls";
import { LabMark } from "./Art";
import { labs, levels, profileNames, useBank, useMissions } from "./model";
import {
  bankStats,
  caseStats,
  historyRows,
  resolveAttempts,
  toCsv,
} from "./stats";
import { attemptsStore, caseStore, useStore } from "./store";

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
/* Thang xanh tuần tự (bảng tham chiếu dataviz), nhạt → đậm. */
const seq = [
  "#eef4fb",
  "#cce3fd",
  "#9dc8f7",
  "#6aabf1",
  "#338ced",
  "#2370cd",
  "#1757ac",
];
const seqColor = (r: number) =>
  r <= 0 ? seq[0] : seq[Math.min(6, 1 + Math.floor(r * 5.999))];

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Report() {
  const m = useMissions();
  const bank = useBank();
  const cases = useStore(caseStore);
  const raw = useStore(attemptsStore);
  const attempts = useMemo(() => resolveAttempts(bank, raw), [bank, raw]);
  const cs = useMemo(() => caseStats(m, cases.history), [m, cases.history]);
  const bs = useMemo(() => bankStats(bank, attempts), [bank, attempts]);
  const empty = !cs.answers && !bs.attempts;
  return (
    <>
      <small>PERFORMANCE REPORT</small>
      <h1>Kết quả thực hành</h1>
      <p className="lede">
        Số liệu tính từ lịch sử lưu trên trình duyệt này. Mỗi ô ghi rõ mẫu số:
        <b> hồ sơ</b> đếm mỗi hồ sơ một lần, <b>lượt</b> đếm cả các lần làm lại.
      </p>
      <div className="tiles" data-testid="report-tiles">
        <div>
          <small>Hồ sơ ba giai đoạn hoàn thành</small>
          <strong>
            {cs.doneCases}
            <em>/{cs.totalCases}</em>
          </strong>
          <span>{cs.startedCases} hồ sơ đang làm dở</span>
        </div>
        <div>
          <small>Nhiệm vụ đã làm</small>
          <strong>
            {cs.doneTasks}
            <em>/{cs.totalTasks}</em>
          </strong>
          <span>
            {cs.answers} lượt trả lời · {cs.exact} lượt tối ưu (
            {pct(cs.exact, cs.answers)}%)
          </span>
        </div>
        <div>
          <small>Bài chuyên sâu đã làm</small>
          <strong>
            {bs.unique}
            <em>/{bs.total}</em>
          </strong>
          <span>
            {bs.attempts} lượt · {bs.passedLatest}/{bs.unique} đạt ở lần gần
            nhất
          </span>
        </div>
        <div>
          <small>Hài lòng · nhà bán hiện tại</small>
          <strong>
            {cases.player.trust}
            <em> · {cases.player.seller}</em>
          </strong>
          <span>Bắt đầu 55 · 60, cộng dồn qua các hồ sơ</span>
        </div>
      </div>

      {empty ? (
        <section className="sheet empty">
          <h2>Chưa có kết quả</h2>
          <p>
            Hoàn thành một hồ sơ để xem điểm, diễn biến và nội dung cần luyện
            lại.
          </p>
          <Link className="cta" to="/labs">
            Chọn hồ sơ →
          </Link>
        </section>
      ) : (
        <>
          <div className="report-grid">
            <section className="sheet">
              <h2>Hồ sơ hoàn thành theo phòng và độ khó</h2>
              <p className="muted">
                Mỗi ô: số hồ sơ ba giai đoạn hoàn thành / tổng số hồ sơ. Màu đậm
                hơn khi tỷ lệ cao hơn.
              </p>
              <table className="heat">
                <thead>
                  <tr>
                    <th scope="col">Phòng</th>
                    {levels.map(([k, n]) => (
                      <th scope="col" key={k}>
                        {n}
                      </th>
                    ))}
                    <th scope="col">Tổng</th>
                  </tr>
                </thead>
                <tbody>
                  {cs.matrix.map((row) => (
                    <tr key={row.lab}>
                      <th scope="row">
                        <LabMark code={row.lab} /> {row.lab}
                      </th>
                      {row.cells.map((c) => {
                        const r = c.total ? c.done / c.total : 0;
                        return (
                          <td
                            key={c.level}
                            style={{
                              background: seqColor(r),
                              color: r > 0.6 ? "#fff" : undefined,
                            }}
                            title={`${labs[row.lab][1]} · ${c.done}/${c.total} hồ sơ (${pct(c.done, c.total)}%)`}
                          >
                            {c.done}/{c.total}
                          </td>
                        );
                      })}
                      <td className="sum">
                        {cs.perLab[row.lab].done}/{cs.perLab[row.lab].total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section className="sheet">
              <h2>Độ chính xác theo bước</h2>
              <p className="muted">
                Tỷ lệ lượt chọn đúng toàn bộ đáp án tối ưu trên tổng lượt của
                bước (tính cả làm lại).
              </p>
              <div className="bars">
                {cs.stages.map((s) => (
                  <div
                    key={s.stage}
                    title={`${s.exact}/${s.attempts} lượt tối ưu`}
                  >
                    <span>{s.label}</span>
                    <div className="bar-track">
                      <i style={{ width: pct(s.exact, s.attempts) + "%" }} />
                    </div>
                    <b>
                      {s.attempts ? pct(s.exact, s.attempts) + "%" : "—"}
                      <em>
                        {" "}
                        {s.exact}/{s.attempts}
                      </em>
                    </b>
                  </div>
                ))}
              </div>
              <p className="muted">
                Điểm xử lý trung bình:{" "}
                {cs.stages
                  .map((s) => s.label + " " + (s.business ?? "—"))
                  .join(" · ")}
              </p>
            </section>
          </div>
          <Trend points={cs.trend} />
          {bs.attempts > 0 && (
            <section className="sheet">
              <h2>Bài chuyên sâu</h2>
              <div className="tiles compact">
                <div>
                  <small>Nghiệp vụ · lần gần nhất</small>
                  <strong>{bs.latestOp ?? "—"}</strong>
                  <span>Trung bình trên {bs.unique} hồ sơ</span>
                </div>
                <div>
                  <small>Nghiệp vụ · lần tốt nhất</small>
                  <strong>{bs.bestOp ?? "—"}</strong>
                  <span>Trung bình trên {bs.unique} hồ sơ</span>
                </div>
                <div>
                  <small>Hài lòng giả lập · gần nhất</small>
                  <strong>{bs.latestScore ?? "—"}</strong>
                  <span>Theo nhóm khách đã chọn</span>
                </div>
              </div>
              <h3>Tiêu chí cần củng cố</h3>
              <p className="muted">
                Số hồ sơ có tiêu chí dưới mức tối đa (2/2) ở lần làm gần nhất.
              </p>
              {bs.weak.map((w) => (
                <div className="track" key={w.label}>
                  <span>{w.label}</span>
                  <div className="bar-track">
                    <i
                      className="warn"
                      style={{ width: pct(w.count, w.of) + "%" }}
                    />
                  </div>
                  <b>
                    {w.count}/{w.of}
                  </b>
                </div>
              ))}
            </section>
          )}
          <History />
        </>
      )}
    </>
  );
}

function Trend({
  points,
}: {
  points: { n: number; id: string; trust: number; seller: number }[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return null;
  const W = 720,
    H = 240,
    L = 36,
    R = 70,
    T = 14,
    B = 30;
  const x = (i: number) => L + (i / (points.length - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / 100) * (H - T - B);
  const path = (k: "trust" | "seller") =>
    points
      .map(
        (p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p[k]).toFixed(1),
      )
      .join("");
  const last = points[points.length - 1];
  const h = hover == null ? null : points[hover];
  return (
    <section className="sheet viz">
      <h2>Diễn biến hài lòng và nhà bán</h2>
      <p className="muted">
        Giá trị sau mỗi lượt trả lời trong hồ sơ ba giai đoạn. Đường nét đứt là
        ngưỡng 70 của cây hài lòng.
      </p>
      <ul className="legend">
        <li>
          <i style={{ background: "var(--series-1)" }} /> Mức hài lòng khách
          hàng
        </li>
        <li>
          <i style={{ background: "var(--series-2)" }} /> Quản lý nhà bán hàng
        </li>
      </ul>
      <div className="chart-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Biểu đồ đường ${points.length} lượt; hiện tại hài lòng ${last.trust}, nhà bán ${last.seller}`}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - box.left) / box.width) * W;
            const i = Math.round(
              ((px - L) / (W - L - R)) * (points.length - 1),
            );
            setHover(Math.max(0, Math.min(points.length - 1, i)));
          }}
        >
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v} className="grid">
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
              <text x={L - 8} y={y(v) + 4} textAnchor="end">
                {v}
              </text>
            </g>
          ))}
          <line className="ref" x1={L} x2={W - R} y1={y(70)} y2={y(70)} />
          <path d={path("seller")} className="line s2" />
          <path d={path("trust")} className="line s1" />
          <text
            className="end-label"
            x={x(points.length - 1) + 8}
            y={y(last.trust) + 4}
          >
            Hài lòng {last.trust}
          </text>
          <text
            className="end-label"
            x={x(points.length - 1) + 8}
            y={
              y(last.seller) + (Math.abs(last.seller - last.trust) < 8 ? 18 : 4)
            }
          >
            Nhà bán {last.seller}
          </text>
          <text className="axis-label" x={L} y={H - 6}>
            Lượt 1
          </text>
          <text className="axis-label" x={W - R} y={H - 6} textAnchor="end">
            Lượt {points.length}
          </text>
          {h && hover != null && (
            <g>
              <line
                className="crosshair"
                x1={x(hover)}
                x2={x(hover)}
                y1={T}
                y2={H - B}
              />
              <circle className="pt s1" cx={x(hover)} cy={y(h.trust)} r="5" />
              <circle className="pt s2" cx={x(hover)} cy={y(h.seller)} r="5" />
            </g>
          )}
        </svg>
        {h && hover != null && (
          <div
            className="tooltip"
            style={{
              left: `min(calc(${(x(hover) / W) * 100}% + 12px), calc(100% - 190px))`,
            }}
          >
            <b>
              Lượt {h.n} · {h.id}
            </b>
            <span>
              <i style={{ background: "var(--series-1)" }} /> Hài lòng {h.trust}
            </span>
            <span>
              <i style={{ background: "var(--series-2)" }} /> Nhà bán {h.seller}
            </span>
          </div>
        )}
      </div>
      <details>
        <summary>Xem dạng bảng</summary>
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>Lượt</th>
                <th>Nhiệm vụ</th>
                <th>Hài lòng</th>
                <th>Nhà bán</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.n}>
                  <td>{p.n}</td>
                  <td>{p.id}</td>
                  <td>{p.trust}</td>
                  <td>{p.seller}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function History() {
  const m = useMissions();
  const bank = useBank();
  const cases = useStore(caseStore);
  const raw = useStore(attemptsStore);
  const attempts = useMemo(() => resolveAttempts(bank, raw), [bank, raw]);
  const runs = cases.runs.slice().reverse();
  return (
    <section className="sheet">
      <div className="sectionline">
        <h2>Lịch sử</h2>
        <div className="actions">
          <Button
            variant="secondary"
            onClick={() =>
              download(
                "crosscare_ket_qua.csv",
                toCsv(historyRows(m, cases.history, attempts)),
                "text/csv;charset=utf-8",
              )
            }
          >
            Xuất CSV
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            In báo cáo
          </Button>
        </div>
      </div>
      {runs.length > 0 && (
        <>
          <h3>Hồ sơ ba giai đoạn đã hoàn thành ({runs.length} lượt)</h3>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Hồ sơ</th>
                  <th>Đạt tối ưu</th>
                  <th>Điểm xử lý TB</th>
                  <th>XP</th>
                  <th>Hài lòng</th>
                  <th>Nhà bán</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.time}>
                    <td>{new Date(r.time).toLocaleString("vi-VN")}</td>
                    <td>
                      <Link to={"/case/" + r.caseGroup}>{r.caseTitle}</Link>
                      <small>
                        {r.caseGroup} · khách{" "}
                        {profileNames[r.profile].toLowerCase()}
                      </small>
                    </td>
                    <td>{r.correct}/3</td>
                    <td>{r.business}</td>
                    <td>+{r.xp}</td>
                    <td>
                      {r.trustStart} → {r.trustEnd}
                    </td>
                    <td>
                      {r.sellerStart} → {r.sellerEnd}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {attempts.length > 0 && (
        <>
          <h3>Bài chuyên sâu ({attempts.length} lượt)</h3>
          {attempts
            .slice()
            .reverse()
            .map((a) => (
              <details key={a.time + a.q.id}>
                <summary>
                  {a.q.id} · {a.q.title} · {a.op}/100 ·{" "}
                  {a.passed ? "Đạt" : "Cần luyện lại"}
                </summary>
                <p>
                  {new Date(a.time).toLocaleString("vi-VN")} · Khách{" "}
                  {profileNames[a.profile].toLowerCase()} · Hài lòng {a.score}
                  /100
                </p>
                <p>{a.o.text}</p>
                <p>{a.o.rationale}</p>
                <Link to={"/arena/" + a.q.id}>Thực hành lại →</Link>
              </details>
            ))}
        </>
      )}
    </section>
  );
}
