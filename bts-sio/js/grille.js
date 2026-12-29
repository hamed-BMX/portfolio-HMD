function toggleXl(b) {
  const w = document.querySelector("#xl-wrap"),
    o = w.classList.toggle("open");
  b.textContent = o ? "✕ Fermer" : "⊞ Visualiser";
  if (o) w.scrollIntoView({ behavior: "auto", block: "nearest" });
}

const visualiser = document.querySelector("#grille .pdf-btn.primary");
visualiser.onclick = () => toggleXl(visualiser);
function dlXl() {
  const a = document.createElement("a");
  a.href = "documents/Tableau-de-synthese-E5-BTS-SIO.xlsx";
  a.download = "Tableau-de-synthese-E5-BTS-SIO.xlsx";
  a.click();
}
document.querySelector("#excel-download").onclick = dlXl;
