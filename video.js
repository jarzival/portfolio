// ---------- Multi-Cursor-Animation (nach dem "Alfred"-Vorbild) ----------
(() => {
  const tiles = [...document.querySelectorAll(".tile")];
  // Der Text neben Star Wars bekommt dieselbe Animation
  const animated = [...document.querySelectorAll(".tile, .note")];
  const viewer = document.querySelector(".viewer");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CURSORS = ["#FF5C8A", "#4ADE80", "#22D3EE", "#FACC15", "#A78BFA"];
  const SPARKS = ["#FACC15", "#A78BFA", "#FB923C", "#7DD3FC", "#FF5C8A", "#4ADE80"];
  const SPEED = 1.8;         // Tempo der Animation (höher = schneller)
  const STAGGER = 0.12;      // Abstand zwischen zwei Fenstern (Sekunden)
  const FADE = 1.8;          // Dauer, in der Bild/Video einblendet
  const TYPE = 0.035;        // Sekunden pro Buchstabe

  const clamp = v => Math.max(0, Math.min(1, v));
  const phase = (t, from, dur) => clamp((t - from) / dur);
  const outCubic = x => 1 - (1 - x) ** 3;
  const inCubic = x => x ** 3;
  const inOutCubic = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const outBack = x => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
  const lerp = (a, b, p) => a + (b - a) * p;
  const mix = (a, b, p) => "#" + [1, 3, 5].map(i =>
    Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), p))
      .toString(16).padStart(2, "0")).join("");
  // Feste Zufallszahlen: die Animation sieht jedes Mal gleich aus
  const random = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };

  const show = (el, on) => el.style.visibility = on ? "visible" : "hidden";
  const move = (el, x, y, extra = "") => el.style.transform = `translate(${x}px, ${y}px) ${extra}`;

  function animate(tile, index, delay) {
    const color = CURSORS[index % CURSORS.length];
    const rnd = random(index + 7);
    const media = tile.querySelector(".media");
    const caption = tile.querySelector("figcaption");
    const name = tile.querySelector(".n");
    const extra = tile.querySelector(".x");
    const text = tile.dataset.name;

    // Alle Elemente EINMAL erzeugen, danach nur noch verschieben
    const fx = document.createElement("div");
    fx.className = "fx";
    const add = cls => { const d = document.createElement("div"); d.className = cls; fx.appendChild(d); return d; };
    const rect = add("rect");
    const sparks = Array.from({ length: 12 }, (_, i) => {
      const el = add("spark");
      el.textContent = "+";
      el.style.color = SPARKS[i % SPARKS.length];
      return { el, x: rnd() * 1.1 - .05, y: rnd() * 1.1 - .05, at: rnd() * .6 };
    });
    const seed = add("seed");
    seed.textContent = "+";
    seed.style.color = color;
    const handles = [0, 1, 2, 3].map(() => add("handle"));
    const size = add("size");
    fx.insertAdjacentHTML("beforeend",
      `<svg class="cursor" viewBox="0 0 12 20"><polygon points="0,0 0,17 4.5,13 7.5,20 10,19 7,12 12,12" fill="${color}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>`);
    const cursor = fx.lastElementChild;
    tile.appendChild(fx);
    extra?.style.setProperty("--c", color);

    const sx = .15 + rnd() * .7, sy = .15 + rnd() * .7;
    const end = Math.max(2.1 + FADE, 2.25 + text.length * TYPE);
    const start = performance.now() + delay * 1000;

    // Jeder Frame hängt nur von der vergangenen Zeit t ab
    function frame(now) {
      const t = (now - start) / 1000 * SPEED;
      const w = tile.clientWidth, h = tile.clientHeight;

      sparks.forEach(s => {
        const pop = phase(t, s.at, .3), gone = phase(t, s.at + .35, .35);
        show(s.el, t >= s.at && gone < 1);
        move(s.el, s.x * w - 10, s.y * h - 10, `scale(${outBack(pop)})`);
        s.el.style.opacity = 1 - gone;
      });

      show(seed, t >= .2 && t < 1.1);
      move(seed, sx * w - 10, sy * h - 10, `scale(${outBack(phase(t, .2, .35))})`);

      // Rechteck aufziehen
      const draw = outCubic(phase(t, 1.1, .7));
      const rw = w * draw, rh = h * draw;
      const selecting = t >= 1.1 && t < 2.1;
      show(rect, selecting);
      rect.style.width = rw + "px";
      rect.style.height = rh + "px";
      [[0, 0], [rw, 0], [0, rh], [rw, rh]].forEach(([x, y], i) => {
        show(handles[i], selecting);
        move(handles[i], x - 4.5, y - 4.5);
      });
      show(size, selecting);
      size.textContent = `${Math.round(rw)} × ${Math.round(rh)}`;
      move(size, rw / 2, rh + 8, "translateX(-50%)");

      // Cursor: Reise -> Aufziehen -> Abgang
      const travel = inOutCubic(phase(t, .55, .55));
      const leave = inCubic(phase(t, 2.1, .6));
      let cx = lerp(sx * w, 0, travel), cy = lerp(sy * h, 0, travel);
      if (t >= 1.1) { cx = rw; cy = rh; }
      cx += leave * w * .35;
      cy += leave * 160;
      show(cursor, t >= .55 && t < 2.7);
      move(cursor, cx, cy);
      cursor.style.opacity = 1 - leave;

      // Rahmen Blau -> Dunkelgrau, Inhalt einblenden, Titel tippen
      if (t >= 2.1) {
        const isNote = tile.classList.contains("note");
        tile.style.background = isNote ? "transparent" : "#171717";
        tile.style.outlineColor = isNote
          ? `rgba(59, 130, 246, ${1 - phase(t, 2.1, .6)})`
          : mix("#3B82F6", "#3a3a3a", phase(t, 2.1, .4));
        if (media) media.style.opacity = inOutCubic(phase(t, 2.1, FADE));
        if (caption) {
          show(caption, true);
          name.textContent = text.slice(0, Math.max(0, Math.floor((t - 2.25) / TYPE)));
          show(extra, t >= 2.6);
        }
      }

      if (t < end) return requestAnimationFrame(frame);
      if (name) name.textContent = text;
      if (media) media.style.opacity = 1;
      fx.remove();
    }
    requestAnimationFrame(frame);
  }

  // ---------- Beim Scrollen starten, Videos nur abspielen, wenn sichtbar ----------
  if (!reduced && "IntersectionObserver" in window) {
    document.querySelector(".wall").classList.add("js-wall");
    let nextStart = 0;
    const appear = new IntersectionObserver(entries => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        appear.unobserve(target);
        const now = performance.now() / 1000;
        const at = Math.max(now, nextStart);
        nextStart = at + STAGGER;
        animate(target, animated.indexOf(target), at - now);
      });
    }, { threshold: .2 });
    animated.forEach(t => appear.observe(t));

    const play = new IntersectionObserver(entries => {
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting && !viewer.open) target.play().catch(() => {});
        else target.pause();
      });
    }, { threshold: .2 });
    document.querySelectorAll(".tile video").forEach(v => play.observe(v));
  }

  // ---------- Klick: groß ansehen, Videos mit Ton ----------
  let paused = [];
  function open(tile) {
    const media = tile.querySelector(".media");
    if (!media) return;
    const big = document.createElement(media.tagName);
    big.src = media.getAttribute("src");
    if (media.tagName === "VIDEO") {
      big.controls = big.autoplay = big.loop = big.playsInline = true;
      big.className = tile.classList.contains("hoch") ? "tall" : "wide";
    } else big.alt = media.alt;
    paused = [...document.querySelectorAll(".tile video")].filter(v => !v.paused);
    paused.forEach(v => v.pause());
    viewer.querySelector(".stage").replaceChildren(big);
    viewer.showModal();
  }
  tiles.forEach(tile => {
    tile.addEventListener("click", () => open(tile));
    tile.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(tile); }
    });
  });
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", () => {
    viewer.querySelector(".stage").replaceChildren();
    paused.forEach(v => v.play().catch(() => {}));
  });
})();
