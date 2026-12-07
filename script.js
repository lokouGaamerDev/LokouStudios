/* LOKOU STUDIOS — INTERACTIONS */
(() => {
  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  const progress = document.getElementById("scroll-progress");
  const updateScrollProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  const menuButton = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("open", !isOpen);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
      }
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const progressBars = document.querySelectorAll(".progress-track span[data-progress]");
  if ("IntersectionObserver" in window) {
    const barObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const bar = entry.target;
        bar.style.width = bar.dataset.progress + "%";
        observer.unobserve(bar);
      });
    }, { threshold: 0.5 });
    progressBars.forEach(bar => barObserver.observe(bar));
  } else {
    progressBars.forEach(bar => bar.style.width = bar.dataset.progress + "%");
  }

  // Hacker-style Hello World boot sequence.
  const bootScreen = document.getElementById("boot-screen");
  if (bootScreen) {
    const progressBar = document.getElementById("boot-progress");
    const progressLabel = document.getElementById("boot-percent");
    const skipButton = document.getElementById("boot-skip");
    const startedAt = performance.now();
    const minimumDuration = 2450;
    let progressValue = 0;
    let finished = false;
    let loadComplete = document.readyState === "complete";

    const progressTimer = window.setInterval(() => {
      if (finished) return;
      const elapsed = performance.now() - startedAt;
      const target = Math.min(96, Math.round((1 - Math.exp(-elapsed / 850)) * 100));
      progressValue = Math.max(progressValue, target);
      if (progressBar) progressBar.style.width = progressValue + "%";
      if (progressLabel) progressLabel.textContent = String(progressValue).padStart(2, "0") + "%";
      if (loadComplete && elapsed >= minimumDuration) finishBoot();
    }, 35);

    function finishBoot() {
      if (finished) return;
      finished = true;
      window.clearInterval(progressTimer);
      if (progressBar) progressBar.style.width = "100%";
      if (progressLabel) progressLabel.textContent = "100%";
      window.setTimeout(() => {
        bootScreen.classList.add("is-exiting");
        document.body.classList.remove("is-booting");
        window.setTimeout(() => bootScreen.remove(), 800);
      }, 180);
    }

    window.addEventListener("load", () => { loadComplete = true; }, { once: true });
    window.setTimeout(finishBoot, 5500);
    if (skipButton) skipButton.addEventListener("click", finishBoot);
  }

  // Subtle pointer parallax for the LOKOU emblem.
  const universe = document.getElementById("universe-stage");
  const emblem = document.getElementById("emblem-system");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (universe && emblem && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    universe.addEventListener("pointermove", event => {
      const bounds = universe.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      emblem.style.setProperty("--mx", (x * 12).toFixed(2) + "deg");
      emblem.style.setProperty("--my", (y * -12).toFixed(2) + "deg");
    });
    universe.addEventListener("pointerleave", () => {
      emblem.style.setProperty("--mx", "0deg");
      emblem.style.setProperty("--my", "0deg");
    });
  }
})();