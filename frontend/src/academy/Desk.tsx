import { useState } from "react";
import { routesIn, type Case } from "./model";

function Product({ n, variant }: { n: number; variant: string }) {
  const ink = "#284851",
    metal = variant.includes("vàng") ? "#d4a344" : "#c5d0d2";
  const shape = [
    <g>
      <path
        d="M46 48q2-39 34-39t34 39"
        fill="none"
        stroke="#805736"
        strokeWidth="6"
      />
      <path d="M37 45h86l8 58H29z" fill="#986444" />
      <path d="m37 45 43 29 43-29" fill="#ad7957" />
      <rect x="73" y="66" width="15" height="9" fill={metal} />
    </g>,
    <path
      d={
        variant.includes("tiêu chuẩn")
          ? "M21 81q13-6 19-39l23 8 15 17 42 10q18 7 10 17H24z"
          : "M14 82q13-6 22-41l27 8 20 18 45 9q19 9 10 19H15z"
      }
      fill="#829598"
    />,
    <g>
      <rect x="59" y="30" width="42" height="72" rx="10" fill="#448877" />
      <rect x="64" y="20" width="32" height="12" fill={ink} />
      {variant.includes("dây") && (
        <ellipse
          cx="110"
          cy="53"
          rx="11"
          ry="24"
          fill="none"
          stroke={ink}
          strokeWidth="3"
        />
      )}
    </g>,
    <g stroke={ink} strokeWidth="6" fill="none">
      <path d="M42 42v24q0 45 38 23t40-45" />
      <rect
        x="34"
        y="23"
        width={variant.includes("A–C") ? 22 : 14}
        height="19"
      />
      <rect x="113" y="22" width="14" height="19" />
    </g>,
    <g stroke={ink} strokeWidth="4">
      <path d="M44 98h50M68 96l22-56-31-8" fill="none" />
      <path d="m38 52 10-25 20 2 8 24z" fill="#dda855" />
      <path
        d={
          variant.includes("khác")
            ? "M114 80v12m7-12v12m7-12v12"
            : "M114 80v12m10-12v12"
        }
      />
    </g>,
    <g fill="#7aa3a0">
      {Array.from({ length: variant.includes("3 món") ? 3 : 4 }, (_, i) => (
        <rect
          key={i}
          x={24 + i * 15}
          y={23 + i * 14}
          width="65"
          height="24"
          rx="5"
          stroke={ink}
        />
      ))}
    </g>,
    <g>
      <path d="M52 24h56l-9 48H61z" fill="#acc9c7" />
      <path d="M59 72h42l7 29H52z" fill={ink} />
      <text x="69" y="93" fill="white">
        {variant.includes("V1") ? "V1" : "V2"}
      </text>
    </g>,
    <path
      d={
        variant.includes("ngắn")
          ? "m62 23-21 10-19 36 17 7 12-20v29h57V56l13 20 16-7-18-36-21-10-17 10z"
          : "m62 23-21 10-19 36 17 7 12-20v47h57V56l13 20 16-7-18-36-21-10-17 10z"
      }
      fill="#49857d"
    />,
    <g>
      <rect x="55" y="13" width="52" height="91" rx="9" fill={ink} />
      <circle cx="67" cy="26" r="6" fill="#91a4a9" />
      {variant.includes("vòng") && (
        <circle
          cx="81"
          cy="66"
          r="15"
          fill="none"
          stroke={metal}
          strokeWidth="4"
        />
      )}
    </g>,
    <g
      transform={variant.includes("100") ? "scale(1.12 1)" : "translate(7 0)"}
      stroke="#947659"
      strokeWidth="5"
    >
      <path d="M30 23v77m85-77v77M30 30h85m-85 29h85m-85 29h85" />
    </g>,
  ][n - 1];
  return (
    <svg aria-hidden="true" viewBox="0 0 160 116">
      {shape}
    </svg>
  );
}
export function Desk({ q }: { q: Case }) {
  const [picked, set] = useState(""),
    [memo, note] = useState(""),
    [hours, setHours] = useState("24");
  const sku = [
    ...new Set(q.scenario.match(/\b[A-Z]{2}\d{2}(?:-[A-Z\d]+)+\b/g) || []),
  ];
  const routes = routesIn(q.scenario),
    route = routes.find((r) => r.name === picked);
  const photos = Array.from(
    q.scenario.matchAll(
      /Ảnh ([A-D]): (\d+) px; sáng (\d+); rõ (\d+); phiên bản ([^;]+); ([^.]+)\./g,
    ),
  );
  const stages = q.scenario
    .match(/lần lượt ([\d /]+) ngày/)?.[1]
    .split("/")
    .map(Number);
  const packages = Array.from(
    q.scenario.matchAll(
      /Gói ([A-D]): rút (\d+) ngày ở ([^,]+), phí thêm ([\d.,]+) đồng/g,
    ),
  );
  const intervention = packages.find((m) => m[1] === picked);
  const fields = q.scenario.match(
    /liệt kê (.+?); ngoài ra đề nghị thêm (.+?) với lý do/i,
  );
  const checklist = (items: string[]) => (
    <div className="checklist">
      {items.map((s) => (
        <label key={s}>
          <input type="checkbox" /> {s}
        </label>
      ))}
    </div>
  );
  return (
    <section className="sheet desk" id="workbench" tabIndex={-1}>
      <h2>
        {
          {
            RES: "Nhật ký xử lý sự cố",
            REL: "Phiếu đối chiếu tại kho",
            SEC: "Phiếu xét quyền truy cập",
            TIM: "Bàn lập kế hoạch",
            TA: "Bàn kiểm duyệt nội dung",
          }[q.attribute]
        }
      </h2>
      {q.attribute === "RES" && (
        <>
          <blockquote>{q.customer_message}</blockquote>
          {checklist([
            "Đã xác minh sự kiện",
            "Đã rà soát thẩm quyền",
            "Đã xác định mốc phản hồi",
          ])}
          <label>
            Ghi chú bàn giao
            <textarea value={memo} onChange={(e) => note(e.target.value)} />
          </label>
        </>
      )}
      {q.attribute === "REL" && (
        <>
          {sku.length > 0 && (
            <label>
              Nhãn SKU cần đối chiếu
              <select value={picked} onChange={(e) => set(e.target.value)}>
                <option value="">Chọn nhãn trong hồ sơ</option>
                {sku.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          {picked && (
            <output>
              Phân đoạn nhãn · {picked.split("-").join(" / ")}
              <br />
              {q.scenario.match(new RegExp(picked + " \\(([^)]+)\\)"))?.[1]}
            </output>
          )}
          {checklist([
            "Đối chiếu bản chốt đơn",
            "Kiểm tra nhãn vật lý",
            "Ghi nhận sai lệch trước bàn giao",
          ])}
          <label>
            Kết quả kiểm tra
            <textarea value={memo} onChange={(e) => note(e.target.value)} />
          </label>
        </>
      )}
      {q.attribute === "SEC" && (
        <>
          <p>Chọn trường đưa vào phạm vi chia sẻ dự kiến.</p>
          {checklist(
            fields
              ? fields
                  .slice(1)
                  .join(", ")
                  .split(/, | và /)
              : [
                  "Mã tham chiếu giao dịch",
                  "Thông tin giao nhận",
                  "Lịch sử giao dịch",
                ],
          )}
          <label>
            Thời hạn đề xuất (giờ)
            <input
              type="number"
              min="1"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </label>
          <label>
            Mục đích và bên nhận
            <textarea value={memo} onChange={(e) => note(e.target.value)} />
          </label>
        </>
      )}
      {q.attribute === "TIM" &&
        (routes.length ? (
          <>
            <label>
              Tuyến cần tính
              <select value={picked} onChange={(e) => set(e.target.value)}>
                <option value="">Chọn tuyến</option>
                {routes.map((r) => (
                  <option key={r.name}>{r.name}</option>
                ))}
              </select>
            </label>
            {route && (
              <output>
                {route.days.join(" + ")} ={" "}
                <b>{route.days.reduce((a, b) => a + b, 0)} ngày</b> ·{" "}
                {route.fee} đồng
              </output>
            )}
          </>
        ) : (
          <>
            <label>
              {stages && packages.length > 0 && (
                <>
                  Gói can thiệp
                  <select value={picked} onChange={(e) => set(e.target.value)}>
                    <option value="">Chọn gói để tính</option>
                    {packages.map((m) => (
                      <option key={m[1]} value={m[1]}>
                        Gói {m[1]} · {m[3]}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </label>
            {stages && intervention && (
              <output>
                {stages.join(" + ")} − {intervention[2]} ={" "}
                <b>
                  {stages.reduce((a, b) => a + b, 0) - Number(intervention[2])}{" "}
                  ngày
                </b>{" "}
                · {intervention[4]} đồng
              </output>
            )}
            <label>
              So sánh phương án theo dữ kiện
              <textarea value={memo} onChange={(e) => note(e.target.value)} />
            </label>
            {checklist([
              "Đối chiếu năng lực từng công đoạn",
              "Kiểm tra chi phí và thời hạn",
            ])}
          </>
        ))}
      {q.attribute === "TA" &&
        (photos.length ? (
          <>
            <p>
              Minh họa mô phỏng theo biến thể và thông số của hồ sơ. Chọn ảnh để
              kiểm tra.
            </p>
            <div className="gallery">
              {photos.map((m) => (
                <button
                  key={m[1]}
                  aria-pressed={picked === m[1]}
                  onClick={() => set(m[1])}
                >
                  <div
                    style={{
                      filter:
                        "brightness(" +
                        Number(m[3]) / 60 +
                        ") blur(" +
                        Math.max(0, (78 - Number(m[4])) / 7) +
                        "px)",
                    }}
                  >
                    <Product n={Number(q.id.slice(-2))} variant={m[5]} />
                  </div>
                  Ảnh {m[1]}
                </button>
              ))}
            </div>
            {picked && (
              <output>{photos.find((m) => m[1] === picked)?.[0]}</output>
            )}
          </>
        ) : (
          <>
            <label>
              Bản mô tả tiếng Việt cần duyệt
              <textarea value={memo} onChange={(e) => note(e.target.value)} />
            </label>
            {checklist([
              "Khớp phiên bản và thông số",
              "Đơn vị đo rõ ràng",
              "Khách có thể chọn đúng biến thể",
            ])}
          </>
        ))}
    </section>
  );
}
