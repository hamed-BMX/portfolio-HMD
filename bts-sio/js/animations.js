/* ── ARRIÈRE-PLAN : aurore, projecteur souris, parallaxe, progression ── */
(function () {
  const bg = document.createElement("div");
  bg.className = "bgfx";
  bg.innerHTML = "<i></i><i></i><i></i><i></i>";
  const sp = document.createElement("div");
  sp.className = "spot";
  const pr = document.createElement("div");
  pr.id = "progress";
  document.body.prepend(sp);
  document.body.prepend(bg);
  document.body.prepend(pr);
  document.querySelectorAll("section.section").forEach((s, i) => {
    if (i % 2) s.classList.add("alt");
  });
  addEventListener(
    "pointermove",
    (e) => {
      sp.style.setProperty("--mx", e.clientX + "px");
      sp.style.setProperty("--my", e.clientY + "px");
    },
    { passive: true },
  );
  let tk = false;
  addEventListener(
    "scroll",
    () => {
      if (tk) return;
      tk = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        pr.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
        bg.style.setProperty("--py", scrollY + "px");
        tk = false;
      });
    },
    { passive: true },
  );
})();
(() => {
  const canvas = document.querySelector("#particles-canvas"),
    c = canvas.getContext("2d"),
    motion = matchMedia("(prefers-reduced-motion: reduce)"),
    art = document.querySelector("#art7 svg");
  canvas.setAttribute("aria-hidden", "true");
  let w,
    h,
    x = 0,
    y = 0,
    px = 0,
    py = 0,
    last = -100,
    frame,
    paths = [],
    burst = -5000,
    clock = 0;
  function line(points, color, width = 1) {
    c.beginPath();
    for (const p of points) c.lineTo(...p);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function ring(a, b, r, color, width = 1, from = 0, to = Math.PI * 2) {
    c.beginPath();
    c.arc(a, b, r, from, to);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function dot(a, b, r, color) {
    c.beginPath();
    c.arc(a, b, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function resize() {
    w = innerWidth;
    h = innerHeight;
    const d = Math.min(devicePixelRatio, 1.6);
    canvas.width = w * d;
    canvas.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    paths = [];
    for (let side of [0, 1])
      for (let bottom of [0, 1])
        for (let i = 0; i < 4; i++) {
          const a = 9 + i * 7,
            b = bottom ? 14 + i * 8 : 80 + i * 7,
            k = 55 + (i % 3) * 16;
          const points = [
            [a, h * 0.47 - 30 + i * 18],
            [a, b + k],
            [a + k, b],
            [w * (0.18 + ((i * 7) % 11) * 0.03), b],
          ].map(([u, v]) => [side ? w - u : u, bottom ? h - v : v]);
          paths.push(points);
        }
    start();
  }
  function draw(t) {
    if (document.body.classList.contains("wall7")) return;
    const still = motion.matches || document.body.classList.contains("quiet9");
    if (!still) frame = requestAnimationFrame(draw);
    if (!still && t - last < 31) return;
    clock += Math.min(50, t - last) * (t - burst < 950 ? 2.8 : 1);
    last = t;
    const s = still ? 0 : clock / 1000;
    x += (px - x) * 0.1;
    y += (py - y) * 0.1;
    c.clearRect(0, 0, w, h);
    c.save();
    const phase = s * 0.65 + (still ? 0 : scrollY * 0.0018);
    const accent = getComputedStyle(document.body).getPropertyValue("--pulse9").trim() || "#1265ed";
    for (let j = 0; j < 2; j++) {
      c.save();
      c.translate(j ? w : 0, h);
      c.scale(j ? -1 : 1, 1);
      const amplitude = Math.min(h * 0.056, 50);
      for (let k = 0; k < 14; k++) {
        let coords = [];
        for (let i = 0; i <= 70; i++) {
          const u = i / 70;
          coords.push([
            u * w * 0.62,
            -5 - k * 3 - (1 - u) * amplitude * (0.95 + Math.sin(phase + u * 7 + k * 0.13 + j) * 0.85),
          ]);
        }
        c.globalAlpha = 0.13 + 0.09 * Math.sin(phase + k);
        line(coords, k % 3 ? accent : "#009dba", 1.2);
        if (k % 4 === 0) {
          const idx = Math.floor((s * 10 + k * 9 + j * 14) % 70);
          c.globalAlpha = 0.75;
          dot(...coords[idx], 2.7, accent);
        }
      }
      c.restore();
    }

    if (!still) c.translate(x * 7, y * 7);

    paths.forEach((pts, i) => {
      const col = i % 3 ? accent : "#007f83";
      c.globalAlpha = w < 750 ? 0.12 : 0.23;
      line(pts, col, 1.25);
      for (const p of [pts[0], pts[3]]) {
        dot(...p, 3, col);
        ring(...p, 5, col);
      }
      c.globalAlpha = w < 750 ? 0.19 : 0.55;
      const z = (s * (0.55 + (i % 5) * 0.13) + i * 0.74) % 3,
        j = Math.floor(z),
        u = z - j;
      const [a, b] = pts[j],
        [dx, dy] = [pts[j + 1][0] - a, pts[j + 1][1] - b];
      const end = [a + dx * u, b + dy * u],
        v = Math.max(0, u - 28 / Math.hypot(dx, dy));
      line([[a + dx * v, b + dy * v], end], col, 2.4);
      dot(...end, 3.3, col);
      dot(...end, 1.5, "white");
    });
    c.globalAlpha = 1;
    c.restore();
  }
  function start() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  addEventListener(
    "pointermove",
    (e) => {
      px = (2 * e.clientX) / w - 1;
      py = (2 * e.clientY) / h - 1;
    },
    { passive: true },
  );
  addEventListener("pointerdown", () => (burst = performance.now()), { passive: true });
  addEventListener("resize", resize);
  motion.addEventListener("change", start);
  addEventListener(
    "scroll",
    () => {
      if (motion.matches || document.body.classList.contains("quiet9")) start();
    },
    { passive: true },
  );
  new MutationObserver(start).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  resize();
})();
