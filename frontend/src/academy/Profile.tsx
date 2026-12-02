import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "../components/ui/controls";
import { Icon, Tree } from "./Art";
import { guidance } from "./model";
import { badgeRules, sellerLabel, trustLabel } from "./score";
import { MusicControl } from "./Music";
import {
  attemptsStore,
  boardStore,
  caseStore,
  exportProgress,
  importProgress,
  resetAttempts,
  resetCases,
  updatePlayer,
  useStore,
} from "./store";

export function Profile() {
  const { player, history } = useStore(caseStore);
  const attempts = useStore(attemptsStore);
  const board = useStore(boardStore);
  const [name, setName] = useState(player.name);
  const [confirm, setConfirm] = useState<"" | "cases" | "attempts">("");
  const [message, say] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return (
    <>
      <small>HỒ SƠ CỦA TÔI</small>
      <h1>Hồ sơ người chơi</h1>
      <p className="lede">
        Mọi tiến độ lưu trên trình duyệt này. Không có tài khoản hay máy chủ.
      </p>
      <div className="profile-grid">
        <section className="sheet">
          <h2>Biệt danh và cài đặt</h2>
          <form
            className="name-form"
            onSubmit={(e) => {
              e.preventDefault();
              const v = name.trim().slice(0, 24) || "Người chơi";
              updatePlayer({ name: v });
              setName(v);
              say("Đã lưu biệt danh.");
            }}
          >
            <label>
              Tên hiển thị trên bảng xếp hạng phiên
              <input
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <Button type="submit">Lưu</Button>
          </form>
          <label className="inline-field">
            Vai trò đang nhập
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
          <div className="music-setting">
            <MusicControl showVolume />
          </div>
          <p className="muted">
            Tiếng bấm nút và tiếng báo đúng/sai luôn bật từ lần bấm đầu tiên.
            Nhạc nền chỉ phát khi bạn bấm nút nhạc.
          </p>
          {message && (
            <p role="status" className="ok-note">
              {message}
            </p>
          )}
        </section>
        <section className="sheet">
          <h2>Tiến độ tích lũy</h2>
          <div className="tiles compact">
            <div>
              <small>Điểm kinh nghiệm</small>
              <strong>{player.xp.toLocaleString("vi-VN")}</strong>
            </div>
            <div>
              <small>Nhiệm vụ trả lời</small>
              <strong>{player.answered}</strong>
              <span>{player.correct} lượt tối ưu</span>
            </div>
            <div>
              <small>Chuỗi đúng hiện tại</small>
              <strong>{player.streak}</strong>
            </div>
          </div>
          <div className="tree-row">
            <Tree value={player.trust} />
            <p>
              Hài lòng <b>{player.trust}/100</b> · {trustLabel(player.trust)}
              <br />
              Nhà bán <b>{player.seller}/100</b> · {sellerLabel(player.seller)}
            </p>
          </div>
        </section>
      </div>
      <section className="sheet">
        <h2>Huy hiệu</h2>
        <ul className="badges">
          {badgeRules.map((b) => {
            const got = player.badges.some((x) => x.name === b.name);
            return (
              <li key={b.name} data-got={got}>
                <Icon name="trophy" />
                <div>
                  <b>{b.name}</b>
                  <span>
                    {got ? "Đã mở · " : "Chưa mở · "}
                    {b.desc}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="sheet" id="bang-xep-hang" tabIndex={-1}>
        <h2>Bảng xếp hạng phiên này</h2>
        <p className="muted">
          Chỉ để vui trong phiên làm việc hiện tại: lưu tạm trong tab, tự xóa
          khi đóng tab. Mỗi dòng là một hồ sơ ba giai đoạn đã hoàn thành, xếp
          theo XP nhận được trong hồ sơ, rồi số câu đạt tối ưu.
        </p>
        {board.length ? (
          <div className="table-scroll">
            <table className="data rank">
              <thead>
                <tr>
                  <th>Hạng</th>
                  <th>Người chơi</th>
                  <th>Hồ sơ</th>
                  <th>XP</th>
                  <th>Đạt tối ưu</th>
                  <th>Hài lòng · nhà bán sau hồ sơ</th>
                </tr>
              </thead>
              <tbody>
                {board.map((r, i) => (
                  <tr key={r.time}>
                    <td>
                      <span className="rank-no">{i + 1}</span>
                    </td>
                    <td>
                      {r.name}
                      <small>{guidance.roles[r.role]?.title}</small>
                    </td>
                    <td>{r.caseTitle}</td>
                    <td>
                      <b>{r.xp}</b>
                    </td>
                    <td>{r.correct}/3</td>
                    <td>
                      {r.trustEnd} · {r.sellerEnd}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">Chưa có hồ sơ nào hoàn thành trong phiên này.</p>
        )}
      </section>
      <section className="sheet">
        <h2>Sao lưu và đặt lại</h2>
        <p className="muted">
          {history.length} lượt hồ sơ ba giai đoạn và {attempts.length} lượt bài
          chuyên sâu đang lưu trên trình duyệt.
        </p>
        <div className="actions">
          <Button
            variant="secondary"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([exportProgress()], { type: "application/json" }),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = "crosscare_tien_do.json";
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
          >
            Tải tệp tiến độ
          </Button>
          <Button variant="secondary" onClick={() => file.current?.click()}>
            Nhập tệp tiến độ
          </Button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                importProgress(await f.text());
                setName(caseStore.get().player.name);
                say("Đã nhập tiến độ.");
              } catch (err) {
                say(err instanceof Error ? err.message : "Không đọc được tệp.");
              }
            }}
          />
          <Button variant="secondary" onClick={() => setConfirm("cases")}>
            Đặt lại hồ sơ ba giai đoạn
          </Button>
          <Button variant="secondary" onClick={() => setConfirm("attempts")}>
            Xóa lịch sử bài chuyên sâu
          </Button>
        </div>
        {confirm && (
          <div
            className="confirm"
            role="alertdialog"
            aria-labelledby="confirm-title"
          >
            <b id="confirm-title">
              {confirm === "cases"
                ? "Đặt lại XP, huy hiệu, hài lòng (55) và nhà bán (60)?"
                : "Xóa toàn bộ lịch sử bài chuyên sâu?"}
            </b>
            <span>Không thể hoàn tác. Hãy tải tệp tiến độ trước nếu cần.</span>
            <div className="actions">
              <Button
                className="danger"
                onClick={() => {
                  if (confirm === "cases") resetCases();
                  else resetAttempts();
                  setConfirm("");
                  say("Đã đặt lại.");
                }}
              >
                Xác nhận
              </Button>
              <Button variant="secondary" onClick={() => setConfirm("")}>
                Hủy
              </Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
