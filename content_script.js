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
    wrapper.style.gap = "8px";

    const playBtn = document.createElement("button");
    playBtn.textContent = "▶️";
    playBtn.style.cursor = "pointer";
    playBtn.style.border = "none";
    playBtn.style.background = "none";
    playBtn.style.fontSize = "22px"; // 再生ボタン大きめ
    playBtn.style.lineHeight = "1";
    playBtn.style.padding = "0";
    playBtn.style.width = "28px";
    playBtn.style.height = "28px";

    const seek = document.createElement("input");
    seek.type = "range";
    seek.min = 0;
    seek.max = 100;
    seek.value = 0;
    seek.style.flex = "1";

    const time = document.createElement("span");
    time.textContent = "0:00 / 0:00";

    wrapper.append(playBtn, seek, time);
    container.appendChild(wrapper);

    const audio = new Audio(url);
    audio.preload = "auto"; // ストリーミング再生

    let dragging = false;

    function setAsCurrent() {
      // すでに同じなら何もしない
      if (currentAudio === audio) return;

      // 他の曲を止める
      if (currentAudio && currentAudio !== audio) {
        currentAudio.pause();
        if (currentTrack) currentTrack.playBtn.textContent = "▶️";
      }

      currentAudio = audio;
      currentTrack = { audio, playBtn };
    }

    playBtn.onclick = () => {
      setAsCurrent();

      if (audio.paused) {
        audio.play();
        playBtn.textContent = "⏸️";
      } else {
        audio.pause();
        playBtn.textContent = "▶️";
      }
    };

    seek.oninput = () => {
      dragging = true;
      const pct = seek.value / 100;
      time.textContent = `${formatTime(pct * audio.duration)} / ${formatTime(audio.duration)}`;
    };

    seek.onchange = () => {
      if (audio.duration > 0) {
        const newTime = (seek.value / 100) * audio.duration;

        // このプレイヤーをアクティブ化
        setAsCurrent();
        audio.currentTime = newTime;

        // 再生中でなければ即再生
        if (audio.paused) {
          audio.play();
          playBtn.textContent = "⏸️";
        }
      }
      dragging = false;
    };

    audio.ontimeupdate = () => {
      if (!dragging && audio.duration > 0) {
        seek.value = (audio.currentTime / audio.duration) * 100;
      }
      time.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    };

    audio.onloadedmetadata = () => {
      time.textContent = `0:00 / ${formatTime(audio.duration)}`;
    };

    audio.onended = () => {
      playBtn.textContent = "▶️";
      seek.value = 0;
      time.textContent = `0:00 / ${formatTime(audio.duration)}`;
    };

    // 初期化
    time.textContent = `0:00 / 0:00`;
  }

  // // 元プレイヤークリック無効化
  // document.addEventListener("click", (e) => {
  //   const orig = e.target.closest(".player-play");
  //   if (orig) {
  //     e.stopImmediatePropagation();
  //     e.preventDefault();
  //   }
  // }, true);

  // スペースキーで一時停止・再生
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && currentAudio) {
      e.preventDefault();
      if (currentAudio.paused) {
        currentAudio.play();
        if (currentTrack) currentTrack.playBtn.textContent = "⏸️";
      } else {
        currentAudio.pause();
        if (currentTrack) currentTrack.playBtn.textContent = "▶️";
      }
    }
  });

  // 各曲セルにプレイヤー挿入
  function injectPlayers() {
    document.querySelectorAll("td[style*='width:25%']").forEach((td) => {
      if (td.querySelector(".quickplay-player")) return;

      const titleLink = td.querySelector("a[href*='/']");
      const trackName = titleLink?.textContent.trim() || "Unknown";

      const row = td.closest("tr");
      const playBtn = row?.querySelector(".player-play");
      if (!playBtn) return;

      const url = playBtn.dataset.url;
      if (!url) return;

      const container = document.createElement("div");
      container.className = "quickplay-player";
      td.appendChild(container);
      createMiniPlayer(url, trackName, container);
    });
  }

  injectPlayers();
  const observer = new MutationObserver(injectPlayers);
  observer.observe(document.body, { childList: true, subtree: true });
})();
