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

const reelChoice = document.querySelector("#adrian-reel-choice");
const reelPreview = document.querySelector("#adrian-reel-preview");

if (reelChoice && reelPreview) {
  reelChoice.closest("label").hidden = false;
  const updateReel = () => {
    reelPreview.title = "Preview Reel dr. Adrian Khu: " + reelChoice.selectedOptions[0].text;
    if (reelPreview.src !== reelChoice.value) reelPreview.src = reelChoice.value;
  };
  reelChoice.addEventListener("change", updateReel);
  updateReel();
}
