// User-supplied Google Flow video, kept at its original Full HD quality.
export function createLandscape(container, button, reducedMotion) {
  const section = document.querySelector(".harvest-experience");
  const video = container.querySelector("video");
  const copy = document.querySelector(".hero-copy");
  const bar = document.querySelector("#harvest-progress");
  const text = document.querySelector("#harvest-stage-text");
  const index = document.querySelector(".story-index");
  let paused = reducedMotion.matches;
  let visible = true;
  let frame = 0;
  let resumeTimer = 0;
  let pendingSeek = null;
  let scrubbing = false;
  let lastStage = -1;
  const clamp = (n) => Math.max(0, Math.min(1, n));
  function updateButton() {
    button.setAttribute("aria-pressed", String(paused));
    button.setAttribute(
      "aria-label",
      paused ? "Reproduzir vídeo da colheita" : "Pausar vídeo da colheita",
    );
    button.innerHTML = paused
      ? '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m7 4 9 6-9 6z"/></svg>'
      : '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 5h2v10H6zm6 0h2v10h-2z"/></svg>';
  }
  function syncPlayback() {
    if (paused || !visible || document.hidden || scrubbing) {
      video.pause();
      return;
    }
    video.play()?.catch((error) => {
      // A pause or a seek can cancel a pending play request without user intent.
      if (error.name === "NotAllowedError") {
        paused = true;
        updateButton();
      }
    });
  }
  function seekLatest() {
    if (pendingSeek === null || video.readyState < 1 || video.seeking || paused)
      return;
    const time = pendingSeek;
    pendingSeek = null;
    if (Math.abs(video.currentTime - time) > 0.06) video.currentTime = time;
  }
  function update(seek = false) {
    const bounds = section.getBoundingClientRect();
    const progress = clamp(
      -bounds.top / Math.max(1, bounds.height - innerHeight),
    );
    const opacity = 1 - clamp(progress * 4);
    copy.style.opacity = String(opacity);
    copy.style.visibility = opacity <= 0.02 ? "hidden" : "visible";
    copy.style.transform = reducedMotion.matches
      ? "none"
      : "translateY(" + -progress * 50 + "px)";
    bar.style.width = Math.round(progress * 100) + "%";
    const stage = progress < 0.28 ? 0 : progress < 0.7 ? 1 : 2;
    if (stage !== lastStage) {
      text.textContent = [
        "Do plantio à colheita.",
        "A máquina segue a linha da cana.",
        "Colhedora e transbordo trabalham juntos.",
      ][stage];
      index.textContent = ["01 — 03", "02 — 03", "03 — 03"][stage];
      lastStage = stage;
    }
    container.dataset.progress = progress.toFixed(3);
    if (seek && !paused && visible && Number.isFinite(video.duration)) {
      scrubbing = true;
      video.pause();
      pendingSeek = progress * Math.max(0, video.duration - 0.12);
      seekLatest();
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        scrubbing = false;
        seekLatest();
        syncPlayback();
      }, 220);
    }
  }
  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update(true);
    });
  }
  button.addEventListener("click", () => {
    paused = !paused;
    pendingSeek = null;
    scrubbing = false;
    clearTimeout(resumeTimer);
    updateButton();
    syncPlayback();
  });
  video.addEventListener("seeked", () => {
    seekLatest();
    syncPlayback();
  });
  video.addEventListener("loadedmetadata", () => {
    update();
    syncPlayback();
  });
  video.addEventListener("error", () => {
    button.hidden = true;
  });
  reducedMotion.addEventListener("change", () => {
    paused = reducedMotion.matches;
    pendingSeek = null;
    updateButton();
    syncPlayback();
  });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => update(), { passive: true });
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(container);
  video.muted = true;
  updateButton();
  update();
  syncPlayback();
}
