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
  }, { rootMargin: "0px 0px 36px 0px", threshold: 0.12 });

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

const portfolioTabs = document.querySelector(".portfolio-tabs");
const tabs = [...portfolioTabs.querySelectorAll("[role='tab']")];

function showPortfolioTab(tab) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(item.getAttribute("aria-controls"));
    panel.hidden = !selected;
    if (!selected) {
      for (const preview of panel.querySelectorAll(".work-preview[open]")) preview.open = false;
    }
  }
}

function syncPortfolioTab() {
  const tab = tabs.find((item) => "#" + item.getAttribute("aria-controls") === location.hash);
  if (tab || location.hash === "#karya") showPortfolioTab(tab || tabs[0]);
}

showPortfolioTab(tabs[0]);
portfolioTabs.hidden = false;
document.documentElement.classList.add("has-portfolio-tabs");
syncPortfolioTab();
window.addEventListener("hashchange", syncPortfolioTab);

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    showPortfolioTab(tab);
    history.replaceState(null, "", tab === tabs[0] ? "#karya" : "#digital");
  });
}

for (const link of document.querySelectorAll('a[href="#digital"], a[href="#karya"]')) {
  link.addEventListener("click", () => showPortfolioTab(link.hash === "#digital" ? tabs[1] : tabs[0]));
}
portfolioTabs.addEventListener("keydown", (event) => {
  const current = tabs.indexOf(event.target);
  const directions = { ArrowRight: 1, ArrowLeft: -1 };
  let next;
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = tabs.length - 1;
  else if (event.key in directions && current >= 0) next = (current + directions[event.key] + tabs.length) % tabs.length;
  else return;
  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
});

if (window.matchMedia("(pointer: fine)").matches) {
  hero.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches) return;
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    hero.style.setProperty("--portrait-x", Math.round(x * 15) + "px");
    hero.style.setProperty("--portrait-y", Math.round(y * 9) + "px");
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.removeProperty("--portrait-x");
    hero.style.removeProperty("--portrait-y");
  });
}

const themeToggle = document.querySelector(".theme-control");
const root = document.documentElement;
const updateThemeControl = () => {
  const label = root.dataset.theme === "light" ? "Aktifkan tema gelap" : "Aktifkan tema terang";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.title = label;
};

themeToggle.hidden = false;
updateThemeControl();
themeToggle.addEventListener("click", () => {
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("sastra-theme", theme);
  } catch {
    // The selected theme still applies when browser storage is disabled.
  }
  updateThemeControl();
});

const typedWord = document.querySelector(".typed-word");
const typeControl = document.querySelector(".type-control");
const phrases = ["konten.", "website.", "aplikasi mobile."];
let phraseIndex = 0;
let visibleCharacters = phrases[0].length;
let deleting = true;
let paused = false;
let typingTimer;

function scheduleTyping(delay) {
  clearTimeout(typingTimer);
  if (!paused && !reduceMotion.matches && !document.hidden) {
    typingTimer = setTimeout(typeNextCharacter, delay);
  }
}

function typeNextCharacter() {
  const phrase = phrases[phraseIndex];
  visibleCharacters += deleting ? -1 : 1;
  typedWord.textContent = phrase.slice(0, visibleCharacters);
  if (visibleCharacters === 0) {
    phraseIndex = (phraseIndex + 1) % phrases.length;
    deleting = false;
    scheduleTyping(250);
  } else if (visibleCharacters === phrase.length) {
    deleting = true;
    scheduleTyping(1650);
  } else {
    scheduleTyping(deleting ? 55 : 90);
  }
}

function prepareTyping() {
  const reduced = reduceMotion.matches;
  typeControl.hidden = reduced;
  hero.classList.toggle("is-typing", !reduced && !paused);
  typeControl.dataset.paused = String(paused);
  const label = paused ? "Lanjutkan animasi ketik" : "Jeda animasi ketik";
  typeControl.title = label;
  typeControl.setAttribute("aria-label", label);
  visibleCharacters = phrases[phraseIndex].length;
  typedWord.textContent = phrases[phraseIndex];
  deleting = true;
  scheduleTyping(1650);
}

typeControl.addEventListener("click", () => {
  paused = !paused;
  prepareTyping();
});
reduceMotion.addEventListener("change", prepareTyping);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearTimeout(typingTimer);
  else prepareTyping();
});
prepareTyping();

const bioConsole = document.querySelector(".bio-console");

if ("IntersectionObserver" in window && !reduceMotion.matches && bioConsole) {
  const fullBio = bioConsole.querySelector(".bio-full");
  const bioOutput = bioConsole.querySelector(".bio-output");
  const skipBio = bioConsole.querySelector(".bio-skip");
  const bioText = fullBio.textContent.replace(/\r\n/g, "\n");
  let typedCount = 0;
  let bioTimer;

  function finishBio() {
    if (!bioConsole.dataset.state) return;
    clearTimeout(bioTimer);
    bioObserver.disconnect();
    delete bioConsole.dataset.state;
    bioOutput.hidden = true;
    if (document.activeElement === skipBio) fullBio.focus({ preventScroll: true });
    skipBio.hidden = true;
  }

  function typeBio() {
    typedCount += 1;
    bioOutput.textContent = bioText.slice(0, typedCount);
    if (typedCount === bioText.length) finishBio();
    else bioTimer = setTimeout(typeBio, bioText[typedCount - 1] === "\n" ? 100 : 17);
  }

  const bioObserver = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    bioObserver.disconnect();
    bioConsole.dataset.state = "typing";
    bioOutput.hidden = false;
    skipBio.hidden = false;
    bioTimer = setTimeout(typeBio, 180);
  }, { threshold: .23 });

  bioConsole.dataset.state = "waiting";
  skipBio.addEventListener("click", finishBio);
  fullBio.addEventListener("focusin", finishBio);
  reduceMotion.addEventListener("change", (event) => {
    if (event.matches) finishBio();
  });
  bioObserver.observe(bioConsole);
}

const contactWidget = document.querySelector(".contact-widget");
const contactLink = document.querySelector(".header-contact");
const contactTrigger = contactWidget.querySelector(".contact-trigger");

function openContactFromHash() {
  if (location.hash === "#kontak") contactWidget.open = true;
}

contactLink.addEventListener("click", (event) => {
  event.preventDefault();
  contactWidget.open = true;
  contactTrigger.focus({ preventScroll: true });
});
contactWidget.addEventListener("toggle", () => {
  contactLink.setAttribute("aria-expanded", String(contactWidget.open));
});
document.addEventListener("click", (event) => {
  if (contactWidget.open && !contactWidget.contains(event.target) && !contactLink.contains(event.target)) {
    contactWidget.open = false;
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !contactWidget.open) return;
  if (contactWidget.contains(document.activeElement)) contactTrigger.focus({ preventScroll: true });
  contactWidget.open = false;
});
openContactFromHash();
window.addEventListener("hashchange", openContactFromHash);
