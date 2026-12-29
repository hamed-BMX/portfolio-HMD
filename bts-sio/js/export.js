// Le modèle est chargé au premier téléchargement, même en ouvrant index.html depuis le disque.
async function exporterPortfolio(adresses, captures) {
  const button = document.querySelector("#saveNet");
  const message = document.querySelector("#ipStatus");
  if (button.disabled) return;
  button.disabled = true;
  try {
    if (!window.modelePortfolio) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.onload = resolve;
        script.onerror = reject;
        script.src = "export/modele.js";
        document.head.append(script);
      });
    }
    const modele = window.modelePortfolio;
    const bytes = Uint8Array.from(atob(modele), (c) => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    const source = await new Response(stream).text();
    const donnees = JSON.stringify({ adresses, captures }).replaceAll("<", "\\u003c");
    const html = source.replace("@@MODELE" + "@@", () => modele).replace("@@DONNEES" + "@@", () => donnees);
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    lien.download = "portfolio-hamed-v20-personnalise.html";
    lien.click();
    setTimeout(() => URL.revokeObjectURL(lien.href), 30000);
    message.textContent = "Copie préparée avec les adresses et les captures.";
  } catch (error) {
    message.textContent = "Export impossible. Vérifie le dossier export et utilise un navigateur récent.";
    console.error(error);
  } finally {
    button.disabled = false;
  }
}
