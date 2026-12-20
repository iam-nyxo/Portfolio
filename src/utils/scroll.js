// Small bridge between Lenis (smooth scroll) and the rest of the app.
let lenis = null;

export function setLenis(instance) {
  lenis = instance;
}

export function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;

  if (lenis) {
    lenis.scrollTo(target, { offset: 0 });
  } else {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
}

export function lockScroll() {
  lenis?.stop();
  document.documentElement.classList.add("no-scroll");
}

export function unlockScroll() {
  lenis?.start();
  document.documentElement.classList.remove("no-scroll");
}

// onClick handler for in-page anchors such as <a href="#about">.
export function handleAnchorClick(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;

  const href = event.currentTarget.getAttribute("href");
  if (!href || !href.startsWith("#") || href.length < 2) return;

  event.preventDefault();
  scrollToId(href.slice(1));
  window.history.replaceState(null, "", href);
}