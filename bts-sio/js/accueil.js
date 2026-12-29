/* ── TERMINAL TYPEWRITER ── */
(function () {
  const lines = [
    { type: "cmd", text: "cat profil.txt" },
    { type: "out g", text: "Nom: Hamed MOCTAR MOHAMED" },
    { type: "out", text: "Formation: BTS SIO SISR" },
    { type: "out", text: "Lycée: Jacques Brel, Vénissieux" },
    { type: "out", text: 'Objectif: <span style="color:var(--accent)">Cybersécurité</span>' },
    { type: "blank" },
    { type: "cmd", text: "cat certifs.txt" },
    { type: "out y", text: "✓ SecNumAcadémie (ANSSI)" },
    { type: "out y", text: "✓ Google Cybersecurity V2 · 170 h" },
    { type: "blank" },
    { type: "cmd", text: "cat laboratoire.txt" },
    { type: "out", text: "LAN · Active Directory et TrueNAS" },
    { type: "out", text: "DMZ · LAMP et Traefik" },
    { type: "out", text: "C207 · Cisco et IPFire" },
    { type: "blank" },
    { type: "cmd", text: "cat test-truenas.txt" },
    { type: "out g", text: "DC1 · 4 réponses sur 4" },
    { type: "cursor" },
  ];
  const body = document.getElementById("terminal-body");
  let i = 0;
  function next() {
    if (i >= lines.length) return;
    const l = lines[i++];
    const d = document.createElement("div");
    if (l.type === "blank") {
      d.style.height = ".4rem";
    } else if (l.type === "cursor") {
      d.className = "term-line";
      d.innerHTML = '<span class="term-dollar">$</span><span class="term-cursor"></span>';
    } else if (l.type.startsWith("cmd")) {
      d.className = "term-line";
      d.innerHTML = `<span class="term-dollar">$</span><span class="term-cmd"></span>`;
      body.appendChild(d);
      const sp = d.querySelector(".term-cmd");
      typeText(sp, l.text, () => setTimeout(next, 180));
      return;
    } else {
      d.className = "term-out " + l.type.replace("out", "").trim();
      d.innerHTML = l.text;
    }
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    setTimeout(next, l.type === "blank" ? 50 : 80);
  }
  function typeText(el, txt, cb) {
    let j = 0;
    const iv = setInterval(() => {
      if (document.body.matches(".quiet9,.wall7")) {
        el.textContent = txt;
        clearInterval(iv);
        cb();
        return;
      }
      el.textContent += txt[j++];
      if (j >= txt.length) {
        clearInterval(iv);
        cb && cb();
      }
    }, 28);
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    body.innerHTML = lines
      .map((l) =>
        l.type === "cmd"
          ? '<div class="term-cmd">$ ' + l.text + "</div>"
          : "<div>" + (l.text || "") + "</div>",
      )
      .join("");
  } else setTimeout(next, 800);
})();

/* ── COUNTER ANIMATION ── */
(function () {
  const nums = document.querySelectorAll(".stat-num[data-target]");
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.target;
        if (
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          document.body.matches(".quiet9,.wall7")
        ) {
          el.textContent = target;
          obs.unobserve(el);
          return;
        }
        let cur = 0;
        const step = Math.ceil(target / 20);
        const iv = setInterval(() => {
          cur += step;
          if (cur >= target) {
            el.textContent = target;
            clearInterval(iv);
          } else el.textContent = cur;
        }, 60);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 },
  );
  nums.forEach((n) => obs.observe(n));
})();

/* ── REVEAL ── */
const reveals = document.querySelectorAll(".reveal,.reveal-left");
const revObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add("visible"), i * 60);
        revObs.unobserve(e.target);
      }
    });
  },
  { threshold: 0 },
);
reveals.forEach((el) => revObs.observe(el));

/* ── ACTIVE NAV ── */
const sections = document.querySelectorAll("#hero,section.section");
const navLinks = document.querySelectorAll(".nav-links a");
window.addEventListener("scroll", () => {
  let cur = "";
  sections.forEach((s) => {
    if (window.scrollY >= s.offsetTop - 100) cur = s.id;
  });
  navLinks.forEach((a) => {
    a.style.color = a.getAttribute("href") === "#" + cur ? "var(--accent)" : "";
  });
});

/* ── SITUATIONS PRO TOGGLE ── */
function toggleSP(header) {
  const body = header.nextElementSibling;
  const isOpen = body.classList.contains("open");
  document.querySelectorAll(".sp-body.open").forEach((b) => {
    b.classList.remove("open");
    b.previousElementSibling.classList.remove("open");
  });
  if (!isOpen) {
    body.classList.add("open");
    header.classList.add("open");
    if (header.getBoundingClientRect().top < 80) header.scrollIntoView({ block: "start" });
  }
  document
    .querySelectorAll(".sp-header")
    .forEach((a) => a.setAttribute("aria-expanded", a.classList.contains("open")));
}

document
  .querySelectorAll(".sp-header")
  .forEach((header) => header.addEventListener("click", () => toggleSP(header)));
document.querySelector("#cv-contact").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#cv13").click();
});
