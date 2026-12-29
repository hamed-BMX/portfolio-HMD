// Dessin SVG, interactions, édition des adresses et animation des liaisons.
const reseau = (() => {
  const $ = (s) => document.querySelector(s);
  const { devices, zones, states, colors, add, list, vlans, names, validIP, storeKey } = inventaire;
  const svg = $("#map10"),
    frame = $("#viewport10"),
    lab = $("#lab"),
    dialog = $("#editNet"),
    hint = $("#hint10"),
    state = $("#state10");
  const icons = {
    server: "M3 3h18v7H3z M3 14h18v7H3zM7 6.5h2M7 17.5h2",
    switch: "M2 5h20v14H2zM5 10h14m-3-3 3 3-3 3M5 15h1m3 0h1m3 0h1",
    pc: "M2 3h20v14H2zM12 17v4M7 21h10",
    term: "M2 3h20v18H2zM6 9l3 3-3 3m6 0h5",
    shield: "M12 2l9 3q0 13-9 17Q3 18 3 5zM8 12l3 3 5-6",
    cloud: "M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 3 3.5 3.5 0 0 1 0 7Z",
    disk: "M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0",
    router: "M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3",
    web: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
    wifi: "M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20v.2",
    phone: "M6 2h12v20H6zM10 18h4",
  };
  const small = matchMedia("(max-width:760px)");
  let site = "overview",
    zone = "all",
    zoom = 1,
    selected = "",
    w = 0,
    h = 0,
    edges = [],
    nodes = [],
    activeDemo = 0,
    chosen = 10;
  const all = (s) => Array.from(lab.querySelectorAll(s)),
    ip = (id, k = 0) => devices[id].addr[k] || "À compléter",
    short = (d) =>
      d.addr.length ? d.addr[0] || (d.state === "plan" ? "Prévu" : "IP à compléter") : "Switch virtuel";
  const text = (x, y, t, size = 14, color = "#102643", weight = 650, anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${color}">${t}</text>`;
  const box = (x, y, width, height, fill, stroke, r = 12) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" stroke="${stroke}" rx="${r}"/>`;
  let wire = "",
    cards = "",
    back = "";
  function cable(a, b, path, color, dashed = false) {
    edges.push([a, b]);
    wire += `<g class="cable10 ${dashed ? "planned10" : ""}" data-a="${a}" data-b="${b}" stroke="${color}" fill="none"><path d="${path}" stroke-width="1.85"/><path class="spark10" d="${path}" stroke-width="3.6" style="animation-delay:-${edges.length * 0.27}s"/></g>`;
  }
  function node(id, x, y, width = 155, height = 70, sub = null) {
    const d = devices[id],
      shade = zones[d.z][2],
      sw = d.kind === "switch",
      dark = sw || (d.kind === "shield" && d.addr.length > 1),
      fg = dark ? "white" : "#0a2348";
    nodes.push(id);
    const label = sub || short(d),
      size = Math.min(15.4, (width - 32) / (d.name.length * 0.56));
    const ports = sw
      ? Array.from({ length: 12 }, (_, i) =>
          box(width / 2 - 70 + 12 * i, height - 14, 8, 6, i % 4 === 0 ? "#62ebd3" : "#8cb9fc", "#0c244e", 1),
        ).join("")
      : "";
    const extra = sw && d.z !== "room" ? 0 : 1;
    cards += `<g transform="translate(${x} ${y})"><g class="device10" data-id="${id}" tabindex="0" role="button" aria-label="${d.name} · ${label} · ${states[d.state]}" style="--line:${shade};--wait:${(nodes.length % 6) * 40}ms">
 <rect class="face10" width="${width}" height="${height}" rx="12" stroke="${dark ? "#183d70" : shade}" fill="${dark ? "#102c57" : "#fff"}" stroke-width="1.4" ${["plan", "test"].includes(d.state) ? 'stroke-dasharray="6 4"' : ""}/>
 <circle class="led10" cx="${width - 12}" cy="12" r="4.3" stroke="white" fill="${colors[d.state]}"/>
 <g class="glyph10"><path transform="translate(10 13)scale(.78)" d="${icons[d.kind]}" stroke="${dark ? "#73f2e7" : shade}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
 ${text(width / 2 + 8, 28, d.name, size, fg, 740)}
 ${extra ? text(width / 2, 52, label, 14.4, dark ? "#d7eaff" : "#1c4066", 550) : ""}${ports}</g></g>`;
  }
  const reference = {
    hap: 6,
    g1: 3,
    g2: 4,
    g3: 5,
    next: 2,
    dc: 66,
    dhcp: 76,
    files: 67,
    nas: 68,
    waz: 72,
    sup: 69,
    wds: 75,
    db: 73,
    tel: 71,
  };
  const titles = {
    hap: "HAProxy",
    g1: "Dolibarr GSB 1",
    g2: "Dolibarr GSB 2",
    g3: "Dolibarr GSB 3",
    next: "Nextcloud",
    dc: "Active Directory",
    dhcp: "DHCP secondaire",
    files: "Fichiers + UrBackup",
    nas: "TrueNAS",
    waz: "Wazuh",
    sup: "Supervision",
    wds: "WDS / MDT",
    db: "BDD Dolibarr",
    tel: "Téléphonie",
  };
  const descriptions = {
    hap: "Répartiteur prévu devant les trois instances Dolibarr GSB. Le reverse proxy Traefik est une VM distincte.",
    dhcp: "Serveur DHCP secondaire du plan cible. À distinguer du poste Windows de test DHCP.",
    waz: "Collecte des événements de sécurité et détection sur les hôtes.",
    sup: "Suivi de la disponibilité des équipements et des services.",
    tel: "Serveur de téléphonie IP du plan cible.",
    wds: "Déploiement de postes Windows avec WDS et MDT.",
    db: "Base de données des applications Dolibarr hébergées en DMZ.",
    vmt: "Poste de test Windows 11 de la DMZ.",
    deb: "Poste Debian 12 du LAN.",
    debx: "Poste Debian 12 du réseau externe.",
  };
  for (const [id, desc] of Object.entries(descriptions)) {
    const d = devices[id];
    d.desc = desc + " Déploiement non confirmé dans les captures.";
    if (["vmt", "deb", "debx"].includes(id)) d.kind = "pc";
  }
  devices.dhcp.name = "DHCP sec.";
  devices.vmt.name = "W11 test";
  devices.db.kind = "disk";
  add(
    "station",
    "room",
    "PC de travail",
    "",
    "Poste de travail de l’armoire 3. Le VLAN dépend du port d’accès utilisé sur le switch. Les adresses de test du guide figurent dans la vue Salle C207.",
    "pc",
    "opt",
  );
  add(
    "workvm",
    "room",
    "VM du PC",
    "",
    "Machine virtuelle sur le PC de travail. Le schéma représente son accès logique au switch. Le port exact et son IP restent à confirmer.",
    "pc",
    "opt",
  );
  const symbol11 = (d) => {
    if (d.kind === "pc" || d.kind === "term")
      return '<rect x="1" y="5" width="38" height="27" rx="3" fill="#16386e"/><rect x="4" y="8" width="32" height="20" rx="1" fill="#87d5ff"/><path d="M5 26L21 8H5Z" fill="#d0edff"/><path stroke="#17396d" stroke-width="4" d="M20 31v6M9 38h22"/><path d="M12 14l5 4-5 4m7 0h8" stroke="#154488" stroke-width="2.5" fill="none"/>';
    if (d.kind === "shield" && d.addr.length > 1)
      return '<path fill="#f37135" d="M20 0L38 7Q39 32 20 43Q1 32 2 7Z"/><path fill="#ca321c" d="M20 0L38 7Q39 32 20 43Z"/><path fill="white" d="M18 7Q20 16 11 22Q7 32 20 35Q13 30 22 22Q22 28 26 29L24 34Q35 28 26 15L25 20Z"/>';
    if (d.kind === "switch" || d.kind === "wifi" || d.kind === "phone" || d.kind === "router")
      return (
        '<path d="' +
        icons[d.kind] +
        '" transform="translate(2 3) scale(1.48)" stroke="#084ca6" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      );
    if (d.kind === "disk")
      return '<path d="M4 10V34A16 7 0 0 0 36 34V10" fill="#1769c9"/><ellipse cx="20" cy="10" rx="16" ry="7" fill="#52bcff"/><path d="M4 18a16 7 0 0 0 32 0M4 26a16 7 0 0 0 32 0" fill="none" stroke="white" stroke-width="2"/>';
    return '<path d="M2 10L23 0L38 7L17 18Z" fill="#6fcaff"/><path d="M2 10L17 18V45L2 37Z" fill="#237bef"/><path d="M17 18L38 7V34L17 45Z" fill="#123589"/><path stroke="white" stroke-width="2" d="M5 17l8 4m-8 2 8 4"/><circle cx="8" cy="32" r="2" fill="#72ffce"/>';
  };
  function tile11(id, x, y, width = 180, height = 72, label = "", name = "") {
    const d = devices[id],
      shade = zones[d.z][2],
      sw = d.kind === "switch",
      plan = d.state === "plan",
      border = sw ? "#102c57" : shade;
    nodes.push(id);
    name = name || d.name;
    label = label || d.addr[0] || (plan ? "Cible" : d.addr.length ? "IP à préciser" : "");
    const size = Math.min(17.5, (width - 62) / (name.length * 0.54)),
      subSize = Math.min(15.8, (width - 55) / (Math.max(label.length, 1) * 0.58));
    const ports = sw
      ? Array.from({ length: 12 }, (_, i) =>
          box(width / 2 - 70 + 12 * i, height - 15, 8, 7, i % 4 === 0 ? "#62ebd3" : "#8cb9fc", "#0c244e", 1),
        ).join("")
      : "";
    cards += `<g transform="translate(${x} ${y})"><g class="device10" data-id="${id}" tabindex="0" role="button" aria-label="${name} · ${label} · ${states[d.state]}" style="--line:${shade};--wait:${(nodes.length % 6) * 40}ms">
 <rect class="face10" width="${width}" height="${height}" rx="12" stroke="${border}" fill="${sw ? "#102c57" : "white"}" stroke-width="1.7" ${plan || ["test", "opt"].includes(d.state) ? 'stroke-dasharray="6 4"' : ""}/>
 <circle class="led10" cx="${width - 10}" cy="10" r="5.6" stroke="white" fill="${colors[d.state]}"/>
 ${sw ? "" : '<g transform="translate(8 ' + (height / 2 - 22) + ')"><g class="glyph10">' + symbol11(d) + "</g></g>"}
 ${id === "files" ? text(54, 19, "Fichiers", 15, "#0a2348", 750, "start") + text(54, 35, "+ UrBackup", 15, "#0a2348", 750, "start") : text(sw ? width / 2 : 54, sw ? 25 : 30, name, sw ? 17.5 : size, sw ? "white" : "#0a2348", 750, sw ? "middle" : "start")}
 ${label ? text(sw ? width / 2 : 54, sw ? 47 : 54, label, sw ? 16 : subSize, sw ? "#d9f6ff" : "#183858", 600, sw ? "middle" : "start") : ""}${ports}</g></g>`;
  }
  function overview() {
    w = 2240;
    h = 1130;
    const lineText = (x, y, t, size = 17, col = "#183858") => text(x, y, t, size, col, 700, "start");
    back +=
      box(6, 7, 1536, 1116, "#f8fbff", "#89a4c7", 34) + box(1558, 7, 676, 1116, "#f8fbff", "#89a4c7", 34);
    back +=
      lineText(34, 45, "FERME DE SERVEURS   /   PROXMOX", 24) +
      lineText(1590, 45, "SALLE C207   /   ARMOIRE 3   /   GROUPE 243", 23);
    const order = {
      dmz: ["lamp", "hap", "proxy", "vmt", "g1", "g2", "g3", "next", "ubdmz"],
      lan: [
        "dc",
        "waz",
        "db",
        "win",
        "dhcp",
        "sup",
        "tel",
        "deb",
        "files",
        "wds",
        "dc2",
        "dhcptest",
        "nas",
        "glpi",
        "ssh",
        "ubu",
      ],
      ext: ["debx", "wext", "u24", "dns"],
    };
    for (const d of list) if (d.move && order[d.z]) order[d.z].push(d.id);
    for (const z of ["dmz", "lan"]) {
      const dm = z === "dmz",
        y = dm ? 63 : 483,
        [name, net, col, bg, intf] = zones[z],
        sw = "sw" + z;
      back +=
        box(25, y, 1015, dm ? 400 : 618, bg, col, 24) +
        lineText(48, y + 34, name + "   ·   " + net, 22, col) +
        text(1015, y + 32, intf + "   ·   " + ip("fw", dm ? 0 : 1), 18, col, 700, "end");
      const sy = dm ? 199 : 990;
      tile11(sw, 850, sy, 172, 59);
      const items = order[z],
        rows = Math.ceil(items.length / 4);
      const ys = dm ? [117, 268, 377] : rows === 4 ? [554, 697, 841, 986] : [543, 661, 777, 893, 1009];
      for (let i = 0; i < items.length; i++) {
        let k = i % 4,
          r = Math.floor(i / 4),
          id = items[i],
          x = 44 + 196 * k,
          yy = ys[r],
          d = devices[id],
          xx = x + 89;
        const lower = dm && r > 0,
          port = dm ? (lower ? 996 - (i - 4) * 14 : 875 + i * 14) : 865 + (rows - 1 - r) * 31 + k * 6;
        let endY = lower ? yy : yy + 72,
          track = lower ? yy - 9 - 5 * k : yy + 80 + 4 * k;
        if (!dm && r === rows - 1) {
          endY = yy;
          track = yy - 6 - 4 * k;
        }
        cable(sw, id, `M${port} ${lower ? sy + 59 : sy} V${track} H${xx} V${endY}`, col, d.state === "plan");
        tile11(
          id,
          x,
          yy,
          178,
          72,
          "",
          id === "files" ? "Fichiers + UrBackup" : id === "dhcp" ? "DHCP sec." : "",
        );
      }
    }
    // The application arrows are a logical overlay, independent of the physical cables.
    back += `<defs><marker id="tip11" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="#be4c15" d="M0 0L6 3L0 6Z"/></marker></defs>`;
    wire += `<g id="flow11" stroke="#be4c15" fill="none" stroke-width="3.5" opacity=".8">${[132, 329, 525].map((x, i) => `<path marker-end="url(#tip11)" d="M${300 + i * 29} 189 L${x} 263"/>`).join("")}</g>`;
    const unassigned = list.filter((d) => d.z === "other");
    const [, , red, pink] = zones.ext;
    back +=
      box(1230, 275, 292, 588 + 76 * (order.ext.length - 4), pink, red, 23) +
      text(1376, 307, "EXT · 172.28.109.0/24", 20, red);
    tile11("fw", 1056, 743, 166, 81, "3 interfaces", "IPFire");
    back +=
      text(1138, 712, "orange0", 16, zones.dmz[2]) +
      text(1138, 732, ip("fw", 0), 17, zones.dmz[2]) +
      text(1138, 853, "green0", 16, zones.lan[2]) +
      text(1138, 874, ip("fw", 1), 17, zones.lan[2]);
    cable("fw", "swdmz", "M1078 743 V229 H1022", zones.dmz[2]);
    cable("fw", "swlan", "M1078 824 V1020 H1022", zones.lan[2]);
    tile11("swext", 1260, 761, 204, 61);
    cable("fw", "swext", "M1222 792 H1260", red);
    back += text(1362, 848, "red0 · " + ip("fw", 2), 17, red);
    const ext = order.ext;
    ext.forEach((id, i) => {
      const y = 332 + 104 * i,
        x = 1489 - 9 * i;
      if (i < 4)
        cable("swext", id, `M1464 ${769 + i * 12} H${x} V${y + 36}H1449`, red, devices[id].state === "plan");
      else
        cable(
          "swext",
          id,
          `M1260 ${817 - (i - 4) * 9} H${1236 + (i - 4) * 3} V${883 + (i - 4) * 76 + 36} H1247`,
          red,
        );
      tile11(id, 1247, i < 4 ? y : 883 + (i - 4) * 76, 202);
    });
    if (unassigned.length) {
      const y = 882 + (3 - unassigned.length) * 76;
      back += box(1065, y, 454, 1100 - y, "white", "#90a3b8", 15);
      if (unassigned.length === 3) back += lineText(1087, y + 30, "VM · zone à confirmer", 18);
      unassigned.forEach((d, i) => {
        const ry = y + (unassigned.length === 3 ? 45 : 9) + i * 54;
        cards += `<g class="unassigned11" data-assign="${d.id}" role="button" aria-label="Rattacher la VM ${d.name}" tabindex="0">${box(1082, ry, 420, 45, "#eef4ff", "#93afd5", 8)}${lineText(1098, ry + 29, d.name, 17)}${text(1486, ry + 29, "Zone à préciser  +", 15, "#174892", 600, "end")}</g>`;
      });
    }
    back += box(1580, 63, 630, 259, pink, red, 24) + lineText(1600, 96, "EXT   ·   172.28.7.0/24", 21, red);
    tile11("dl", 1600, 119, 204, 80);
    tile11("pc0", 1600, 224, 204, 72);
    tile11("ipf", 1932, 113, 250, 80, ip("ipf"), "IPFire · 243");
    cable("dl", "pc0", "M1702 199 V224", red);
    cable("dl", "ipf", "M1804 152 H1932", red);
    back += text(1868, 139, "red0", 16, red) + text(2057, 235, "green0 · " + ip("ipf", 1), 17, "#03634b");
    cable("swext", "dl", "M1464 792 H1501 V151 H1600", "#1b59c4");
    cards += `<g class="link11" tabindex="0" role="button" aria-label="Liaison RJ45 entre les salles"><path d="M1296 187 C1244 187 1245 119 1291 116 C1302 58 1376 56 1402 93 C1476 65 1519 103 1519 132 C1567 142 1542 187 1517 187Z" fill="#e1eeff" stroke="#285ab1" stroke-width="2.6"/>${text(1400, 138, "Câble RJ45", 22, "#134299") + text(1400, 166, "entre les salles", 18, "#134299")}</g>`;
    back +=
      box(1580, 341, 630, 760, "#e3f8ed", "#18785f", 24) +
      lineText(1600, 377, "LAN   ·   192.168.3.0/24", 22, "#006147");
    tile11("r1", 1932, 422, 250, 78, ip("r1"), "Cisco R1");
    cable("ipf", "r1", "M2057 193 V209 H2194 V400 H2057 V422", "#137458");
    back += text(2018, 410, "G0/1", 16);
    tile11("b1", 1932, 566, 250, 82, ip("b1"));
    tile11("b2", 1932, 724, 250, 82, ip("b2"));
    cable("r1", "b1", "M2057 500V566", "#1652bd");
    cable("b1", "b2", "M2057 648V724", "#1652bd");
    back +=
      text(2040, 529, "G0/0 → Gi0/2", 16, "#164594", 700, "end") +
      text(2040, 551, "Trunk 802.1Q", 16, "#164594", 700, "end") +
      text(2040, 681, "Gi0/1 ↔ Gi0/1", 16, "#164594", 700, "end") +
      text(2040, 703, "Trunk multi-VLAN", 16, "#164594", 700, "end");
    const ends = ["wifi", "phone", "station", "workvm"];
    ends.forEach((id, i) => {
      const yy = 421 + i * 109;
      tile11(id, 1600, yy, 208, 75, i < 2 ? "VLAN " + devices[id].v + " · test" : ip(id));
      cable(
        "b1",
        id,
        `M1932 ${582 + i * 16} H${[1850, 1828, 1828, 1850][i]} V${yy + 37} H1808`,
        "#06785a",
        i < 2 || id === "workvm",
      );
    });
    back +=
      box(1600, 860, 590, 219, "white", "#8fcabc", 16) + lineText(1620, 892, "B1 et B2 · Ports de Hamed", 19);
    back +=
      lineText(1620, 920, "VLAN", 15) +
      lineText(1770, 920, "Ports", 15) +
      lineText(1920, 920, "Passerelles de R1", 15);
    vlans.forEach((v, i) => {
      const y = 946 + i * 27;
      back +=
        lineText(1620, y, v + " · " + names[i], 16, palette[i]) +
        lineText(1770, y, "Fa0/" + vlanPorts[i], 16) +
        lineText(1920, y, ip("r1", i + 1), 16);
    });
  }

  function farm() {
    let shown = zone === "all" ? ["dmz", "lan", "ext"] : [zone];
    w = shown.length * 410;
    const groups = shown.map((z) =>
      list.filter((d) => d.z === z && d.kind !== "switch" && (!state.value || state.value === d.state)),
    );
    h = 252 + Math.max(1, ...groups.map((g) => Math.ceil(g.length / 2))) * 84;
    node("fw", w / 2 - 113, 10, 226, 66, "3 interfaces · pve13");
    shown.forEach((z, i) => {
      const [name, net, col, bg, intf] = zones[z],
        center = i * 410 + 205,
        sw = "sw" + z,
        arr = groups[i],
        offset = (i - (shown.length - 1) / 2) * 65;
      const gx = w / 2 + offset;
      cable("fw", sw, `M${gx} 76 C${gx} 111 ${center} 70 ${center} 112 V168`, col);
      back += box(center - 199, 110, 398, h - 116, bg, col, 17);
      back +=
        text(center - 184, 135, name, 18, col, 800, "start") +
        text(center - 184, 155, net, 14, col, 600, "start");
      back +=
        text(center + 184, 134, intf, 13, col, 700, "end") +
        text(center + 184, 155, ip("fw", ["dmz", "lan", "ext"].indexOf(z)), 15, col, 650, "end");
      node(sw, center - 96, 168, 192, 55);
      if (!arr.length) back += text(center, 275, "Aucun élément pour ce filtre", 15, col);
      arr.forEach((d, k) => {
        const side = k % 2 ? 1 : -1,
          row = Math.floor(k / 2),
          y = 248 + 84 * row,
          end = center + side * 39,
          init = center + side * (34 - row * 4.6);
        cable(
          sw,
          d.id,
          `M${init} 223 V${y + 24} Q${init} ${y + 35} ${end} ${y + 35}`,
          col,
          d.state === "plan",
        );
        node(d.id, side === 1 ? end : end - 155, y);
      });
      const free = h - 248 - Math.ceil(arr.length / 2) * 84;
      if (free > 110 && arr.length && !state.value) {
        const y = 248 + Math.ceil(arr.length / 2) * 84 + 23;
        back += text(
          center,
          y,
          z === "dmz" ? "Plan de déploiement" : z === "ext" ? "Réseau externe" : "Services internes",
          16,
          col,
        );
        const desc =
          z === "dmz"
            ? ["Traefik · routage à finaliser", "Nextcloud · à la rentrée", "Dolibarr · 3 instances prévues"]
            : z === "ext"
              ? ["IPFire red0 · " + ip("fw", 2), "Passerelle du PC · 172.28.109.254"]
              : ["Chaque VM rejoint le switch LAN."];
        desc.forEach((l, j) => {
          if (free > 65 + 26 * j) back += text(center, y + 28 + 26 * j, l, 14, col, 500);
        });
      }
    });
  }
  function room() {
    w = 1040;
    h = 665;
    back +=
      box(8, 8, 228, 251, "#fff0f3", "#c66076", 15) +
      box(247, 8, 785, 251, "#edf5ff", "#93acd7", 15) +
      box(8, 270, 1024, 230, "#edf9f7", "#6bb8ad", 15);
    back +=
      text(122, 36, "EXT · 172.28.7.0/24", 16, "#a72243") + text(636, 36, "Liaison · 192.168.3.0/24", 16);
    node("dl", 30, 55, 184, 80);
    node("pc0", 30, 163, 184, 71);
    node("ipf", 280, 55, 225, 89, "red0 · " + ip("ipf"));
    node("r1", 728, 55, 246, 89, "G0/1 · " + ip("r1"));
    back +=
      text(392, 129, "green0 · " + ip("ipf", 1), 14, "#defffe") +
      text(851, 129, "G0/0 · 5 sous-interfaces", 14);
    cable("dl", "pc0", "M122 135V163", "#b12947");
    cable("dl", "ipf", "M214 94H280", "#b12947");
    cable("ipf", "r1", "M505 95H728", "#106799");
    back += text(616, 83, "green0  —  G0/1", 14) + text(616, 118, "Lien routé", 14);
    node("b1", 705, 221, 292, 83, "VLAN 1 · " + ip("b1"));
    node("b2", 264, 221, 292, 83, "VLAN 1 · " + ip("b2"));
    cable("r1", "b1", "M851 144V221", "#1261ce");
    cable("b1", "b2", "M705 255H556", "#1261ce");
    back +=
      text(840, 178, "Trunk · G0/0", 14, "#144697", 650, "end") +
      text(840, 197, "vers Gi0/2", 14, "#144697", 650, "end") +
      text(630, 232, "Gi0/1 ↔ Gi0/1", 14) +
      text(630, 280, "Trunk 802.1Q", 13);
    back +=
      text(125, 311, "Tests VLAN", 17, "#006a58") +
      text(125, 334, "Exemples pour Hamed", 14, "#006a58") +
      text(
        513,
        478,
        "Accès possibles sur B1 ou B2 · adresses de test du guide, à confirmer en salle",
        15,
        "#006a58",
      );
    ["rh", "acc", "wifi", "phone"].forEach((id, i) => {
      let x = 40 + i * 245 + 110,
        base = i < 2 ? 410 : 851,
        port = base + (i % 2 ? 42 : -42);
      cable(i < 2 ? "b2" : "b1", id, `M${port} 304 C${port} 363 ${x} 334 ${x} 380`, "#06785a", true);
      node(id, x - 110, 380, 220, 70, "VLAN " + devices[id].v + " · " + ip(id));
    });
    back +=
      box(8, 513, 1024, 144, "#ecf6ff", "#93acd7") +
      text(235, 556, "Poste de travail et VM", 20) +
      text(235, 588, "Accès logique sur B1 · ports à confirmer", 16);
    node("station", 510, 558, 201, 77);
    node("workvm", 769, 558, 201, 77);
    cable("b1", "station", "M948 304 V327 H1026 V523 H610 V558", "#1857aa", true);
    cable("b1", "workvm", "M968 304 V319 H1035 V537 H870 V558", "#1857aa", true);
  }
  function fit() {
    const width = frame.clientWidth;
    if (width < 3 || !w || !h) return;
    const min = w === 410 ? Math.min(390, width) : Math.min(w, w === 1040 ? 940 : 1080);
    let target =
      w === 410 ? Math.min(width, 470) : width >= 905 ? Math.min(width - 2, 1460) : Math.max(min, width);
    if (lab.classList.contains("big10") && width >= 905)
      target = Math.min(target, Math.max(900, ((innerHeight - 190) * w) / h));
    if (site === "overview")
      target = Math.min(
        width - 2,
        lab.classList.contains("big10") ? Math.max(250, ((innerHeight - 175) * w) / h) : 2200,
      );
    let widthPx = target * zoom;
    svg.style.width = widthPx + "px";
    svg.style.height = (widthPx * h) / w + "px";
    $("#fit10").textContent = zoom === 1 ? "Ajuster" : Math.round(zoom * 100) + " %";
  }
  function defaultHint() {
    hint.textContent =
      site === "overview"
        ? "Survole un équipement pour suivre ses liaisons. Clique pour ouvrir sa fiche."
        : site === "farm"
          ? "Survole une VM pour suivre son câble. Clique pour ouvrir sa fiche."
          : "Groupe 243 · Armoire 3 · Sélectionne un équipement ou un port ci-dessous.";
  }
  function highlight(ids) {
    const flow = svg.querySelector("#flow11");
    if (flow)
      flow.style.opacity = ids.length
        ? ids.some((k) => ["hap", "g1", "g2", "g3"].includes(k))
          ? "1"
          : ".08"
        : ".8";
    const bridge = svg.querySelector(".link11");
    if (bridge) bridge.classList.toggle("on11", ids.includes("dl") && ids.includes("swext"));

    all(".cable10").forEach((el) =>
      el.classList.toggle(
        "reverse10",
        el.dataset.b === ids[0] ||
          (ids.indexOf(el.dataset.b) < ids.indexOf(el.dataset.a) &&
            ids.length > 1 &&
            $("#sim10").dataset.busy === "yes"),
      ),
    );
    all(".device10").forEach((el) => {
      el.classList.toggle("hot10", ids.includes(el.dataset.id));
      el.classList.toggle("fade10", ids.length > 0 && !ids.includes(el.dataset.id));
    });
    all(".cable10").forEach((el) => {
      const { a, b } = el.dataset,
        lit = ids.includes(a) && ids.includes(b);
      el.classList.toggle("lit10", lit);
      el.classList.toggle("fade10", ids.length > 0 && !lit);
    });
  }
  const adjacent = (id) => edges.filter((e) => e.includes(id)).map((e) => e.find((x) => x !== id));
  function stop() {
    activeDemo++;
    highlight([]);
    defaultHint();
    $("#sim10").textContent = "▶ Animer un trajet";
  }
  function render() {
    stop();
    w = 0;
    nodes = [];
    edges = [];
    wire = cards = back = "";
    $("#zones10").hidden = site === "room";
    state.hidden = site !== "farm";
    $("#guide11").hidden = site !== "overview";
    all("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === site));
    all("[data-zone]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.zone === zone && site === "farm"),
    );
    if (site === "overview") overview();
    else if (site === "farm") farm();
    else room();
    $("#facts10").hidden = site !== "farm" || zone === "all";
    if (!$("#facts10").hidden) {
      const n = zones[zone],
        index = ["dmz", "lan", "ext"].indexOf(zone);
      const extra = [
        [
          "Services web",
          "Traefik et LAMP sont deux VM indépendantes. Le proxy doit encore être configuré pour acheminer les requêtes vers les sites.",
          "Nextcloud est prévu à la rentrée. Les trois instances Dolibarr restent à déployer.",
        ],
        [
          "Domaine et sauvegarde",
          "DC1 et DC2 assurent la réplication de l’annuaire. Le serveur de fichiers centralise les partages et les sauvegardes UrBackup.",
          "Le dernier test de TrueNAS vers DC1 a reçu 4 réponses sur 4 après réactivation de l’interface réseau.",
        ],
        [
          "Postes externes",
          "Le poste Windows 11 utilise 172.28.109.254 comme passerelle. L’interface red0 du pare-feu de la ferme possède sa propre adresse.",
          "Le serveur Ubuntu et le serveur DNS ont chacun leur liaison au switch EXT.",
        ],
      ][index];
      $("#facts10").innerHTML =
        "<small>" +
        n[0] +
        " · " +
        n[1] +
        "</small><h3>" +
        extra[0] +
        "</h3><p>" +
        extra[1] +
        "</p><p>" +
        extra[2] +
        "</p><strong>IPFire · " +
        n[4] +
        " · " +
        ip("fw", index) +
        "</strong>";
    }
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.innerHTML = back + wire + cards;
    fit();
    all(".device10").forEach((el) => {
      const id = el.dataset.id,
        d = devices[id];
      function enter() {
        if ($("#sim10").dataset.busy === "yes") return;
        const near = adjacent(id);
        highlight([id, ...near]);
        hint.textContent =
          d.name +
          " · " +
          states[d.state] +
          " · " +
          (near.length > 3
            ? near.length + " liaisons"
            : near.map((k) => devices[k].name).join(" / ") || "Aucune liaison visible");
      }
      function leave() {
        if ($("#sim10").dataset.busy !== "yes") {
          highlight([]);
          defaultHint();
        }
      }
      el.onpointerenter = el.onfocus = enter;
      el.onpointerleave = el.onblur = leave;
      el.onclick = () => edit(id);
      el.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          edit(id);
        }
      };
    });
    $("#sim10").dataset.busy = "no";
    const missing = list.filter((d) => d.z === "other");
    $("#readout10").innerHTML =
      site !== "room"
        ? `<strong>Proxmox VE 9.1.2 · pve13</strong> — ${list.filter((d) => d.vm).length} VM recensées, IPFire compris. Les adresses de test peuvent changer avec les baux DHCP. Les tracés illustrent les connexions, sans mesure de trafic en direct.
 ${missing.length ? '<div class="unknown10">Zone à confirmer ' + missing.map((d) => '<button data-open="' + d.id + '">' + d.name + "</button>").join("") + "</div>" : ""}`
        : "<strong>Salle C207 · Matériel physique</strong> — IPFire et R1 sont reliés par un lien routé. Deux trunks transportent les VLAN 1, 10, 20, 30 et 40. Les postes en pointillés illustrent les tests du guide.";
    $("#patch10").hidden = site === "farm";
    if (site !== "farm") patch();
    inventory();
    $("#compare11").hidden = site === "room";
    $("#rows11").innerHTML =
      "<table><thead><tr><th>Équipement</th><th>Dessin initial</th><th>Ferme 109</th></tr></thead><tbody>" +
      Object.entries(reference)
        .map(
          ([id, oct]) =>
            "<tr><td>" +
            titles[id] +
            "</td><td>10.0.205." +
            oct +
            "</td><td>" +
            (devices[id].addr[0] || "À confirmer") +
            "</td></tr>",
        )
        .join("") +
      "</tbody></table>";
    all(".unassigned11").forEach((el) => {
      el.onclick = () => edit(el.dataset.assign);
      el.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          edit(el.dataset.assign);
        }
      };
    });
    const bridge = svg.querySelector(".link11");
    if (bridge) {
      const light = () => {
        highlight(["dl", "swext"]);
        hint.textContent = "RJ45 · liaison physique intersalles · chemin IP non documenté";
      };
      bridge.onpointerenter = bridge.onfocus = () => {
        if ($("#sim10").dataset.busy !== "yes") light();
      };
      bridge.onpointerleave = bridge.onblur = () => {
        if ($("#sim10").dataset.busy !== "yes") {
          highlight([]);
          defaultHint();
        }
      };
      bridge.onclick = () => $("#sim10").click();
      bridge.onkeydown = (e) => {
        if ([" ", "Enter"].includes(e.key)) {
          e.preventDefault();
          bridge.onclick();
        }
      };
    }

    $("#ipStatus").textContent = "Modifications locales · télécharge une copie pour les conserver.";
  }
  const vlanPorts = ["13", "14 et 15", "16", "17", "18"],
    palette = ["#244e98", "#007861", "#7439a8", "#9c4c08", "#a92250"];
  function patch() {
    const index = vlans.indexOf(chosen);
    $("#patch10").innerHTML =
      `<h3>Ports d’accès · B1 et B2</h3><div class="labTabs">${vlans.map((v, i) => `<button data-vlan="${v}" style="--vc:${palette[i]}" aria-pressed="${v === chosen}">${v} · ${names[i]}</button>`).join("")}</div>
 <div class="jack10">${Array.from({ length: 24 }, (_, j) => {
   const k = [0, 1, 1, 2, 3, 4][j % 6];
   return `<button style="--vc:${palette[k]}" data-vlan="${vlans[k]}" aria-pressed="${k === index}" aria-label="Fa0/${j + 1}, VLAN ${vlans[k]}" title="Fa0/${j + 1} · ${names[k]}">${j + 1}</button>`;
 }).join("")}</div>
 <strong>VLAN ${chosen} · ${names[index]}</strong> — 10.0.${chosen}.0/24 · Passerelle ${ip("r1", index + 1)} · G0/0.${chosen}<br>Mes ports sur les deux switches : Fa0/${vlanPorts[index]}. Les quatre groupes de six ports suivent la même répartition. Gestion SSH sur le VLAN 1.<div class="blocks11"><span>Fa0/1–6 · Poste 1</span><span>Fa0/7–12 · Poste 2</span><strong>Fa0/13–18 · Hamed</strong><span>Fa0/19–24 · Libre</span></div>`;
  }
  function inventory() {
    const term = $("#query10").value.trim().toLowerCase();
    const found = list.filter((d) =>
      [d.name, d.vm, d.host, d.desc, zones[d.z][0], ...d.addr].join(" ").toLowerCase().includes(term),
    );
    $("#amount10").textContent = "· " + found.length + " / " + list.length;
    $("#results10").innerHTML =
      found
        .map(
          (d) =>
            `<button data-open="${d.id}"><small>${zones[d.z][0]} · ${d.legacy ? "Cible à confirmer" : states[d.state]}${d.vm ? " · " + d.vm : ""}</small><b>${d.name}</b>${d.addr.map((x) => x || "À compléter").join(" · ")}</button>`,
        )
        .join("") || "Aucune correspondance.";
  }
  const snap = () => Object.fromEntries(list.map((d) => [d.id, { addr: d.addr, z: d.z }]));
  function edit(id) {
    stop();
    $("#sim10").dataset.busy = "no";
    selected = id;
    const d = devices[id];
    if (nodes.includes(id)) highlight([id, ...adjacent(id)]);
    $("#netTitle").textContent = titles[id] || d.name;
    $("#netZone").textContent = zones[d.z][0] + " · " + (d.legacy ? "Cible à confirmer" : states[d.state]);
    $("#netFacts").textContent = d.vm ? "VM " + d.vm + " · " + d.host : zones[d.z][1] || "";
    $("#netDesc").textContent =
      d.desc + (reference[id] ? " IP du dessin initial uniquement : 10.0.205." + reference[id] + "." : "");
    const info = {
      b1: "Passerelle de gestion · " + ip("r1", 1),
      b2: "Passerelle de gestion · " + ip("r1", 1),
      r1: "Route par défaut via " + ip("ipf", 1),
      ipf: "Retour vers les VLAN via " + ip("r1"),
      fw: "DMZ /26 · LAN /26 · EXT /24",
    };
    let conn =
      d.z === "room" || d.z === "fw" || d.kind === "switch"
        ? adjacent(id)
        : d.z === "other"
          ? []
          : ["sw" + d.z];
    if ((d.z === "room" && site === "farm") || (d.z === "fw" && site === "room")) conn = [];
    if (d.z === "fw") conn = ["swdmz", "swlan", "swext"];
    $("#netLinks").textContent = [
      info[id] || "",
      d.z === "lan" && d.kind !== "switch"
        ? "LAN /26 · IPFire " + ip("fw", 1)
        : d.z === "dmz" && d.kind !== "switch"
          ? "DMZ /26 · IPFire " + ip("fw", 0)
          : d.z === "ext" && d.kind !== "switch"
            ? "EXT /24"
            : "",
      d.v ? "Passerelle de test · " + ip("r1", vlans.indexOf(d.v) + 1) : "",
      conn.length ? "Liaisons affichées · " + conn.map((k) => devices[k].name).join(", ") : "",
    ]
      .filter(Boolean)
      .join(" — ");
    $("#netFields").innerHTML =
      (d.move
        ? '<label>Switch de rattachement<select id="choose10">' +
          ["other", "dmz", "lan", "ext"]
            .map(
              (z) =>
                '<option value="' +
                z +
                '" ' +
                (d.z === z ? "selected" : "") +
                ">" +
                zones[z][0] +
                "</option>",
            )
            .join("") +
          "</select></label>"
        : "") +
      d.addr
        .map(
          (v, i) =>
            `<label>${d.labels[i]}<input value="${v}" placeholder="À compléter" inputmode="decimal" autocomplete="off"></label>`,
        )
        .join("");
    let back13 = $("#back13");
    if (!back13) {
      back13 = document.createElement("button");
      back13.type = "button";
      back13.id = "back13";
      $("#netDesc").after(back13);
    }
    const k13 = ateliers.fiches.findIndex((a) => a[3].split(" ").includes(id));
    back13.hidden = k13 < 0;
    if (k13 >= 0) {
      back13.textContent = "Atelier · " + ateliers.fiches[k13][0] + " →";
      back13.onclick = () => {
        dialog.close();
        ateliers.ouvrir(k13);
      };
    }
    $("#accept10").hidden = !d.addr.length;
    $("#netError").textContent = "";
    dialog.showModal();
  }
  dialog.onclose = () => {
    highlight([]);
    defaultHint();
  };
  $("#cancel10").onclick = $("#close10").onclick = () => dialog.close();
  $("#netForm").onsubmit = (e) => {
    e.preventDefault();
    const d = devices[selected],
      values = Array.from(dialog.querySelectorAll("input"), (i) => i.value.trim()),
      zoneNew = $("#choose10")?.value || d.z;
    const err = (t) => ($("#netError").textContent = t);
    if (!values.every(validIP))
      return err("Utilise quatre nombres de 0 à 255 séparés par des points, ou laisse le champ vide.");
    const used = values.filter(Boolean);
    if (new Set(used).size !== used.length) return err("Doublon entre deux interfaces.");
    const conflict = list.find(
      (o) => o !== d && o.addr.some((v) => used.includes(v)) && (d.z === "room") === (o.z === "room"),
    );
    if (conflict && d.state !== "test" && conflict.state !== "test")
      return err("Adresse déjà utilisée par " + conflict.name + ".");
    for (const [i, v] of values.entries()) {
      if (!v) continue;
      if (d.id === "station" || d.id === "workvm") {
        if (!vlans.some((n) => v.startsWith("10.0." + n + ".")) || [0, 255].includes(Number(v.split(".")[3])))
          return err("Utilise une adresse hôte des VLAN 1, 10, 20, 30 ou 40.");
      } else if (d.z === "room") {
        const prefix =
          {
            dl: "172.28.7",
            pc0: "172.28.7",
            ipf: i ? "192.168.3" : "172.28.7",
            r1: i ? "10.0." + vlans[i - 1] : "192.168.3",
            b1: "10.0.1",
            b2: "10.0.1",
          }[d.id] || "10.0." + d.v;
        if (!v.startsWith(prefix + ".") || [0, 255].includes(Number(v.split(".")[3])))
          return err("Utilise une adresse hôte du réseau " + prefix + ".0/24.");
      }
      const z = d.id === "fw" ? ["dmz", "lan", "ext"][i] : zoneNew;
      const host = Number(v.split(".")[3]);
      if (
        (z === "dmz" && (!v.startsWith("10.0.109.") || host < 1 || host > 62)) ||
        (z === "lan" && (!v.startsWith("10.0.109.") || host < 65 || host > 126)) ||
        (z === "ext" && (!v.startsWith("172.28.109.") || host < 1 || host > 254))
      )
        return err("Adresse hors plage pour " + zones[z][1] + ".");
    }
    d.addr = values;
    d.z = zoneNew;
    if (d.move && d.z !== "other" && site !== "overview") {
      site = "farm";
      zone = d.z;
      state.value = "";
      zoom = 1;
      frame.scrollTo(0, 0);
    }
    dialog.close();
    render();
    try {
      localStorage.setItem(storeKey, JSON.stringify(snap()));
      $("#ipStatus").textContent = "Modification enregistrée dans ce navigateur.";
    } catch {
      $("#ipStatus").textContent = "Stockage local indisponible. Télécharge ta copie.";
    }
  };

  $("#saveNet").onclick = () => exporterPortfolio(snap(), ateliers.captures);
  lab.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { zone: z, view, open, vlan } = b.dataset;
    if (open) edit(open);
    if (vlan) {
      chosen = Number(vlan);
      patch();
      $('#patch10 button[data-vlan="' + chosen + '"]').focus({ preventScroll: true });
    }
    if (view || z) {
      site = view || "farm";
      zone = z || (site === "farm" && small.matches ? "lan" : "all");
      zoom = 1;
      state.value = "";
      render();
      frame.scrollTo(0, 0);
    }
  });
  $("#query10").oninput = inventory;
  state.onchange = render;
  $("#minus10").onclick = () => {
    zoom = Math.max(0.5, zoom / (site === "overview" ? 1.5 : 1.2));
    fit();
  };
  $("#plus10").onclick = () => {
    zoom = Math.min(site === "overview" ? 7 : 2.5, zoom * (site === "overview" ? 1.5 : 1.2));
    fit();
  };
  $("#fit10").onclick = () => {
    zoom = 1;
    fit();
    frame.scrollTo(0, 0);
  };
  // La hauteur du schéma dépend de sa largeur. Éviter de recalculer sur ses propres changements de hauteur.
  let lastFrameWidth = -1,
    fitRequest = 0;
  function scheduleFit() {
    if (!fitRequest)
      fitRequest = requestAnimationFrame(() => {
        fitRequest = 0;
        fit();
      });
  }
  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width === lastFrameWidth) return;
    lastFrameWidth = width;
    scheduleFit();
  }).observe(frame);
  window.addEventListener("resize", () => {
    if (lab.classList.contains("big10")) scheduleFit();
  });
  function expand() {
    const big = lab.classList.toggle("big10");
    document.body.classList.toggle("expanded10", big);
    if (!big) requestAnimationFrame(() => lab.scrollIntoView({ behavior: "instant", block: "start" }));
    $("#enlarge10").textContent = big ? "Fermer ×" : "⛶ Agrandir";
    if (big) lab.scrollTop = 0;
    fit();
  }
  $("#enlarge10").onclick = expand;
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        (dialog.open || lab.classList.contains("big10")) &&
        ["Escape", "ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.stopImmediatePropagation();
        if (e.key === "Escape" && !dialog.open) expand();
      }
    },
    true,
  );
  $("#sim10").onclick = async () => {
    const b = $("#sim10");
    if (b.dataset.busy === "yes") {
      stop();
      b.dataset.busy = "no";
      return;
    }
    if (state.value) {
      state.value = "";
      render();
    }
    let [path, label] =
      site === "overview"
        ? [["swext", "dl"], "Liaison RJ45 · trajet physique indicatif"]
        : site === "room"
          ? [["rh", "b2", "b1", "r1", "ipf", "dl"], "Exemple · sortie du VLAN 10"]
          : zone === "dmz"
            ? [["proxy", "swdmz", "lamp"], "Trajet cible · routage à finaliser"]
            : zone === "ext"
              ? [["wext", "swext", "fw"], "Exemple · accès à red0"]
              : zone === "lan"
                ? [["nas", "swlan", "dc"], "Ping observé · 4 réponses sur 4"]
                : [["wext", "swext", "fw", "swdmz", "proxy"], "Simulation · accès au proxy"];
    const token = ++activeDemo;
    b.textContent = "■ Arrêter";
    b.dataset.busy = "yes";
    for (let i = 0; i < path.length; i++) {
      if (token !== activeDemo) return;
      highlight(path.slice(0, i + 1));
      hint.textContent = label + " · " + (i + 1) + "/" + path.length + " · " + devices[path[i]].name;
      const el = svg.querySelector('[data-id="' + path[i] + '"]'),
        r = el.getBoundingClientRect(),
        p = frame.getBoundingClientRect();
      if (r.left < p.left || r.right > p.right || r.top < p.top || r.bottom > p.bottom)
        frame.scrollBy({
          top: r.top - p.top + (r.height - p.height) / 2,
          left: r.left - p.left + (r.width - p.width) / 2,
          behavior:
            document.body.matches(".quiet9,.wall7") || matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
        });
      await new Promise((resolve) => setTimeout(resolve, i === path.length - 1 ? 2000 : 1050));
    }
    if (token === activeDemo) {
      stop();
      b.dataset.busy = "no";
    }
  };
  render();

  function afficherVue(view, z, v) {
    site = view;
    zone = z;
    state.value = "";
    zoom = 1;
    if (v) chosen = v;
    render();
    frame.scrollTo(0, 0);
  }
  return { dialog, edit, titles, ip, reference, vlanPorts, afficherVue };
})();
