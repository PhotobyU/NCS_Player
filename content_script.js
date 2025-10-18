(() => {
  let currentAudio = null;
  let currentTrack = null;

  function formatTime(sec) {
    if (isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  function createMiniPlayer(url, trackTitle, container) {
    const wrapper = document.createElement("div");
    wrapper.style.marginTop = "6px";
    wrapper.style.display = "flex";
    wrapper.style.alignItems = "center";
    wrapper.style.gap = "6px";

    const playBtn = document.createElement("button");
    playBtn.textContent = "▶️";
    playBtn.style.cursor = "pointer";
    playBtn.style.border = "none";
    playBtn.style.background = "none";
    playBtn.style.fontSize = "16px";

    const seek = document.createElement("input");
    seek.type = "range";
    seek.min = 0;
    seek.max = 100;
    seek.value = 0;
    seek.style.flex = "1";

    const time = document.createElement("span");
    time.textContent = "0:00";

    wrapper.append(playBtn, seek, time);
    container.appendChild(wrapper);

    const audio = new Audio(url);
    audio.preload = "auto"; // ダウンロード完了を待たずにストリーミング開始

    let dragging = false;

    playBtn.onclick = () => {
      // 他の曲を止める
      if (currentAudio && currentAudio !== audio) {
        currentAudio.pause();
        if (currentTrack) currentTrack.playBtn.textContent = "▶️";
      }

      if (audio.paused) {
        audio.play();
        playBtn.textContent = "⏸️";
        currentAudio = audio;
        currentTrack = { audio, playBtn };
      } else {
        audio.pause();
        playBtn.textContent = "▶️";
      }
    };

    seek.oninput = () => {
      dragging = true;
      const pct = seek.value / 100;
      time.textContent = formatTime(pct * audio.duration);
    };

    seek.onchange = () => {
      if (audio.duration > 0) {
        audio.currentTime = (seek.value / 100) * audio.duration;
      }
      dragging = false;
    };

    audio.ontimeupdate = () => {
      if (!dragging && audio.duration > 0) {
        seek.value = (audio.currentTime / audio.duration) * 100;
        time.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
      }
    };

    audio.onended = () => {
      playBtn.textContent = "▶️";
      seek.value = 0;
    };
  }

  // 元プレイヤークリック無効化
  document.addEventListener("click", (e) => {
    const orig = e.target.closest(".player-play");
    if (orig) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);

  // 各曲セルにプレイヤー挿入
  function injectPlayers() {
    document.querySelectorAll("td[style*='width:25%']").forEach((td) => {
      // すでにプレイヤーがある場合はスキップ
      if (td.querySelector(".quickplay-player")) return;

      // 曲タイトル要素を探す
      const titleLink = td.querySelector("a[href*='/']");
      const trackName = titleLink?.textContent.trim() || "Unknown";

      // 対応する .player-play ボタンを同じ行から探す
      const row = td.closest("tr");
      const playBtn = row?.querySelector(".player-play");
      if (!playBtn) return;

      const url = playBtn.dataset.url;
      if (!url) return;

      // ミニプレイヤー生成
      const container = document.createElement("div");
      container.className = "quickplay-player";
      td.appendChild(container);
      createMiniPlayer(url, trackName, container);
    });
  }

  // 初期実行＋動的更新対応
  injectPlayers();
  const observer = new MutationObserver(injectPlayers);
  observer.observe(document.body, { childList: true, subtree: true });
})();
