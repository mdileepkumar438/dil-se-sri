(() => {
  const card = document.querySelector("#welcome-card");
  if (!card || typeof card.showModal !== "function") return;

  const openButton = card.querySelector("button");
  let opening = false;
  async function openInvitation() {
    if (opening) return;
    opening = true;
    try {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && card.animate) {
        await card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: "ease-out", fill: "forwards" }).finished;
      }
    } finally {
      card.close();
      document.documentElement.classList.remove("welcome-open");
      const destination = document.getElementById(location.hash.slice(1)) || document.getElementById("names");
      if (!destination.hasAttribute("tabindex")) destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
      if (location.hash) destination.scrollIntoView();
    }
  }

  openButton.addEventListener("click", openInvitation);
  card.addEventListener("cancel", event => {
    event.preventDefault();
    openInvitation();
  });
  card.showModal();
  document.documentElement.classList.add("welcome-open");
  // A direct #venue or #wedding link can move focus during initial navigation.
  if (location.hash) {
    window.addEventListener("load", () => requestAnimationFrame(() => {
      if (card.open && !card.contains(document.activeElement)) openButton.focus({ preventScroll: true });
    }), { once: true });
  }
})();
