// Guide local. Les réponses réseau lisent l'inventaire au moment de la question.
(() => {
  const $ = (s) => document.querySelector(s);
  const { devices, zones, states, list, vlans, names } = inventaire;
  const { dialog, edit, titles, ip, reference, vlanPorts, afficherVue } = reseau;
  const { mode: mode13, ouvrir: show13 } = ateliers;

  const panel = $("#chat-box"),
    log = $("#chat-msgs"),
    question = $("#chat-input"),
    send = $("#chat-send"),
    launcher = $("#chat-toggle");
  const find = (s) => Array.from(document.querySelectorAll(s)),
    get = (s) => $(s)?.textContent.trim() || "";
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const paused = () =>
    document.body.matches(".quiet9,.wall7") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let context = {},
    quiz = null;
  const make = (tag, cls, txt) => {
    const el = document.createElement(tag);
    el.className = cls || "";
    if (txt) el.textContent = txt;
    return el;
  };
  const action = (txt, fn) => {
    const b = make("button", "", txt);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const icons12 = [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 7 0 0 1 16 0",
    "M2 5h8l2 3h10v12H2Z M6 13h12M6 16h6",
    "M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4",
    "M3 6h18v14H3zM8 6V3h8v3 M3 11l9 3 9-3M12 12v4",
    "M2 4h20v14H2zM8 22l4-4 4 4M8 11l3 3 5-6",
    "M2 5h20v14H2zM2 6l10 8L22 6",
  ];
  const choice = (txt, i) => {
    const b = action(txt, () => ask(txt));
    if (i != null)
      b.insertAdjacentHTML(
        "afterbegin",
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons12[i] + '"/></svg>',
      );
    return b;
  };
  function display(title, body, links = [], opts = [], home = false) {
    const bubble = make("div", "reply12");
    bubble.append(make("h3", "", title), make("div", "", body));
    if (links.length) {
      const row = make("div", "links12");
      for (const [lbl, fn] of links) row.append(action(lbl, fn));
      bubble.append(row);
    }
    log.append(bubble);
    if (opts.length) {
      const menu = make("div", "options12" + (home ? " greeting12" : ""));
      opts.forEach((v, i) => menu.append(choice(v, home ? i : null)));
      log.append(menu);
    }
    if (home)
      log.append(
        make("p", "hint12", "Essaie « Quelle est l’IP de DC1 ? » ou « Quel projet utilise BitLocker ? »"),
      );
    requestAnimationFrame(() => {
      log.scrollTop = home
        ? 0
        : Math.min(bubble.offsetTop - log.offsetTop - 8, log.scrollHeight - log.clientHeight);
    });
  }
  function reset() {
    context = {};
    quiz = null;
    log.replaceChildren();
    question.value = "";
    send.disabled = true;
    display(
      "Bienvenue !",
      "Je peux te présenter Hamed, retrouver une machine par son IP ou te faire réviser pour l’oral du BTS SIO.",
      [],
      ["Profil de Hamed", "Ses projets", "Infrastructure", "Stages", "Quiz oral E5", "Contact"],
      true,
    );
  }
  function focusInput() {
    if (matchMedia("(pointer:fine)").matches) question.focus({ preventScroll: true });
  }
  launcher.onclick = () => {
    if (!log.childElementCount) reset();
    panel.showModal();
    launcher.setAttribute("aria-expanded", "true");
    if (matchMedia("(pointer:coarse)").matches) $("#chat-close").focus();
    else focusInput();
  };
  function direct12() {
    if (location.hash === "#assistant" && !panel.open && !dialog.open) launcher.click();
  }
  window.addEventListener("hashchange", direct12);
  requestAnimationFrame(direct12);
  panel.onclose = () => launcher.setAttribute("aria-expanded", "false");
  $("#chat-close").onclick = () => panel.close();
  $("#restart12").onclick = () => {
    reset();
    focusInput();
  };
  panel.addEventListener("click", (e) => {
    if (e.target === panel) {
      const r = panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        panel.close();
    }
  });
  panel.addEventListener("keydown", (e) => e.stopPropagation());
  question.oninput = () => (send.disabled = !question.value.trim());
  $("#talk12").onsubmit = (e) => {
    e.preventDefault();
    ask(question.value);
  };
  const go = (label, id, prepare) => [
    label + " →",
    () => {
      panel.close();
      prepare?.();
      const target = $(id);
      if (!target) return;
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: paused() ? "instant" : "smooth", block: "start" });
    },
  ];
  const section = (id, label) =>
    go(label || "Voir la rubrique", "#" + id, () => $("#" + id + " .choices9 button:first-child")?.click());
  const network = (view = "overview", z = "all", v = null) =>
    go(
      view === "room"
        ? "Voir la salle C207"
        : view === "overview"
          ? "Voir le schéma complet"
          : "Voir " + zones[z][0],
      "#lab",
      () => {
        afficherVue(view, z, v);
      },
    );
  const openDevice = (d) => [
    "Fiche de " + d.name + " →",
    () => {
      panel.close();
      edit(d.id);
    },
  ];
  const project = (n) =>
    go("Ouvrir la situation " + n, "#projet-" + n, () => {
      const el = $("#projet-" + n);
      if (!el.classList.contains("open")) el.click();
    });
  const projects = ["Réseau d’entreprise", "Active Directory", "Sécurité Windows", "Sauvegarde"];
  function showProject(n, q) {
    context = { project: n };
    const item = find(".sp-card")[n - 1],
      parts = item.querySelectorAll(".sp-block");
    const summary = [
      "Chez Digitech, Hamed a conçu un plan d’adressage, configuré les VLAN et testé la connectivité avec Cisco Packet Tracer.",
      "À l’AFPA, Hamed a installé Windows Server, créé le domaine et organisé les comptes, les groupes et les droits NTFS.",
      "Hamed a utilisé BitLocker pour chiffrer le disque et AppLocker pour contrôler les applications autorisées.",
      "Hamed a planifié des sauvegardes avec Cobian Reflector et Windows Server Backup, puis testé la restauration et l’intégrité des données.",
    ];
    const problem = /probleme|incident|difficulte|solution|resolu/.test(q);
    const target = problem ? 3 : /bilan|appris/.test(q) ? 4 : /outils|logiciels|technologie/.test(q) ? 1 : -1;
    const body =
      target < 0 ? summary[n - 1] : parts[target].querySelector("p").textContent.trim().replace(/\s+/g, " ");
    display(
      "SP 0" + n + " · " + projects[n - 1],
      body,
      [project(n)],
      [problem ? "Son bilan" : "Quel problème a-t-il résolu ?", "Autres projets", "Grille E5"],
    );
  }
  function machine(d) {
    context = { device: d.id, area: d.z };
    const points = d.addr.map((v, i) => (d.labels[i] || "IP") + " · " + (v || "À confirmer"));
    const desc = [
      zones[d.z][0] +
        " · " +
        (d.legacy ? "Cible à confirmer" : states[d.state]) +
        (d.vm ? " · VM " + d.vm : ""),
      ...points,
      d.desc,
    ];
    if (d.z === "lan" || d.z === "dmz" || d.z === "ext")
      desc.push(
        d.kind === "switch"
          ? zones[d.z][1]
          : "Raccordement au switch " + zones[d.z][0] + (d.state === "plan" ? " prévu." : "."),
      );
    const dest =
      d.z === "room" ? network("room") : ["fw", "other"].includes(d.z) ? network() : network("farm", d.z);
    display(
      titles[d.id] || d.name,
      desc.join("\n"),
      [openDevice(d), dest],
      d.z === "room"
        ? ["VLAN de Hamed", "IPFire physique"]
        : d.z === "lan"
          ? ["Passerelle LAN", "DC2", "TrueNAS"]
          : ["DMZ", "LAN", "Salle C207"],
    );
  }
  function group(z) {
    context = { area: z };
    const idx = ["dmz", "lan", "ext"].indexOf(z),
      members = list.filter((d) => d.z === z && d.kind !== "switch");
    const count = members.filter((d) => d.vm).length;
    display(
      zones[z][0] + " · " + zones[z][1],
      "IPFire " +
        zones[z][4] +
        " · " +
        ip("fw", idx) +
        "\n" +
        count +
        " VM recensées dans cette zone.\n" +
        members
          .filter((d) => d.vm)
          .map((d) => d.name + " · " + (d.addr[0] || "IP à confirmer"))
          .join("\n") +
        "\n\nCible à compléter · " +
        members
          .filter((d) => d.state === "plan")
          .map((d) => d.name)
          .join(", ") +
        ".",
      [network("farm", z)],
      z === "dmz"
        ? ["Traefik", "Dolibarr", "Nextcloud"]
        : z === "lan"
          ? ["DC1", "GLPI", "TrueNAS"]
          : ["DNS 1", "IPFire ferme"],
    );
  }
  const facts = [
    [
      "Dans quelle zone se trouve le reverse proxy Traefik ?",
      ["LAN", "DMZ", "EXT"],
      1,
      "Traefik est dans la DMZ. Le routage et les middlewares restent à finaliser.",
      () => network("farm", "dmz"),
    ],
    [
      "Quel équipement assure le routage inter-VLAN en salle C207 ?",
      ["Switch B1", "Cisco R1", "Switch B2"],
      1,
      "R1 utilise une sous-interface 802.1Q par VLAN sur G0/0. B1 et B2 transportent les VLAN sur leurs trunks.",
      () => network("room"),
    ],
    [
      "Comment Hamed a-t-il vérifié que les données sauvegardées étaient exploitables ?",
      ["Test de restauration", "Création d’une GPO", "Test de ping"],
      0,
      "Dans la situation 4, Hamed a restauré les données puis vérifié leur intégrité.",
      () => project(4),
    ],
  ];
  function quizStep() {
    const [title, options] = facts[quiz.n];
    display(
      "Entraînement · " + (quiz.n + 1) + " / 3",
      title + "\n" + options.map((v, i) => i + 1 + ". " + v).join("\n"),
      [],
      ["1", "2", "3", "Quitter le quiz"],
    );
  }
  function answer12(raw) {
    const q = clean(raw),
      has = (...terms) => terms.some((t) => (" " + q + " ").includes(" " + clean(t) + " "));
    if (
      has(
        "quitter le quiz",
        "menu",
        "accueil",
        "aide",
        "help",
        "qui es tu",
        "presente toi",
        "que peux tu faire",
        "que sais tu faire",
        "comment ca marche",
      )
    ) {
      quiz = null;
      context = {};
      return display(
        "Que souhaites-tu explorer ?",
        "Je suis l’assistant du portfolio de Hamed. Je peux retrouver un projet, identifier une VM par son IP ou te faire réviser. Mes réponses viennent du portfolio.",
        [],
        [
          "Profil",
          "CV",
          "Projets",
          "Ateliers",
          "Infrastructure",
          "Certifications",
          "Quiz oral E5",
          "Contact",
        ],
      );
    }
    if (quiz) {
      if (quiz.next && has("suite", "question suivante")) {
        quiz.n++;
        quiz.next = false;
        return quizStep();
      }
      const [, options, correct, feedback, link] = facts[quiz.n];
      const pick = options.findIndex(
        (v, i) => q === String(i + 1) || q === clean(v) || q === ["a", "b", "c"][i] || has(v),
      );
      if (!quiz.next && pick >= 0) {
        const ok = pick === correct;
        if (ok) quiz.score++;
        const done = quiz.n === facts.length - 1;
        const suffix = done ? "\n\nScore de cet entraînement · " + quiz.score + " / 3" : "";
        if (done) quiz = null;
        else quiz.next = true;
        return display(
          ok ? "Bonne réponse !" : "Réponse attendue · " + options[correct],
          feedback + suffix,
          [link()],
          done ? ["Refaire le quiz", "Grille E5", "Menu"] : ["Question suivante", "Quitter le quiz"],
        );
      }
      if (!quiz.next && q.length <= 1) return quizStep();
      quiz = null;
    }
    if (has("quiz", "quizz", "oral", "revision", "reviser", "interroge moi", "entrainement")) {
      context = {};
      quiz = { n: 0, score: 0 };
      return quizStep();
    }
    const prior = context;
    context = {};
    if (
      has(
        "atelier",
        "ateliers",
        "preuves",
        "preuve",
        "releves",
        "projeqtor",
        "suivi de projet",
        "planning",
        "captures",
        "avancement",
      )
    ) {
      const tab = has("projeqtor", "planning", "suivi de projet", "avancement")
        ? 2
        : has("preuves", "preuve", "releves", "captures")
          ? 1
          : 0;
      return display(
        ["Ateliers SISR", "Relevés techniques", "Suivi ProjeQtOr"][tab],
        [
          "Dix fiches présentent les travaux en laboratoire et les déploiements prévus.",
          "Retrouve les adresses observées, les tests et leurs limites. Depuis TrueNAS, les quatre requêtes envoyées à DC1 ont reçu une réponse.",
          "Les tâches sont classées par atelier avec leurs identifiants, les échéances visibles et leur état au moment du relevé.",
        ][tab],
        [
          go("Ouvrir la rubrique", "#ateliers", () => mode13(tab)),
          [
            "Voir le test TrueNAS →",
            () => {
              panel.close();
              show13(2);
            },
          ],
        ],
        ["Ateliers", "Preuves", "ProjeQtOr"],
      );
    }
    if (
      has(
        "a faire",
        "prevu",
        "prevus",
        "a venir",
        "en cours",
        "a la rentree",
        "reste a faire",
        "pas encore",
        "non deployes",
      ) &&
      !has("dolibarr", "traefik", "nextcloud", "stage", "stages")
    ) {
      const todo = (z) =>
        list
          .filter((d) => d.z === z && d.state === "plan")
          .map((d) => titles[d.id] || d.name)
          .join(", ");
      return display(
        "État du schéma cible",
        "DMZ · " +
          todo("dmz") +
          "\n\nLAN · " +
          todo("lan") +
          "\n\nEXT · " +
          todo("ext") +
          "\n\nCes éléments sont prévus ou restent à confirmer. Nextcloud est prévu à la rentrée. Traefik est installé et son routage reste à finaliser.",
        [network()],
        ["Traefik", "Nextcloud", "Dolibarr"],
      );
    }
    if (has("veille", "cybermenaces", "cyberattaques", "nis 2", "ransomware", "ddos", "sources"))
      return display(
        "Veille technologique",
        get(".veille-problematique p") +
          "\n\nSources consultées · " +
          find(".article-source")
            .map((e) => e.textContent)
            .join(", ") +
          ".",
        [section("veille", "Lire la veille")],
        ["Cybersécurité", "Ses projets"],
      );
    if (has("grille", "e5", "e 5", "tableau", "synthese", "excel", "epreuve"))
      return display(
        "Épreuve E5",
        "Le tableau de synthèse réunit les réalisations professionnelles du BTS SIO. Il est consultable ici et téléchargeable au format Excel.",
        [
          go("Afficher la grille", "#grille", () => {
            if (!$("#xl-wrap").classList.contains("open")) $("#grille .pdf-btn.primary").click();
          }),
          ["Télécharger Excel ↓", () => dlXl()],
        ],
        ["Quiz oral E5", "Ses projets"],
      );
    if (
      has("google", "coursera", "certif cyber", "certification cyber") &&
      has("programme", "outils", "cours") &&
      !has("score", "seuil", "note", "80", "critères", "badge")
    )
      return display(
        "Programme Google Cybersecurity sur Coursera",
        "Le programme présente 16 compétences et 4 outils ou environnements. La fiche du badge énumère 17 compétences.\n\n" +
          find("#course17 li")
            .map((el, i) => i + 1 + ". " + el.textContent)
            .join("\n") +
          "\n\n" +
          find("#tech17 li")
            .map((el) => el.textContent)
            .join(" · "),
        [
          [
            "Voir le programme →",
            () => {
              panel.close();
              $("#badge-google .view14").click();
              $("#programme17").open = true;
              $("#programme17").scrollIntoView({ block: "end" });
            },
          ],
        ],
      );
    if (
      has(
        "google cybersecurity",
        "badge google",
        "certificat google",
        "google",
        "coursera",
        "170h",
        "170 h",
        "certif cyber",
        "certification cyber",
        "certificat cyber",
        "badge cyber",
        "certification cybersécurité",
        "certif cybersécurité",
        "certificat de cybersécurité",
        "certificat professionnel de cybersécurité",
        "badge de cybersécurité",
        "17 compétences",
      )
    )
      return display(
        "Certificat professionnel de cybersécurité Google V2",
        has("note", "score", "seuil", "pourcentage", "80", "critères")
          ? "Le programme exige au moins 80 % pour réussir. Le score personnel de Hamed n’est pas indiqué."
          : has("compétences", "compétence", "liste")
            ? "Les 17 compétences du badge figurent dans cet ordre.\n\n" +
              find("#liste17 li")
                .map((el, i) => i + 1 + ". " + el.textContent)
                .join("\n")
            : "Formation développée par Google et publiée par Coursera. Hamed a suivi 170 h de formation et obtenu le certificat le 17 août 2025. Le badge mentionne 17 compétences, dont l’évaluation des risques, le cadre de cybersécurité du NIST et l’utilisation de Python, Linux, SQL, des SIEM et des IDS.",
        [
          [
            "Voir le badge et les compétences →",
            () => {
              panel.close();
              $("#badge-google button").click();
            },
          ],
          section("certifications"),
        ],
      );
    if (has("aws", "cloud foundations"))
      return display(
        "AWS Academy · Cloud Foundations",
        "Formation de 20 heures. Le justificatif PDF et le lien Credly sont accessibles avec le badge.",
        [
          [
            "Voir le badge AWS →",
            () => {
              panel.close();
              $("#badge-aws button").click();
            },
          ],
          section("certifications"),
        ],
      );
    if (
      has("packet tracer", "packet tracert", "parket tracert", "parket tracer") &&
      !has("projet", "projets", "situation", "tp", "digitech")
    )
      return display(
        "Premiers pas avec Cisco Packet Tracer",
        "Hamed a terminé cette formation Cisco Networking Academy le 2 février 2026.",
        [
          [
            "Voir le certificat →",
            () => {
              panel.close();
              $("#packet15 .view14").click();
            },
          ],
          project(1),
        ],
      );
    if (has("learn a thon", "badge cisco"))
      return display("Cisco Learn-A-Thon 2026", "Badge de participation de Cisco Networking Academy.", [
        [
          "Voir le badge →",
          () => {
            panel.close();
            $("#badge-cisco button").click();
          },
        ],
        section("certifications"),
      ]);
    if (has("secnum", "secnumacademie", "anssi", "secnum academie"))
      return display(
        "SecNumAcadémie · ANSSI",
        "Les quatre modules ont été validés à 100 % le 23 novembre 2025.",
        [
          [
            "Voir les résultats →",
            () => {
              panel.close();
              $("#secnum14 .view14").click();
            },
          ],
          section("certifications"),
        ],
      );
    if (/\b(certif\w*|badges?|aws|secnumacademie|google|anssi)\b/.test(q))
      return display(
        "Badges et attestations",
        find(".certif-card")
          .map(
            (el) =>
              "• " +
              el.querySelector("h3").textContent +
              (el.querySelector(".type14") ? " · " + el.querySelector(".type14").textContent : "") +
              "\n" +
              el.querySelector(".certif-ok").textContent,
          )
          .join("\n\n"),
        [section("certifications")],
        ["Formation", "Compétences"],
      );
    if (has("cv", "curriculum vitae"))
      return display(
        "CV de Hamed",
        "Un PDF d’une page avec mes expériences, mes projets en BTS et ma formation.",
        [["Télécharger le CV ↓", () => $("#cv13").click()], section("contact", "Coordonnées")],
        ["Ateliers", "Stages"],
      );
    if (
      has(
        "contact",
        "contacter",
        "email",
        "mail",
        "joindre",
        "coordonnees",
        "linkedin",
        "alternance",
        "cv",
        "son numero",
        "tel",
      ) ||
      (has("telephone") && !has("ip", "voip"))
    ) {
      const mail = get('a[href^="mailto:"] .clink-val'),
        tel = get('a[href^="tel:"] .clink-val');
      return display(
        "Contacter Hamed",
        (has("linkedin") ? "L’adresse du profil LinkedIn reste à compléter.\n" : "") + mail + "\n" + tel,
        [["Écrire un e-mail →", () => (location.href = "mailto:" + mail)], section("contact", "Coordonnées")],
        ["Profil", "Stages"],
      );
    }
    const sp = q.match(/\b(?:sp|projet|situation)\s*(?:n |numero )?0?([1-4])\b/);
    if (sp) return showProject(+sp[1], q);
    if (
      prior.project &&
      has(
        "bilan",
        "probleme",
        "difficulte",
        "solution",
        "resolu",
        "outils",
        "appris",
        "logiciels",
        "technologies",
        "difficultes",
        "problemes",
      )
    )
      return showProject(prior.project, q);
    if (has("bitlocker", "applocker", "openpgp", "chiffrement", "securite windows", "chiffrer", "s mime"))
      return showProject(3, q);
    if (
      has("cobian", "restauration", "sauvegarde", "sauvegardes", "backup", "3 2 1") &&
      !has("truenas", "urbackup")
    )
      return showProject(4, q);
    if (has("active directory", "ad ds", "gpo", "ntfs") && !has("ip", "dc1", "dc2", "proxmox", "ferme"))
      return showProject(2, q);
    if (has("reseau d entreprise", "packet tracer", "mikrotik", "projet reseau")) return showProject(1, q);
    if (has("projets", "situations", "realisations", "projet", "situation", "tp", "sp"))
      return display(
        "Quatre situations professionnelles",
        "Choisis un sujet pour voir sa réalisation et les difficultés rencontrées.",
        [section("situations", "Tous les projets")],
        projects,
      );
    if (
      /\b(stages?|experiences?|afpa|digitech|asm|salut lyon|immersion|benevolat|michelin|armee du salut|secours populaire)\b/.test(
        q,
      )
    ) {
      const entries = find(".tl-item"),
        filtered = entries.filter((d) =>
          ["digitech", "afpa", "asm", "michelin", "armee du salut", "secours populaire", "benevolat"].some(
            (k) => has(k) && clean(d.textContent).includes(k),
          ),
        );
      const selected = filtered.length ? filtered : entries.slice(0, 4);
      return display(
        "Expériences de Hamed",
        selected
          .map(
            (el) =>
              el.querySelector(".tl-place").textContent +
              "\n" +
              el.querySelector(".tl-date").textContent +
              "\n" +
              (filtered.length
                ? Array.from(el.querySelectorAll("li"))
                    .map((l) => "• " + l.textContent)
                    .join("\n")
                : el.querySelector("h3").textContent),
          )
          .join("\n\n"),
        [section("experiences")],
        ["Armée du Salut", "AFPA", "Digitech", "ASM Afrik"],
      );
    }
    if (
      has(
        "competence",
        "competences",
        "sait faire",
        "savoir faire",
        "outils",
        "skills",
        "langages",
        "programmation",
        "developpement",
        "script",
        "python",
        "powershell",
        "wireshark",
        "virtualisation",
        "vmware",
        "linux",
        "systemes",
        "technologies",
      )
    ) {
      const cells = find(".skill-cell"),
        sub = cells.filter((el) =>
          has("script", "programmation", "langages")
            ? clean(el.textContent).includes("developpement")
            : clean(el.textContent)
                .split(" ")
                .some((k) => k.length > 3 && has(k)),
        );
      return display(
        "Compétences techniques",
        (sub.length ? sub : cells)
          .map(
            (e) =>
              e.querySelector(".skill-cat").textContent.trim() +
              " · " +
              Array.from(e.querySelectorAll(".tag"))
                .slice(0, sub.length ? 20 : 3)
                .map((v) => v.textContent)
                .join(", "),
          )
          .join("\n\n"),
        [section("competences")],
        ["Ses projets", "Infrastructure"],
      );
    }
    const addr = raw.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/)?.[0];
    const byId = list.find((d) => d.vm && has(d.vm));
    if (byId) return machine(byId);
    if (addr) {
      const ds = list.filter((d) => d.addr.includes(addr));
      if (ds.length === 1) return machine(ds[0]);
      const ref = Object.keys(reference).find((k) => "10.0.205." + reference[k] === addr);
      if (ref)
        return display(
          "Adresse du dessin pédagogique",
          addr +
            " correspond à " +
            titles[ref] +
            " sur le dessin. Dans la ferme, " +
            (devices[ref].addr[0] ? "l’IP indiquée est " + ip(ref) + "." : "son IP reste à confirmer."),
          [openDevice(devices[ref]), network()],
        );
      const z = ["dmz", "lan", "ext"].find((v) => zones[v][1].split("/")[0] === addr);
      if (z) return group(z);
      if (addr === "172.28.109.254")
        return display(
          "Passerelle externe",
          "Cette adresse est la passerelle du poste Windows 11 externe. IPFire utilise " +
            ip("fw", 2) +
            " sur red0.",
          [network("farm", "ext")],
        );
      return display(
        "Recherche par adresse",
        ds.length
          ? "Plusieurs fiches correspondent à cette adresse."
          : "Cette adresse ne figure pas dans l’inventaire actuel.",
        ds.length ? ds.map(openDevice) : [network()],
        ["LAN", "DMZ", "Salle C207"],
      );
    }
    const vlan = q.match(/\bvlan\s*(\d+)\b/),
      port = q.match(/\b(?:fa\s*0|port)\s+(\d+)\b/);
    if (vlan || port) {
      const v = vlan
        ? +vlan[1]
        : +port[1] > 0 && +port[1] <= 24
          ? [1, 10, 10, 20, 30, 40][(+port[1] - 1) % 6]
          : -1;
      const i = vlans.indexOf(v);
      if (i < 0)
        return display(
          "Armoire 3",
          "Le guide décrit les VLAN 1, 10, 20, 30 et 40, avec 24 ports d’accès par switch.",
          [network("room")],
        );
      context = { area: "room", vlan: v };
      return display(
        "VLAN " + v + " · " + names[i],
        "Réseau 10.0." +
          v +
          ".0/24\nPasserelle · " +
          ip("r1", i + 1) +
          "\nSous-interface G0/0." +
          v +
          "\nPorts de Hamed sur B1 et B2 · Fa0/" +
          vlanPorts[i],
        [
          go("Voir les ports", "#patch10", () => {
            afficherVue("room", "all", v);
          }),
        ],
        ["Cisco R1", "Switch B1", "IPFire physique"],
      );
    }
    if (has("vlan", "vlans", "ports") && has("rh", "compta", "wi fi", "wifi", "voip", "default"))
      return answer12(
        "VLAN " + (has("rh") ? 10 : has("compta") ? 20 : has("wifi", "wi fi") ? 30 : has("voip") ? 40 : 1),
      );
    if (has("vlans", "vlan", "ports", "trunk", "trunks", "inter vlan", "routage inter vlan"))
      return display(
        "Salle C207 · Armoire 3",
        "R1 assure le routage entre les cinq VLAN. Les liaisons R1–B1 et B1–B2 sont des trunks.\n\n" +
          vlans.map((v, i) => "VLAN " + v + " · " + names[i] + " · Fa0/" + vlanPorts[i]).join("\n") +
          "\n\nCes ports sont ceux de Hamed sur chaque switch.",
        [network("room")],
        vlans.map((v) => "VLAN " + v),
      );
    const physical = has("physique", "c207", "salle", "armoire", "243");
    if (
      has(
        "ipfire",
        "ip fire",
        "pare feu",
        "firewall",
        "red0",
        "green0",
        "orange0",
        "passerelle",
        "passerelles",
      )
    ) {
      if (has("passerelle") && prior.vlan && !physical && !has("ferme", "lan", "ext", "dmz"))
        return answer12("VLAN " + prior.vlan);
      if (
        has("passerelle") &&
        !physical &&
        (has("ext", "externe") || (prior.area === "ext" && !has("lan", "dmz", "salle", "ferme")))
      )
        return machine(devices.wext);
      if (physical || (prior.area === "room" && !has("ferme", "proxmox", "lan", "ext", "dmz", "orange0")))
        return machine(devices.ipf);
      if (
        has("ferme", "proxmox", "vm", "lan", "dmz", "ext", "virtuelle", "orange0") ||
        ["dmz", "lan", "ext", "fw"].includes(prior.area)
      )
        return machine(devices.fw);
      return display(
        "Deux pare-feu IPFire",
        "Ferme Proxmox\n" +
          devices.fw.labels.map((v, i) => v + " · " + ip("fw", i)).join("\n") +
          "\n\nSalle C207\n" +
          devices.ipf.labels.map((v, i) => v + " · " + ip("ipf", i)).join("\n"),
        [network()],
        ["IPFire ferme", "IPFire physique"],
      );
    }
    if (has("dolibarr", "dolibar") && !has("bdd", "base", "1", "2", "3"))
      return display(
        "Dolibarr · prévu",
        "Les trois instances sont prévues dans la DMZ, avec HAProxy pour la répartition des requêtes. La base de données doit être placée dans le LAN. Le déploiement reste à faire.",
        [network()],
        ["HAProxy", "BDD Dolibarr", "Traefik"],
      );
    const aliases = {
      vmt: ["windows 11 dmz", "w11 dmz"],
      dhcp: ["dhcp secondaire", "dhcp 2"],
      g1: ["dolibarr gsb 1", "dolibar 1"],
      g2: ["dolibarr gsb 2", "dolibar 2"],
      g3: ["dolibarr gsb 3", "dolibar 3"],
      dc2: ["dc2", "dc 2", "secondaire ad"],
      dc: ["dc1", "dc 1", "active directory", "ad", "controleur principal"],
      files: ["urbackup", "fichiers", "serveur de fichier"],
      nas: ["truenas", "true nas", "nas"],
      db: ["bdd", "base de donnees"],
      proxy: ["proxy", "traefik"],
      hap: ["ha proxy", "haproxy"],
      ssh: ["ssh ubuntu", "serveur ssh", "ubuntu ssh"],
      win: ["windows 11 lan", "w11 lan"],
      wext: ["windows 11 ext", "w11 ext", "windows 11 externe"],
      dhcptest: ["test dhcp", "dhcp test"],
      dns: ["dns 1", "dns1", "dns externe"],
      r1: ["r1", "routeur"],
      b1: ["b1"],
      b2: ["b2"],
      dl: ["d link", "dlink"],
      swlan: ["switch lan"],
      swdmz: ["switch dmz"],
      swext: ["switch ext"],
      wds: ["wds", "mdt"],
      phone: ["telephone ip", "voip"],
      wifi: ["wifi", "wi fi"],
      lamp: ["lamp", "apache"],
      ubdmz: ["ubuntu dmz"],
      u24: ["ubuntu 24 04", "ubuntu externe"],
      ubu: ["client ubuntu", "ubuntu client"],
    };
    const known = Object.keys(aliases).find((k) => has(...aliases[k]));
    if (known) return machine(devices[known]);
    if (has("windows 11", "w11", "debian 12", "itop", "ubuntu") && !has("lan", "ext", "dmz")) {
      const key = has("itop")
        ? "itop"
        : has("ubuntu")
          ? "ubuntu"
          : has("debian 12")
            ? "debian 12"
            : "windows 11";
      const matches = list.filter(
        (d) => clean(d.name).includes(key) || (key === "windows 11" && ["vmt", "dhcptest"].includes(d.id)),
      );
      return display(
        "Quelle machine ?",
        "Voici les fiches qui correspondent à ta recherche.",
        matches.map((d) => [d.name + " · " + zones[d.z][0] + " →", openDevice(d)[1]]),
      );
    }
    const device = list
      .filter((d) => has(d.name) || (d.host && has(d.host)))
      .sort((a, b) => b.name.length - a.name.length)[0];
    if (device) return machine(device);
    if (has("c207", "armoire", "243", "salle", "physique", "baie")) {
      context = { area: "room" };
      return display(
        "Salle C207 · Groupe 243",
        "Le switch D-Link dessert le réseau rouge. IPFire rejoint le routeur R1, puis B1 et B2 transportent les cinq VLAN. Les IP des postes de test sont des exemples du guide.",
        [network("room")],
        ["Ports de Hamed", "IPFire physique", "R1"],
      );
    }
    if (has("dmz", "orange")) return group("dmz");
    if (has("lan", "vert", "verte")) return group("lan");
    if (has("ext", "externe", "rouge")) return group("ext");
    if (has("rj45", "intersalles", "liaison"))
      return display(
        "Liaison RJ45",
        "Le schéma représente un câble entre les salles. Les deux réseaux rouges sont distincts. Le chemin IP entre eux n’est pas documenté.",
        [network()],
        ["Salle C207", "EXT"],
      );
    if (
      prior.device &&
      has(
        "son ip",
        "ip",
        "son role",
        "sa zone",
        "son adresse",
        "son statut",
        "details",
        "sa fiche",
        "ou est il",
        "ou est elle",
      )
    )
      return machine(devices[prior.device]);
    if (
      prior.area &&
      ["dmz", "lan", "ext"].includes(prior.area) &&
      has("ips", "adresses", "machines", "serveurs", "ip")
    )
      return group(prior.area);
    if (
      has(
        "infrastructure",
        "infra",
        "reseau",
        "reseaux",
        "proxmox",
        "schema",
        "topologie",
        "equipements",
        "machines",
        "serveurs",
        "vm",
        "ip",
        "ips",
        "ferme",
        "dhcp",
        "dns",
        "adresses",
      )
    )
      return display(
        "Infrastructure réseau",
        "La ferme Proxmox réunit " +
          list.filter((d) => d.vm).length +
          " VM recensées, IPFire compris. La salle C207 contient la plateforme physique du groupe 243.\n\nDemande une machine par son nom, son IP ou son identifiant Proxmox.",
        [network()],
        ["LAN", "DMZ", "EXT", "Salle C207", "IPFire"],
      );
    if (has("langues", "langue", "arabe", "anglais"))
      return display("Langues", "Français natif, arabe B2 et anglais A2.", [section("contact")]);
    if (has("formation", "parcours", "diplome", "diplomes", "bts", "lycee", "sisr", "etudes", "ecole", "sio"))
      return display(
        "Formation",
        find(".parcours-card")
          .map((e) => e.querySelector("h3").textContent + "\n" + e.querySelector(".parcours-org").textContent)
          .join("\n\n"),
        [section("parcours")],
        ["Certifications", "Stages"],
      );
    if (
      has(
        "profil",
        "hamed",
        "qui est il",
        "qui est ce",
        "presentation",
        "presente",
        "objectif",
        "ambition",
        "cyber",
        "cybersecurite",
        "localisation",
        "lyon",
        "francheville",
        "habite",
        "base",
      )
    )
      return display(
        "Hamed Moctar Mohamed",
        "Étudiant en deuxième année de BTS SIO, option SISR, au lycée Jacques Brel à Vénissieux, Hamed est basé à Francheville, près de Lyon. Il souhaite évoluer dans la cybersécurité et la protection des infrastructures.",
        [section("hero", "Voir son profil")],
        ["Stages", "Compétences", "Certifications", "Contact"],
      );
    if (has("merci", "salut", "bonjour", "hello", "bonsoir", "coucou", "a plus"))
      return display(
        has("merci") ? "Avec plaisir !" : "Bonjour !",
        "Je peux te guider dans le portfolio ou te poser trois questions pour préparer l’oral.",
        [],
        ["Profil", "Ses projets", "Infrastructure", "Quiz oral E5"],
      );
    return display(
      "Je n’ai pas trouvé cette information.",
      "Je réponds à partir du portfolio. Essaie un nom de technologie, un numéro de projet ou une adresse IP.",
      [section("contact", "Contacter Hamed")],
      ["Compétences", "Ses projets", "Infrastructure", "Menu"],
    );
  }
  function ask(value) {
    const txt = value.trim();
    if (!txt) return;
    log.querySelector(".options12:last-child")?.remove();
    log.querySelector(".hint12")?.remove();
    log.querySelector(".greeting12")?.remove();
    log.append(make("div", "ask12", txt));
    question.value = "";
    send.disabled = true;
    answer12(txt);
    focusInput();
  }
})();
