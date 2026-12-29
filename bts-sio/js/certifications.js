(() => {
  const box = document.querySelector("#badge14"),
    img = document.querySelector("#img14");
  document.querySelectorAll(".view14").forEach(
    (button) =>
      (button.onclick = () => {
        const card = button.closest("article"),
          get = (sel) => card.querySelector(sel).textContent,
          original = button.querySelector("img");
        img.src = original.src;
        img.alt = original.alt;
        document.querySelector("#badgeTitle14").textContent = get("h3");
        document.querySelector("#brand14").textContent = get(".certif-by");
        document.querySelector("#subtitle14").textContent = get(".type14") + " · " + get(".certif-ok");
        document.querySelector("#aws14").hidden = card.id !== "badge-aws";
        box.dataset.card = card.id;
        const google = card.id === "badge-google";
        document.querySelector("#skills16").hidden = document.querySelector("#tools16").hidden = !google;
        if (google) {
          document.querySelector("#subtitle14").textContent = "170 h de formation · Obtenu le 17 août 2025";
          document.querySelector("#programme17").open = false;
          document.querySelector("#texte17").open = false;
        }
        document.querySelector("#download15").hidden = card.id !== "packet15";
        document.querySelector("#results15").hidden = card.id !== "secnum14";
        box.showModal();
        box.scrollTop = 0;
      }),
  );
  box.querySelector("button").onclick = () => box.close();
  box.onclick = (e) => {
    if (e.target === box) {
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    }
  };
  function openGoogle16() {
    if (location.hash !== "#google-cybersecurity" || document.querySelector("dialog[open]")) return;
    document.querySelector("#certifications").scrollIntoView({ behavior: "instant" });
    document.querySelector("#badge-google .view14").click();
  }
  window.addEventListener("hashchange", openGoogle16);
  requestAnimationFrame(openGoogle16);
  document
    .querySelectorAll(".more15")
    .forEach((b) => (b.onclick = () => b.closest("article").querySelector(".view14").click()));
})();
