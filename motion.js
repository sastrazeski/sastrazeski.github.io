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
    reelPreview.dataset.src = reelChoice.value;
    if (reelPreview.closest("details").open) reelPreview.src = reelChoice.value;
  };
  reelChoice.addEventListener("change", updateReel);
  updateReel();
}

for (const panel of document.querySelectorAll(".work-preview")) {
  const frame = panel.querySelector("iframe");
  frame.dataset.src ||= frame.src;
  const syncPreview = () => {
    if (panel.open) {
      if (frame.src !== frame.dataset.src) frame.src = frame.dataset.src;
    } else {
      frame.removeAttribute("src");
    }
  };
  panel.addEventListener("toggle", syncPreview);
  syncPreview();
}
