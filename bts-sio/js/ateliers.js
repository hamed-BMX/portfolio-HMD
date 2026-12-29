// Fiches SISR et captures ajoutées dans le navigateur.
const ateliers = (() => {
  const $ = (s) => document.querySelector(s);
  const { devices } = inventaire;
  const { edit } = reseau;
  const pics13 = window.donneesPortfolio?.captures || {};
  const workshops13 = [
    [
      "Active Directory redondant",
      "Windows Server 2025 · AD DS · DNS",
      0,
      "dc dc2 win",
      "Assurer la continuité de l’annuaire avec deux contrôleurs de domaine.",
      "J’ai créé les unités d’organisation, les comptes et les groupes, puis configuré les GPO et l’audit. J’ai promu le second contrôleur pour répliquer l’annuaire.",
      "Deux contrôleurs dans le LAN",
      "DC1   10.0.109.67/26   VM 109000\nDC2   10.0.109.66/26   VM 109008\nPasserelle commune     10.0.109.65",
      "Les consoles confirment les deux adresses. La tâche 59 indique que la promotion et la réplication sont terminées. Un test de bascule apporterait une validation supplémentaire.",
      "Gérer le patrimoine informatique",
      "24 Création de la VM|26 Unités d’organisation et profils|56 Installation AD DS et DNS|29 Utilisateurs et groupes|30 Paramétrage des GPO|57 Stratégie d’audit et sécurité|64 Redirection et mappages|58 Déploiement de DC2|59 Promotion et réplication AD",
    ],
    [
      "Fichiers et droits d’accès",
      "Windows Server · NTFS · SMB",
      0,
      "files dc win",
      "Centraliser les dossiers de travail et attribuer des droits adaptés aux groupes.",
      "J’ai joint le serveur au domaine, configuré les partages et les autorisations NTFS, puis mis en place les profils itinérants.",
      "Serveur de fichiers du domaine",
      "MHD-WS-ServerFichier    VM 109007\nIPv4       10.0.109.68\nMasque     255.255.255.192\nPasserelle 10.0.109.65",
      "La console confirme l’adressage. Pour démontrer les droits NTFS, il reste utile de comparer un accès autorisé et un accès refusé avec deux comptes de test.",
      "Mettre à disposition des utilisateurs un service informatique",
      "48 Création de la VM|55 Partages et droits NTFS|54 Rôle fichiers et jonction au domaine|65 Profils itinérants",
    ],
    [
      "Sauvegardes et stockage",
      "TrueNAS · ZFS · UrBackup",
      0,
      "nas files dc",
      "Isoler le stockage de sauvegarde tout en permettant les échanges planifiés.",
      "J’ai préparé le pool ZFS, les datasets et les droits SMB, puis planifié les sauvegardes avec UrBackup et l’isolation de l’interface réseau.",
      "TrueNAS vers DC1",
      "TrueNAS  10.0.109.70/26   ens18\nDC1      10.0.109.67\n4 paquets envoyés · 4 reçus\n0 % de perte · moyenne 0,706 ms",
      "Après la réactivation d’ens18, DC1 a répondu aux quatre requêtes ICMP. Ce test valide la connectivité au moment du relevé. Pour vérifier la sauvegarde, il faut aussi restaurer un fichier et contrôler son intégrité.",
      "Gérer le patrimoine informatique",
      "68 Installation d’UrBackup|102 Planification et synchronisation des sauvegardes|97 Création de la VM TrueNAS|98 Pool ZFS et datasets|99 Partage SMB et droits|101 Isolation réseau planifiée",
    ],
    [
      "Segmentation de la baie 3",
      "Cisco · VLAN · IPFire",
      0,
      "r1 b1 b2 ipf",
      "Séparer les usages sur les deux commutateurs de la salle C207.",
      "Dans le groupe 243, nous avons configuré les VLAN et les trunks sur B1 et B2, le routage inter-VLAN sur R1 et les routes de retour sur IPFire. Mes ports vont de 13 à 18 sur chaque switch.",
      "Plan de câblage de la salle C207",
      "B1 et B2   Fa0/13       VLAN 1\n           Fa0/14–15    VLAN 10 · RH\n           Fa0/16       VLAN 20 · Compta\n           Fa0/17       VLAN 30 · Wi-Fi\n           Fa0/18       VLAN 40 · VoIP",
      "Le guide décrit le câblage et les cinq passerelles. Le suivi indique les tâches terminées. Un relevé des ports sur B1 et B2 permettrait de comparer le plan et la configuration active.",
      "Travailler en mode projet",
      "146 Étude du sujet et du schéma|147 Plan d’adressage et VLAN|148 Réinitialisation des équipements|149 R1 et routage inter-VLAN|150 VLAN et trunks sur B1 et B2|151 Zones, routes et filtrage IPFire|152 Administration SSH",
    ],
    [
      "Hébergement Web GSB",
      "Debian · LAMP · Apache",
      0,
      "lamp fw proxy",
      "Héberger plusieurs sites sur une seule VM dans la DMZ.",
      "J’ai créé la VM LAMP et préparé les espaces des sites. Le suivi distingue l’hébergement multisite et la sécurisation des sites Web.",
      "Arborescence Web et adressage",
      "VM 109031    MHD-D12-LAMP\nHôte         MHD-Deb13-Lamp\nens18        10.0.109.6/26\n/var/www     html  site2  site3",
      "Les trois répertoires sont visibles. La capture ne montre pas de réponse HTTP ou HTTPS de chaque site. Le projet Web global reste en cours dans ProjeQtOr.",
      "Développer la présence en ligne de l’organisation",
      "153 Création de la VM|154 Hébergement multisite|155 Sécurisation des sites Web",
    ],
    [
      "Reverse proxy Traefik",
      "Debian 13 · Traefik · PKI",
      1,
      "proxy lamp fw",
      "Centraliser l’accès HTTPS aux sites hébergés dans la DMZ.",
      "J’ai installé Traefik comme service systemd et préparé une PKI locale avec un certificat SAN. Le routage et les middlewares restent à configurer.",
      "Point d’entrée de la DMZ",
      "VM 109010    MHD-Deb13-SRV-PROXY\nens18        10.0.109.9/26\nTâche 183    PKI et certificat · 100 %\nTâche 184    Routage et middlewares · 0 %",
      "L’interface est adressée dans la DMZ. Je dois encore vérifier le routage de chaque nom de site et le certificat présenté au client.",
      "Travailler en mode projet",
      "181 Création de la VM|182 Installation et service systemd|183 PKI locale et certificat SAN|184 Routage et middlewares",
    ],
    [
      "Gestion de parc GLPI",
      "Debian 13 · GLPI",
      2,
      "glpi fw",
      "Préparer un serveur de gestion de parc sur le réseau interne.",
      "J’ai configuré le réseau de la VM Debian et vérifié la connectivité depuis le LAN.",
      "Connectivité de la VM GLPI",
      "VM 109012   10.0.109.71/26\n10.0.109.65   7 réponses sur 7\n8.8.8.8       3 réponses sur 3",
      "La VM atteint sa passerelle et une adresse externe. Les fonctions d’inventaire et de gestion des tickets restent à documenter.",
      "Gérer le patrimoine informatique",
      "",
    ],
    [
      "Administration distante",
      "Ubuntu · SSH · DHCP",
      2,
      "ssh ubu",
      "Préparer une connexion d’administration entre deux VM Ubuntu du LAN.",
      "J’ai relevé les adresses dynamiques du serveur et du client et observé le message d’accueil de la session distante.",
      "Deux baux DHCP observés",
      "Serveur  10.0.109.100 puis 10.0.109.105\nClient   10.0.109.106/26\nSession  Broken pipe",
      "La console du client montre une interruption de session. Le bail a changé entre deux relevés, mais la cause de la déconnexion reste à établir.",
      "Répondre aux incidents et aux demandes d’assistance et d’évolution",
      "",
    ],
    [
      "Cloud privé Nextcloud",
      "Nextcloud · DMZ",
      3,
      "next fw",
      "Proposer un espace de partage de fichiers.",
      "Le déploiement est prévu à la rentrée. La prochaine étape sera de préparer la VM et de définir les droits d’accès.",
      "Validation prévue",
      "Zone cible    DMZ\nIPv4          à confirmer",
      "Après installation, tester la connexion, le partage et le refus d’accès pour un compte sans autorisation.",
      "Mettre à disposition des utilisateurs un service informatique",
      "",
    ],
    [
      "Répartition de charge",
      "HAProxy · Dolibarr · GSB",
      3,
      "hap g1 g2 g3 db",
      "Répartir les requêtes entre trois instances Dolibarr.",
      "Le schéma cible prévoit HAProxy et trois serveurs applicatifs en DMZ, avec la base de données dans le LAN. Le déploiement reste à faire.",
      "Architecture prévue",
      "DMZ    HAProxy et 3 instances Dolibarr\nLAN    Base de données\nIPv4   à confirmer",
      "Une fois les instances installées, vérifier la distribution des requêtes et le comportement en cas d’indisponibilité d’un serveur.",
      "Mettre à disposition des utilisateurs un service informatique",
      "",
    ],
  ];
  const modal13 = $("#detail13"),
    work13 = $("#work13"),
    pane13 = $("#body13"),
    states13 = ["Réalisé", "En cours", "À documenter", "Prévu"];
  const marks13 = [
    "M3 4h18v6H3zM3 14h18v6H3zM6 7h3m-3 10h3",
    "M2 5h8l2 3h10v12H2zM2 11h20",
    "M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0",
    "M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4",
    "M2 4h20v16H2zM2 9h20M6 6.5h2M11 13l-2 2 2 2m3-4 2 2-2 2",
    "M12 2l9 3q0 13-9 17Q3 18 3 5ZM8 12l3 3 5-6",
    "M2 4h20v13H2zM12 17v4M7 21h10",
    "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
    "M6 18a5 5 0 1 1 0-10 7 7 0 0 1 13 3 3.5 3.5 0 0 1 0 7Z",
    "M12 3v6M4 13V9h16v4M12 9v4M1 14h6v6H1zM9 14h6v6H9zM17 14h6v6h-6z",
  ];
  const num13 = (i) => String(i + 1).padStart(2, "0");
  const glyph13 = (i) =>
    '<svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    marks13[i] +
    '"/></svg>';
  const tag13 = (i) => '<span class="tag13 st' + i + '">' + states13[i] + "</span>";
  const tasks13 = (a) => (a[10] ? a[10].split("|") : []);
  const dates13 = ["Sept. – oct.", "Sept. – oct.", "Sept. – oct.", "07/12", "07/12", "17/12"];
  let active13 = 0,
    modeIndex13 = 0;
  function mode13(n) {
    modeIndex13 = n;
    document.querySelectorAll("#modes13 button").forEach((b, i) => b.setAttribute("aria-pressed", n === i));
    let view = "";
    if (n === 0) {
      view =
        '<p class="note13">Du LAN de la ferme Proxmox à la baie Cisco de la salle C207, chaque fiche relie un besoin aux équipements et aux tests.</p><div class="cards13">' +
        workshops13
          .map(
            ([name, tech, st], i) =>
              `<button data-work13="${i}" style="--n:${i}"><span class="top13"><i>${glyph13(i)}</i>${tag13(st)}</span><strong>${name}</strong><span>${tech}</span><b>Atelier ${num13(i)} →</b></button>`,
          )
          .join("") +
        "</div>";
    } else if (n === 1) {
      view =
        '<p class="note13">Extraits retranscrits à partir des consoles et du guide de la baie 3. Les adresses correspondent aux relevés d’origine.</p><div class="proofs13">' +
        workshops13
          .slice(0, 8)
          .map(
            (a, i) =>
              `<button data-work13="${i}"><small>${num13(i)} / ${a[0]}</small><strong>${a[6]}</strong><code>${a[7]}</code><b>Lire l’analyse →</b></button>`,
          )
          .join("") +
        "</div>";
    } else {
      view =
        '<p class="note13">ProjeQtOr · Tâches lisibles sur les captures. Les barres comptent les tâches terminées sur ce relevé partiel. Les dates correspondent aux fins planifiées.</p><div class="plan13">' +
        workshops13
          .slice(0, 6)
          .map((a, i) => {
            const total = tasks13(a).length,
              done = total - (i === 5 ? 1 : 0);
            return `<button data-work13="${i}"><strong>${a[0]}</strong><span>${dates13[i]}</span><i><em style="width:${(100 * done) / total}%"></em></i><b>${done} / ${total}</b><span>Voir les tâches →</span></button>`;
          })
          .join("") +
        '</div><p class="note13">Le projet Web GSB est encore en cours. Les trois tâches Web visibles sont terminées. Le routage Traefik et les middlewares restent à faire.</p>';
    }
    work13.innerHTML = view;
  }
  function show13(i) {
    const a = workshops13[i];
    active13 = i;
    $("#heading13").textContent = a[0];
    $("#num13").textContent = "ATELIER " + num13(i) + "  /  " + states13[a[2]].toUpperCase();
    const steps = tasks13(a);
    const journal = steps.length
      ? `<details class="tasks13" ${modeIndex13 === 2 ? "open" : ""}><summary>ProjeQtOr · ${steps.length} tâches relevées</summary>${steps.map((t) => `<div><small>#${t.split(" ")[0]}</small><span>${t.substring(t.indexOf(" ") + 1)}</span><b>${t.startsWith("184 ") ? "0 %" : "100 %"}</b></div>`).join("")}</details>`
      : "";
    pane13.innerHTML = `<p class="goal13">${a[4]}</p><p>${a[5]}</p>
 ${modeIndex13 === 2 ? journal : ""}
 <div class="evi13"><small>${i > 7 ? "PLAN DE TEST" : i === 3 ? "GUIDE · GROUPE 243" : "RELEVÉ RETRANSCRIT"}</small><h3>${a[6]}</h3><pre>${a[7]}</pre></div>
 <p>${a[8]}</p>
 <p class="skill13"><strong>${i > 7 ? "Compétence visée" : "Compétence mobilisée"}</strong>${a[9] || ""}</p>
 <div class="dev13">${a[3]
   .split(" ")
   .map((id) => `<button data-equipment13="${id}">${devices[id].name} →</button>`)
   .join("")}</div>
 ${modeIndex13 === 2 ? "" : journal}
 <div id="gallery13"></div>
 <details class="tasks13"><summary>Joindre mes captures</summary>
 <p>Choisis des images PNG, JPEG ou WebP après avoir masqué les données sensibles. Elles restent dans cet onglet. Télécharge une copie pour les conserver avec les adresses du schéma.</p>
 <input id="load13" type="file" accept="image/png,image/jpeg,image/webp" multiple aria-label="Choisir les captures de cet atelier"><p id="fileStatus13" role="status"></p><button id="export13">Télécharger ma copie HTML</button></details>
 <div class="move13"><button data-work13="${(i + 9) % 10}">← Précédent</button><button data-work13="${(i + 1) % 10}">Suivant →</button></div>`;
    gallery13();
    $("#export13").onclick = () => $("#saveNet").click();
    $("#load13").onchange = async (e) => {
      const input = e.target,
        info = $("#fileStatus13");
      input.disabled = true;
      $("#export13").disabled = true;
      let skipped = 0,
        added = 0;
      for (const f of input.files) {
        if (!["image/png", "image/jpeg", "image/webp"].includes(f.type) || f.size > 8 * 1024 * 1024) {
          skipped++;
          continue;
        }
        try {
          const src = await new Promise((ok, fail) => {
            const reader = new FileReader();
            reader.onload = () => ok(reader.result);
            reader.onerror = fail;
            reader.readAsDataURL(f);
          });
          const test = new Image();
          test.src = src;
          await test.decode();
          (pics13[i] ??= []).push(src);
          added++;
        } catch {
          skipped++;
        }
      }
      if (active13 === i) gallery13();
      info.textContent =
        added +
        " image(s) ajoutée(s). " +
        (skipped
          ? skipped + " refusée(s). Utilise des images valides de 8 Mo maximum."
          : "Pense à télécharger ta copie.");
      input.value = "";
      input.disabled = false;
      const exportBtn = input.parentNode.querySelector("#export13");
      exportBtn.disabled = false;
    };
    if (!modal13.open) modal13.showModal();
    $("#exit13").focus({ preventScroll: true });
    modal13.scrollTop = 0;
    pane13.scrollTop = 0;
  }
  function gallery13() {
    const gallery = $("#gallery13");
    gallery.replaceChildren();
    (pics13[active13] || []).forEach((src, i) => {
      const item = document.createElement("div"),
        image = new Image(),
        remove = document.createElement("button"),
        enlarge = document.createElement("button");
      image.alt = "Capture " + (i + 1) + " · " + workshops13[active13][0];
      image.src = src;
      remove.textContent = "Retirer la capture";
      remove.onclick = () => {
        pics13[active13].splice(i, 1);
        gallery13();
      };
      enlarge.textContent = "Agrandir";
      enlarge.onclick = () => {
        enlarge.textContent = item.classList.toggle("zoom13") ? "Réduire" : "Agrandir";
      };
      const viewport = document.createElement("div");
      viewport.append(image);
      item.append(viewport, enlarge, remove);
      gallery.append(item);
    });
  }
  $("#exit13").onclick = () => modal13.close();
  modal13.onclick = (e) => {
    if (e.target === modal13) {
      const r = modal13.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal13.close();
    }
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode13],[data-work13],[data-equipment13]");
    if (!b) return;
    if (b.dataset.mode13 != null) mode13(+b.dataset.mode13);
    if (b.dataset.work13 != null) show13(+b.dataset.work13);
    if (b.dataset.equipment13) {
      modal13.close();
      edit(b.dataset.equipment13);
    }
  });
  mode13(0);

  return { fiches: workshops13, ouvrir: show13, mode: mode13, captures: pics13 };
})();
