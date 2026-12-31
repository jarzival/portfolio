// Jahr im Footer
document.querySelectorAll("#year").forEach(el => el.textContent = new Date().getFullYear());

// ---------- Videos: Vorschaubild zeigen, Player erst beim Klick laden ----------
document.querySelectorAll(".video-embed").forEach(box => {
  const yt = box.dataset.youtube?.trim();
  const vimeo = box.dataset.vimeo?.trim();
  const title = box.dataset.title || "Video";

  if (!yt && !vimeo) {
    box.classList.add("empty");
    box.textContent = 'Video-ID fehlt – data-youtube="…" oder data-vimeo="…" eintragen';
    return;
  }

  // Vorschaubild
  if (yt) box.style.backgroundImage = `url(https://i.ytimg.com/vi/${yt}/hqdefault.jpg)`;
  if (vimeo) box.style.backgroundImage = `url(https://vumbnail.com/${vimeo}.jpg)`;

  box.innerHTML = `<div class="play" aria-hidden="true"><span></span></div>`;
  box.setAttribute("role", "button");
  box.setAttribute("tabindex", "0");
  box.setAttribute("aria-label", `${title} abspielen`);

  const load = () => {
    const src = yt
      ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`
      : `https://player.vimeo.com/video/${vimeo}?autoplay=1&dnt=1`;
    box.innerHTML = `<iframe src="${src}" title="${title}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    box.style.cursor = "default";
  };

  box.addEventListener("click", load, { once: true });
  box.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); load(); }
  });
});

// ---------- Filter auf der Videografie-Seite ----------
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    document.querySelectorAll(".video-grid .card").forEach(card => {
      card.classList.toggle("hidden", f !== "alle" && card.dataset.category !== f);
    });
  });
});
// ---------- Elemente beim Scrollen langsam einblenden ----------
const revealItems = document.querySelectorAll(".reveal");
if (revealItems.length && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      // Erst einblenden, wenn das Bild fertig geladen ist
      const img = el.querySelector("img");
      const ready = img ? img.decode().catch(() => {}) : Promise.resolve();
      ready.then(() => el.classList.add("visible"));
    });
  }, { threshold: 0.15 });

  // Kurz warten, damit auch das oberste Bild sichtbar einblendet
  window.addEventListener("load", () => {
    setTimeout(() => revealItems.forEach(el => observer.observe(el)), 300);
  });
}
