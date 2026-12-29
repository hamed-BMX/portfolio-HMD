(() => {
  const q = (x) => document.querySelector(x),
    nav = q("nav"),
    menu = q("#menu7"),
    deck = q("#deck7"),
    project = q("#project"),
    pages = [...document.querySelectorAll("#hero,section.section")];
  menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("open7"));
  nav.addEventListener("click", (e) => {
    if (e.target !== menu) {
      nav.classList.remove("open7");
      menu.setAttribute("aria-expanded", false);
    }
  });
  document.querySelectorAll(".tabs7 button").forEach(
    (btn, i, arr) =>
      (btn.onclick = () => {
        arr.forEach((b) => b.setAttribute("aria-pressed", b === btn));
        q("#art7").hidden = !!i;
        q(".hero-terminal").hidden = !i;
      }),
  );
  const index = () =>
    scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      ? pages.length - 1
      : Math.max(
          0,
          pages.findLastIndex((p) => p.getBoundingClientRect().top < 140),
        );
  function show() {
    if (deck.hidden) return;
    let n = index();
    deck.querySelector("span").textContent =
      n +
      1 +
      " / " +
      pages.length +
      " · " +
      (pages[n].querySelector("h2")?.textContent.split(" ")[0] || "Accueil");
  }
  project.onclick = () => {
    let p = pages[index()];
    deck.hidden = !deck.hidden;
    document.body.classList.toggle("wall7", !deck.hidden);
    project.setAttribute("aria-pressed", !deck.hidden);
    project.textContent = deck.hidden ? "Projection" : "Quitter";
    p.scrollIntoView({ behavior: "instant" });
    show();
  };
  const go = (d) =>
    pages[(index() + d + pages.length) % pages.length].scrollIntoView({ behavior: "instant" });
  deck.firstElementChild.onclick = () => go(-1);
  deck.lastElementChild.onclick = () => go(1);
  addEventListener("scroll", show);
  addEventListener("keydown", (e) => {
    if (
      deck.hidden ||
      q("dialog[open]") ||
      e.target.matches("input,textarea,select") ||
      e.altKey ||
      e.ctrlKey
    )
      return;
    if (e.key === "Escape") project.click();
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      go(e.key === "ArrowRight" ? 1 : -1);
    }
  });
})();
