import { setMusicVolume, toggleMusic, useMusic } from "./sfx";

/** Nút phát nhạc nền (lấy từ demo 9.6), dùng ở header và trang Hồ sơ của tôi. */
export function MusicControl({ showVolume = false }: { showVolume?: boolean }) {
  const { playing, volume, error } = useMusic();
  return (
    <div
      className={"music" + (showVolume ? " with-volume" : "")}
      role="group"
      aria-label="Điều khiển nhạc nền"
      data-sfx="music"
    >
      <button
        type="button"
        className="music-toggle"
        aria-pressed={playing}
        onClick={() => void toggleMusic()}
        title={error || (playing ? "Tạm dừng nhạc nền" : "Phát nhạc nền")}
      >
        <span className="music-icon" aria-hidden="true">
          {playing ? (
            <span className="eq">
              <i />
              <i />
              <i />
            </span>
          ) : (
            "♫"
          )}
        </span>
        <span className="music-label">
          Nhạc nền
          <small>{error || (playing ? "Đang phát" : "Tắt")}</small>
        </span>
      </button>
      <label className="music-volume" title="Âm lượng nhạc nền">
        <span className="sr-only">Âm lượng nhạc nền</span>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setMusicVolume(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
