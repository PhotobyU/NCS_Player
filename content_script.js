// NCS QuickPlay - lightweight audio player overlay
(() => {
  let currentAudio = null;
  let ui = null;

  function createPlayerUI() {
    ui = document.createElement('div');
    ui.style.position = 'fixed';
    ui.style.bottom = '20px';
    ui.style.left = '50%';
    ui.style.transform = 'translateX(-50%)';
    ui.style.zIndex = '99999';
    ui.style.background = 'rgba(30,30,30,0.9)';
    ui.style.padding = '8px 16px';
    ui.style.borderRadius = '8px';
    ui.style.color = '#fff';
    ui.style.display = 'flex';
    ui.style.alignItems = 'center';
    ui.style.gap = '8px';
    ui.style.fontFamily = 'sans-serif';

    const playPause = document.createElement('button');
    playPause.textContent = '⏸️';
    playPause.style.cursor = 'pointer';

    const seek = document.createElement('input');
    seek.type = 'range';
    seek.min = 0;
    seek.max = 100;
    seek.value = 0;
    seek.style.width = '200px';

    const title = document.createElement('span');
    title.textContent = '';

    playPause.onclick = () => {
      if (currentAudio) {
        if (currentAudio.paused) {
          currentAudio.play();
          playPause.textContent = '⏸️';
        } else {
          currentAudio.pause();
          playPause.textContent = '▶️';
        }
      }
    };

    seek.oninput = () => {
      if (currentAudio && currentAudio.duration > 0) {
        currentAudio.currentTime =
          (seek.value / 100) * currentAudio.duration;
      }
    };

    ui.append(playPause, seek, title);
    document.body.append(ui);

    return { playPause, seek, title };
  }

  const uiRef = createPlayerUI();

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.player-play');
    if (!btn) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const url = btn.dataset.url;
    const track = btn.dataset.track || 'Unknown Track';
    console.log('[QuickPlay] Playing', url);

    // 停止して切り替え
    if (currentAudio) currentAudio.pause();

    currentAudio = new Audio(url);
    currentAudio.preload = 'auto';
    currentAudio.play();

    uiRef.title.textContent = track;
    uiRef.playPause.textContent = '⏸️';

    // シーク更新
    currentAudio.ontimeupdate = () => {
      if (!isNaN(currentAudio.duration)) {
        uiRef.seek.value = (currentAudio.currentTime / currentAudio.duration) * 100;
      }
    };
  });
})();
