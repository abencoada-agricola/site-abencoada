// User-supplied Google Flow video, kept at its original Full HD quality.
export function createLandscape(container, button, reducedMotion) {
  const section = document.querySelector(".harvest-experience");
  const video = container.querySelector("video");
  const stage = section.querySelector(".hero-stage");
  const copy = document.querySelector(".hero-copy");
  let paused = reducedMotion.matches;
  let visible = true;
  let frame = 0;
  let pendingSeek = null;
  const clamp = (n) => Math.max(0, Math.min(1, n));
  function updateButton() {
    button.setAttribute("aria-pressed", String(paused));
    button.setAttribute(
      "aria-label",
      paused ? "Ativar vídeo pela rolagem" : "Pausar vídeo da colheita",
    );
    button.innerHTML = paused
      ? '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m7 4 9 6-9 6z"/></svg>'
      : '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 5h2v10H6zm6 0h2v10h-2z"/></svg>';
  }
  function seekLatest() {
    if (
      pendingSeek === null ||
      video.readyState < 1 ||
      video.seeking ||
      paused ||
      !visible ||
      document.hidden
    )
      return;
    const time = pendingSeek;
    pendingSeek = null;
    if (Math.abs(video.currentTime - time) >= 1 / 24) video.currentTime = time;
  }
  function update() {
    const bounds = section.getBoundingClientRect();
    const progress = clamp(
      -bounds.top / Math.max(1, bounds.height - stage.offsetHeight),
    );
    const opacity = 1 - clamp(progress * 4);
    copy.style.opacity = String(opacity);
    copy.style.visibility = opacity <= 0.02 ? "hidden" : "visible";
    copy.inert = opacity <= 0.02;
    copy.style.transform = reducedMotion.matches
      ? "none"
      : "translateY(" + -progress * 50 + "px)";
    container.dataset.progress = progress.toFixed(3);
    if (Number.isFinite(video.duration)) {
      // Keep only the newest scroll target while the decoder finishes a seek.
      // Stop on the last actual frame instead of wrapping back to the start.
      pendingSeek = progress * Math.max(0, video.duration - 1 / 24);
      seekLatest();
    }
  }
  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  }
  button.addEventListener("click", () => {
    paused = !paused;
    updateButton();
    update();
  });
  video.addEventListener("seeked", () => {
    seekLatest();
  });
  video.addEventListener("loadedmetadata", () => {
    update();
  });
  video.addEventListener("error", () => {
    button.hidden = true;
  });
  reducedMotion.addEventListener("change", () => {
    paused = reducedMotion.matches;
    updateButton();
    update();
  });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => update(), { passive: true });
  document.addEventListener("visibilitychange", update);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(container);
  video.muted = true;
  video.loop = false;
  video.pause();
  updateButton();
  update();
}
