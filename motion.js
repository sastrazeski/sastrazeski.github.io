const hero = document.querySelector(".hero");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!reduceMotion.matches && !location.hash) {
  hero.classList.add("is-opening");
}

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("has-scroll-motion");
  const entrances = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in-view");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });

  for (const slide of document.querySelectorAll("[data-slide]")) {
    entrances.observe(slide);
  }
}

