(() => {
  const q = (s, r = document) => r.querySelector(s),
    all = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sections = all("section.section"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)"),
    pause = q("#motion9");
  const still = () => reduce.matches || document.body.matches(".wall7,.quiet9");
  function motionUI() {
    let off = still();
    pause.disabled = reduce.matches || document.body.matches(".wall7");
    pause.title = pause.disabled
      ? "Animations désactivées"
      : off
        ? "Relancer les animations"
        : "Mettre les animations en pause";
    pause.setAttribute("aria-label", pause.title);
    q("path", pause).setAttribute("d", off ? "M6 3v18l15-9z" : "M5 4h5v16H5zm9 0h5v16h-5z");
  }
  pause.onclick = () => {
    document.body.classList.toggle("quiet9");
    motionUI();
  };
  q("#project").addEventListener("click", motionUI);
  reduce.addEventListener("change", motionUI);
  motionUI();
  const paths = {
    cpu: "M5 5h14v14H5z M9 9h6v6H9z M8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3M19 8h3m-3 8h3",
    work: "M3 7h18v13H3z M8 7V4h8v3 M3 11l9 3 9-3M12 12v4",
    cap: "M1 9l11-5 11 5-11 5z M6 12v5q6 5 12 0v-5M22 10v7",
    medal: "M6 9a6 6 0 1 1 12 0 6 6 0 1 1-12 0M8 14l-2 8 6-3 6 3-2-8M9 9l2 2 4-4",
    code: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
    network: "M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4",
    shield: "M12 2l9 3q0 13-9 17Q3 18 3 5zM8 12l3 3 5-6",
    grid: "M3 3h18v18H3zM3 9h18M3 15h18M10 9v12M16 9v12",
    mail: "M2 5h20v14H2z M2 6l10 8L22 6",
    disk: "M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0",
    tools: "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
    server: "M3 3h18v7H3z M3 14h18v7H3zM7 6.5h2M7 17.5h2",
    arrow: "M4 12h16M14 6l6 6-6 6",
    check: "M4 13l5 5L20 6",
  };
  const icon = (id, size = 24) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
  const config = [
    ["server", "Travaux pratiques et suivi de projet", "#064dcc", "#7bffe1"],
    ["cpu", "Administration, réseaux et sécurité", "#145ad8", "#59f1ec"],
    ["work", "Stages, immersion et engagements", "#00788a", "#51f6bc"],
    ["cap", "De Bertoua à Vénissieux", "#5144d4", "#b9acff"],
    ["medal", "Formations, participation et attestations", "#9c5103", "#ffd27e"],
    ["code", "Quatre réalisations à découvrir", "#164acd", "#62deff"],
    ["network", "Proxmox · Salle C207 · Groupe 243", "#00747d", "#63ffce"],
    ["shield", "Les cybermenaces en entreprise", "#5e3acc", "#dab4ff"],
    ["grid", "Épreuve E5 · Session 2027", "#007450", "#6bffbf"],
    ["mail", "Stage, alternance et échanges", "#004ecc", "#62edff"],
  ];
  function illustration(id) {
    const traces = [
      "M0 50h58l36 36h76",
      "M8 150h67l31-31h54",
      "M310 85h48l38-38h64",
      "M309 120h36l37 37h78",
      "M40 104h360",
    ];
    return `<svg class="art9" viewBox="0 0 460 200" fill="none" aria-hidden="true">
 <g stroke="currentColor" stroke-width="1.4">${traces.map((d, i) => `<path opacity=".36" d="${d}"/><path class="spark9" style="animation-delay:-${i * 0.69}s" d="${d}"/>`).join("")}</g>
 <g transform="translate(238 100)">
 <g stroke="currentColor"><circle r="83" opacity=".27"/><circle r="93" stroke-dasharray="1 9" opacity=".75" stroke-width="3"/><g class="spin9"><circle r="83" stroke-width="3" stroke-dasharray="54 120"/><circle cx="-83" r="5" fill="currentColor"/></g></g>
 <g class="float9"><path d="M0 -66l57 33v66L0 66l-57-33v-66Z" stroke="currentColor" stroke-width="2" fill="#102c60"/><path d="M0 -55l48 27v56L0 55l-48-27v-56Z" fill="currentColor" opacity=".13"/>
 <g transform="translate(-29 -29) scale(2.42)" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${paths[id]}"/></g></g></g></svg>`;
  }
  sections.forEach((s, i) => {
    const [id, desc, accent, light] = config[i],
      head = q(".s-header", s),
      title = q("h2", head);
    s.style.setProperty("--tone", accent);
    s.style.setProperty("--neon", light);
    const number = q(".s-num", head).textContent;
    head.innerHTML = `<div class="caption9"><span class="s-num">/ ${number} &nbsp; BTS SIO • SISR</span>${title.outerHTML}<p>${desc}</p></div>${illustration(id)}`;
    const target = sections[i + 1];
    s.insertAdjacentHTML(
      "beforeend",
      `<a class="next9" href="#${target?.id || "hero"}">${target ? "Suite · " + q("h2", target).textContent : "Retour à l’accueil"} ${icon("arrow", 20)}</a>`,
    );
  });
  all(".stat-item").forEach((el, i) => {
    const a = document.createElement("a");
    a.className = "stat-item";
    a.href = ["#ateliers", "#situations", "#certifications"][i];
    if (i === 0) a.dataset.mode13 = 0;
    a.append(...el.childNodes);
    el.replaceWith(a);
  });
  const nav = all(".nav-links a");
  let active = null,
    queued = false;
  function location9() {
    queued = false;
    const section = sections.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.37).pop();
    if (section === active) return;
    active = section;
    nav.forEach((a) => {
      if (a.hash === "#" + section?.id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    document.body.style.setProperty("--pulse9", section?.style.getPropertyValue("--tone") || "#135ee5");
  }
  addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(location9);
      }
    },
    { passive: true },
  );
  location9();
  const anim = (els) => {
    if (!still())
      els.forEach((el, i) =>
        el.animate(
          [
            { opacity: 0.3, transform: "translateY(12px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 320, delay: i * 40, easing: "ease-out", fill: "backwards" },
        ),
      );
  };
  function choices(parent, options, action, label) {
    const bar = document.createElement("div");
    bar.className = "choices9 d-flex flex-wrap gap-2";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", label);
    options.forEach((item, i) => {
      const b = document.createElement("button");
      b.textContent = item;
      b.setAttribute("aria-pressed", !i);
      bar.append(b);
      b.onclick = () => {
        all("button", bar).forEach((el) => el.setAttribute("aria-pressed", el === b));
        action(i);
      };
    });
    q(parent).before(bar);
  }
  const skills = all(".skill-cell");
  skills.forEach((el, i) =>
    q(".skill-cat", el).insertAdjacentHTML(
      "afterbegin",
      icon(["server", "network", "shield", "code", "disk", "tools"][i]),
    ),
  );
  choices(
    ".skills-wrap",
    ["Tous les domaines", "Infrastructure", "Sécurité et sauvegarde", "Développement et outils"],
    (i) => {
      skills.forEach((el, k) => (el.hidden = i > 0 && ![[], [0, 1], [2, 4], [3, 5]][i].includes(k)));
      anim(skills.filter((e) => !e.hidden));
    },
    "Filtrer les compétences",
  );
  const items = all(".tl-item");
  choices(
    ".timeline",
    ["Tout le parcours", "Informatique", "Autres expériences"],
    (i) => {
      items.forEach((el, k) => (el.hidden = i > 0 && (i === 1 ? k >= 4 : k < 4)));
      anim(items.filter((e) => !e.hidden));
    },
    "Filtrer les expériences",
  );
  all(".parcours-card").forEach((el, i) =>
    el.insertAdjacentHTML("afterbegin", `<div class="step9">${icon("cap", 22)}<span>0${3 - i}</span></div>`),
  );

  all(".sp-header").forEach((el, i) => {
    el.id = "projet-" + (i + 1);
    el.insertAdjacentHTML(
      "afterbegin",
      `<span class="sym9">${icon(["network", "server", "shield", "disk"][i])}</span>`,
    );
    el.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        el.click();
      }
    };
    el.addEventListener("click", () => {
      if (el.classList.contains("open")) anim(all(".sp-block", el.nextElementSibling));
    });
  });
  const articles = all(".article-card"),
    order = [202603, 202507, 202604, 202601];
  choices(
    ".articles-grid",
    ["Toutes les publications", "2026", "2025"],
    (i) => {
      articles.forEach((el, k) => (el.hidden = i > 0 && Math.floor(order[k] / 100) !== 2027 - i));
      anim(articles.filter((e) => !e.hidden));
    },
    "Année des publications",
  );
  q(".pdf-btn.primary").addEventListener("click", () => {
    if (q("#xl-wrap").classList.contains("open")) anim(all("#xl-wrap tr").slice(0, 8));
  });
  const copy = document.createElement("button");
  copy.className = "copy9";
  copy.textContent = "Copier mon adresse e-mail";
  copy.setAttribute("aria-live", "polite");
  q(".contact-intro").after(copy);
  copy.onclick = async () => {
    const email = q(".clink-val");
    try {
      await navigator.clipboard.writeText(email.textContent);
      copy.textContent = "Adresse copiée ✓";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy.textContent = "Adresse sélectionnée · Ctrl/Cmd + C";
    }
    setTimeout(() => (copy.textContent = "Copier mon adresse e-mail"), 2800);
  };
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target: t, isIntersecting: on }) => {
        t.classList.toggle("inside9", on);
        if (on && !t.classList.contains("entered9")) t.classList.add("entered9");
      }),
    { rootMargin: "0px 0px -2% 0px" },
  );
  all(
    ".s-header,.skill-cell,.tl-item,.parcours-card,.certif-card,.sp-card,.article-card,.clink,.grille-pdf-section,.schema,.veille-problematique,.infra-intro,.veille-conclusion",
  ).forEach((el, i) => {
    el.style.setProperty("--delay9", (i % 3) * 65 + "ms");
    el.classList.add("animate9");
    observer.observe(el);
  });
})();
