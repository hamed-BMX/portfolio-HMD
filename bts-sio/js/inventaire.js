// Équipements, adresses et réseaux de la ferme Proxmox et de la salle C207.
const inventaire = (() => {
  const seed = window.donneesPortfolio?.adresses || {};
  const storeKey = "hamed-infra10-" + JSON.stringify(seed);
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storeKey) || "{}") || {};
  } catch {}
  const states = { ok: "En place", wip: "En cours", plan: "Prévu", test: "Exemple", opt: "À confirmer" };
  const colors = { ok: "#008657", wip: "#b15b00", plan: "#667085", test: "#7354bb", opt: "#69748c" };
  const zones = {
    dmz: ["DMZ", "10.0.109.0/26", "#a54e08", "#fff5e3", "orange0"],
    lan: ["LAN", "10.0.109.64/26", "#007359", "#e5faf3", "green0"],
    ext: ["EXT", "172.28.109.0/24", "#b12947", "#fff0f3", "red0"],
    fw: ["Ferme Proxmox", "", "#1049bd", "#e7f0ff"],
    room: ["C207 · Armoire 3", "", "#124aae", "#e8f2ff"],
    other: ["Zone à confirmer", "", "#506078", "#edf1f8"],
  };
  const validIP = (v) =>
    typeof v === "string" &&
    (!v ||
      (v.split(".").length === 4 &&
        v.split(".").every((o) => /^(0|[1-9]\d{0,2})$/.test(o) && Number(o) < 256)));
  const devices = {},
    list = [],
    vlans = [1, 10, 20, 30, 40],
    names = ["Default", "RH", "COMPTA", "Wi-Fi", "VoIP"];
  function add(id, z, name, ip, desc, kind = "server", state = "ok", vm = "", host = "", labels = []) {
    const initial = Array.isArray(ip) ? ip : [ip];
    let user = saved[id] || seed[id] || {};
    const addr = [user.addr, initial].find(
      (a) => Array.isArray(a) && a.length === initial.length && a.every(validIP),
    );
    const actual = z === "other" && ["lan", "dmz", "ext"].includes(user.z) ? user.z : z;
    const d = {
      id,
      name,
      desc,
      kind,
      state,
      vm,
      host,
      addr,
      z: actual,
      move: z === "other",
      labels: labels.length ? labels : ["Adresse IPv4"],
      initial,
    };
    devices[id] = d;
    list.push(d);
  }
  add(
    "fw",
    "fw",
    "IPFire · Ferme",
    ["10.0.109.1", "10.0.109.65", "172.28.109.253"],
    "IPFire 2.29 assure le filtrage entre les trois segments. Chaque interface rejoint le commutateur de sa zone.",
    "shield",
    "ok",
    "109005",
    "IP-FIRE",
    ["orange0 · DMZ /26", "green0 · LAN /26", "red0 · EXT /24"],
  );
  for (const z of ["dmz", "lan", "ext"])
    add(
      "sw" + z,
      z,
      "Switch " + zones[z][0],
      [],
      "Commutateur virtuel de la zone. Chaque machine possède sa propre liaison au switch.",
      "switch",
    );
  add(
    "lamp",
    "dmz",
    "LAMP · GSB",
    "10.0.109.6",
    "Serveur Web multisite. Création de la VM, hébergement de plusieurs sites et sécurisation déclarés terminés dans ProjeQtOr. Nom d’hôte observé : MHD-Deb13-Lamp.",
    "web",
    "ok",
    "109031",
    "MHD-D12-LAMP",
  );
  add(
    "proxy",
    "dmz",
    "Traefik",
    "10.0.109.9",
    "Reverse proxy Debian 13. Le service systemd, la PKI locale et le certificat SAN sont en place. Le routage et les middlewares restent à finaliser.",
    "shield",
    "wip",
    "109010",
    "MHD-Deb13-SRV-PROXY",
  );
  add(
    "ubdmz",
    "dmz",
    "Ubuntu DMZ",
    "",
    "VM visible dans Proxmox. Le nom indique la DMZ, sans adresse lisible sur la capture.",
    "server",
    "ok",
    "109003",
    "MHD-Ubuntu-DMZ",
  );
  add(
    "next",
    "dmz",
    "Nextcloud",
    "",
    "Installation prévue à la rentrée pour le partage de fichiers.",
    "cloud",
    "plan",
  );
  for (let i = 1; i <= 3; i++)
    add(
      "g" + i,
      "dmz",
      "Dolibarr " + i,
      "",
      "Instance GSB prévue en DMZ. Le déploiement de Dolibarr n’a pas encore commencé.",
      "web",
      "plan",
    );
  add(
    "dc",
    "lan",
    "DC1 · AD DS",
    "10.0.109.67",
    "Contrôleur principal MHD-WS25-DC1. AD DS, DNS, unités d’organisation, comptes, groupes, GPO, audit, redirections et mappages. Carte net0 sur le pont vmbr2109.",
    "server",
    "ok",
    "109000",
    "MHD-WS25-CLONE-DC1",
  );
  add(
    "dc2",
    "lan",
    "DC2 · Réplica",
    "10.0.109.66",
    "Second contrôleur de domaine. Déploiement, promotion et réplication Active Directory terminés dans ProjeQtOr.",
    "server",
    "ok",
    "109008",
    "MHD-DC2-REDONDANT",
  );
  add(
    "files",
    "lan",
    "Fichiers",
    "10.0.109.68",
    "Serveur de fichiers intégré au domaine. Partages, permissions NTFS, profils itinérants et sauvegardes planifiées avec UrBackup.",
    "disk",
    "ok",
    "109007",
    "MHD-WS-ServerFichier",
  );
  add(
    "nas",
    "lan",
    "TrueNAS",
    "10.0.109.70",
    "Stockage ZFS, datasets, partages SMB et isolation réseau planifiée sur ens18. Après réactivation, les quatre requêtes ICMP vers DC1 ont reçu une réponse.",
    "disk",
    "ok",
    "109009",
    "MHD-SRV-TRUENAS",
  );
  add(
    "glpi",
    "lan",
    "GLPI",
    "10.0.109.71",
    "VM Debian 13 dédiée à GLPI. La capture montre des réponses de la passerelle LAN et de 8.8.8.8.",
    "server",
    "ok",
    "109012",
    "MHD-Deb13-LAN-SRV-GLPI",
  );
  add(
    "ssh",
    "lan",
    "Ubuntu SSH",
    "10.0.109.105",
    "Serveur SSH. Le bail DHCP passe de 10.0.109.100 à 10.0.109.105 sur les deux relevés. La dernière valeur est affichée.",
    "term",
    "ok",
    "109033",
    "MHD-UBUNTUSRV-SHH",
  );
  add(
    "win",
    "lan",
    "Windows 11",
    "10.0.109.102",
    "Poste de test Windows 11. Suffixe DNS GSBHM.local.",
    "pc",
    "ok",
    "109001",
    "MHD-W11-LAN-TEST",
  );
  add(
    "dhcptest",
    "lan",
    "Test DHCP",
    "10.0.109.103",
    "Poste client Windows 11 dédié aux tests DHCP. Suffixe DNS GSBHM.local.",
    "pc",
    "ok",
    "109006",
    "MHD-W11-Test-DHCP",
  );
  add(
    "ubu",
    "lan",
    "Client Ubuntu",
    "10.0.109.106",
    "Client Ubuntu en DHCP sur ens18. Adresse dynamique relevée sur la capture.",
    "pc",
    "ok",
    "109034",
    "MHD-UBUNTU-Client",
  );
  add(
    "wext",
    "ext",
    "Windows 11",
    "172.28.109.10",
    "Poste externe de test. Passerelle observée 172.28.109.254, distincte de l’interface rouge d’IPFire.",
    "pc",
    "ok",
    "109002",
    "MHD-WIN11-Ext",
  );
  add(
    "u24",
    "ext",
    "Ubuntu 24.04",
    "172.28.109.21",
    "Serveur ubuntu2404, interface ens18. PHP 8.3 CLI visible sur la console.",
    "server",
    "ok",
    "262",
    "hamed-moctar-serveur-sisr",
  );
  add(
    "dns",
    "ext",
    "DNS 1",
    "172.28.109.231",
    "Serveur DNS externe dns1-MHD. Les deux captures concernent la même VM.",
    "web",
    "ok",
    "1090033",
    "MHD-D10-srvdns1",
  );
  for (const [id, n, h] of [
    ["10900", "Clone DC", "MHD-W25-CLONE-DC"],
    ["10911", "iTop", "MHD-DEBIAN-Itop"],
    ["109011", "iTop", "MHD-DEBIAN-Itop"],
  ])
    add(
      "vm" + id,
      "other",
      n + " · " + id,
      "",
      "VM repérée dans l’inventaire Proxmox. La capture ne précise ni le bridge ni l’adresse. Sélectionne sa zone pour la relier à son switch.",
      "server",
      "opt",
      id,
      h,
    );
  for (const [id, n, z] of [
    ["hap", "HAProxy", "dmz"],
    ["vmt", "W11 DMZ", "dmz"],
    ["db", "BDD Dolibarr", "lan"],
    ["waz", "Wazuh", "lan"],
    ["sup", "Supervision", "lan"],
    ["tel", "Téléphonie", "lan"],
    ["wds", "WDS / MDT", "lan"],
    ["dhcp", "DHCP 2", "lan"],
    ["deb", "Debian 12", "lan"],
    ["debx", "Debian 12", "ext"],
  ]) {
    add(
      id,
      z,
      n,
      "",
      "Élément du schéma cible initial. Aucune VM correspondante identifiée dans les relevés actuels.",
      "server",
      "plan",
    );
    devices[id].legacy = true;
  }
  add(
    "dl",
    "room",
    "Switch D-Link",
    "",
    "Commutateur de salle du réseau rouge 172.28.7.0/24. Il dessert le PC et la carte red0 de l’IPFire physique.",
    "switch",
  );
  add("pc0", "room", "PC de salle", "", "Poste du réseau rouge relié au D-Link. Adresse non fournie.", "pc");
  add(
    "ipf",
    "room",
    "IPFire · 243",
    ["172.28.7.243", "192.168.3.243"],
    "Pare-feu physique du groupe 243. Le guide indique des routes de retour vers les cinq VLAN via R1. Le guide prévoit de vérifier le filtrage, le NAT et la résolution DNS pour la sortie vers le réseau rouge.",
    "shield",
    "ok",
    "",
    "",
    ["red0 · Rouge /24", "green0 · Liaison /24"],
  );
  add(
    "r1",
    "room",
    "Cisco R1",
    ["192.168.3.254", ...vlans.map((v) => "10.0." + v + ".254")],
    "Routage inter-VLAN sur les sous-interfaces 802.1Q de G0/0. Route par défaut vers la carte verte d’IPFire. Administration SSH sur le VLAN par défaut.",
    "router",
    "ok",
    "",
    "",
    ["G0/1 · Liaison /24", ...vlans.map((v, i) => "G0/0." + v + " · " + names[i] + " /24")],
  );
  for (const i of [1, 2])
    add(
      "b" + i,
      "room",
      "Switch B" + i,
      "10.0.1." + (i + 1),
      "Administration SSH sur VLAN 1. Ports Fa0/1 à 24 en accès. Gi0/1 en trunk interswitch. " +
        (i === 1 ? "Gi0/2 en trunk vers G0/0 de R1." : "Gi0/2 inutilisé."),
      "switch",
      "ok",
      "",
      "",
      ["Administration · VLAN 1 /24"],
    );
  for (const [id, name, v, k, port] of [
    ["rh", "PC RH", 10, "pc", "14 ou 15"],
    ["acc", "PC compta", 20, "pc", "16"],
    ["wifi", "Borne Wi-Fi", 30, "wifi", "17"],
    ["phone", "Téléphone IP", 40, "phone", "18"],
  ]) {
    add(
      id,
      "room",
      name,
      "10.0." + v + ".30",
      "Exemple de test statique proposé pour Hamed sur Fa0/" +
        port +
        " de B1 ou B2. Le même poste peut être déplacé entre les VLAN. DNS de test 8.8.8.8.",
      "" + k,
      "test",
      "",
      "",
      ["VLAN " + v + " /24 · exemple"],
    );
    devices[id].v = v;
  }

  return { devices, zones, states, colors, add, list, vlans, names, validIP, storeKey };
})();
