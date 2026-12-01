(() => {
  const card = document.querySelector("#welcome-card");
  if (!card || typeof card.showModal !== "function") return;

  const openButton = card.querySelector(".brass-seal");
  let opening = false;
  async function openInvitation() {
    if (opening) return;
    opening = true;
    window.InvitationMusic?.open();
    try {
      if (window.InvitationMotion?.enabled && card.animate) {
        card.classList.add("unsealing");
        await card.animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: 1800, duration: 650, easing: "ease-out", fill: "forwards"
        }).finished;
      }
    } catch (error) {
      // An interrupted transition must never leave the invitation locked.
      if (error.name !== "AbortError") console.warn("Welcome transition unavailable", error);
    } finally {
      card.close();
      document.documentElement.classList.remove("welcome-open");
      document.documentElement.classList.add("invitation-live");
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
