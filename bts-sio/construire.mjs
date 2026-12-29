// Reconstruit la page et son modèle de téléchargement avec Node.js 18 ou plus récent.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const lire = (nom) => readFileSync(nom, "utf8").trim();
const pages = [
  "navigation",
  "accueil",
  "ateliers",
  "competences",
  "experiences",
  "formation",
  "certifications",
  "situations",
  "infrastructure",
  "veille",
  "grille",
  "contact",
  "pied-de-page",
  "assistant",
  "presentation",
  "detail-certifications",
];
const styles = [
  "vendor/bootstrap.min.css",
  ...[
    "base",
    "projection",
    "infrastructure",
    "interface",
    "assistant",
    "accueil-ateliers",
    "certifications",
    "details",
  ].map((n) => "css/" + n + ".css"),
];
const scripts = [
  "accueil",
  "grille",
  "export",
  "inventaire",
  "infrastructure",
  "ateliers",
  "assistant",
  "animations",
  "navigation",
  "rubriques",
  "certifications",
].map((n) => "js/" + n + ".js");
const contenu = pages
  .map((n) => "<!-- pages/" + n + ".html -->\n" + lire("pages/" + n + ".html"))
  .join("\n\n");
function assembler(autonome) {
  const feuilles = styles.map((f) =>
    autonome ? "<style>\n" + lire(f) + "\n</style>" : '<link rel="stylesheet" href="' + f + '">',
  );
  const code = scripts.map((f) =>
    autonome ? "<script>\n" + lire(f) + "\n</script>" : '<script src="' + f + '"></script>',
  );
  if (autonome)
    code.unshift('<script>window.modelePortfolio="@@MODELE@@";window.donneesPortfolio=@@DONNEES@@;</script>');
  const parties = [
    '<!doctype html>', '<html lang="fr">', '<head>', lire("pages/entete.html"),
    ...feuilles,
    "</head>",
    "<body>",
    contenu,
    ...code,
    "</body>",
    "</html>",
  ];
  return parties.join("\n") + "\n";
}
writeFileSync("index.html", assembler(false));
// L'export est autonome et conserve les fichiers nécessaires à un nouvel export.
let modele = assembler(true);
const types = {
  png: "image/png",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
for (const dossier of ["images", "documents"]) {
  for (const nom of readdirSync(dossier)) {
    const chemin = dossier + "/" + nom;
    if (!modele.includes(chemin)) continue;
    const mime = types[nom.split(".").pop()];
    if (!mime) throw new Error("Type de fichier inconnu " + chemin);
    const data = readFileSync(chemin).toString("base64");
    modele = modele.replaceAll(chemin, () => "data:" + mime + ";base64," + data);
  }
}
const archive = gzipSync(modele, { level: 9 }).toString("base64");
mkdirSync("export", { recursive: true });
writeFileSync(
  "export/modele.js",
  '// Généré par construire.mjs\nwindow.modelePortfolio="' + archive + '";\n',
);
