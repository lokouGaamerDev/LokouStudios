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

  // Cinematic studio preloader: progress resolves into a continuous page reveal.
  const bootScreen = document.getElementById("boot-screen");
  if (bootScreen) {
    const progressBar = document.getElementById("boot-progress");
    const progressLabel = document.getElementById("boot-percent");
    const statusLabel = document.getElementById("loader-status");
    const startedAt = performance.now();
    const minimumDuration = 1900;
    let loadComplete = document.readyState === "complete";
    let finished = false;
    let progressValue = 0;

    const progressTimer = window.setInterval(() => {
      if (finished) return;
      const elapsed = performance.now() - startedAt;
      const ceiling = loadComplete ? 97 : 88;
      const target = Math.min(ceiling, Math.round((1 - Math.exp(-elapsed / 720)) * 100));
      progressValue = Math.max(progressValue, target);
      if (progressBar) progressBar.style.width = progressValue + "%";
      if (progressLabel) progressLabel.textContent = String(progressValue).padStart(2, "0");
      if (statusLabel && progressValue > 68) statusLabel.textContent = "FINALISING EXPERIENCE";
      if (loadComplete && elapsed >= minimumDuration) finishBoot();
    }, 30);

    function finishBoot() {
      if (finished) return;
      finished = true;
      window.clearInterval(progressTimer);
      if (progressBar) progressBar.style.width = "100%";
      if (progressLabel) progressLabel.textContent = "100";
      if (statusLabel) statusLabel.textContent = "WELCOME TO LOKOU";
      window.setTimeout(() => {
        bootScreen.classList.add("is-exiting");
        document.body.classList.remove("is-booting");
        document.body.classList.add("has-entered");
        window.setTimeout(() => bootScreen.remove(), 1450);
      }, 220);
    }

    window.addEventListener("load", () => { loadComplete = true; }, { once: true });
    window.setTimeout(() => { loadComplete = true; finishBoot(); }, 6500);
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

  // Pointer-driven depth, card tilt and a restrained custom cursor.
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const cursor = document.createElement("span");
    const cursorDot = document.createElement("span");
    cursor.className = "motion-cursor";
    cursorDot.className = "motion-cursor-dot";
    document.body.append(cursor, cursorDot);
    let pointerX = -100, pointerY = -100;
    window.addEventListener("pointermove", event => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursor.style.left = pointerX + "px";
      cursor.style.top = pointerY + "px";
      cursorDot.style.left = pointerX + "px";
      cursorDot.style.top = pointerY + "px";
      cursor.classList.add("is-active");
      cursorDot.classList.add("is-active");
    }, { passive: true });
    document.querySelectorAll("a,button,.project-card,.division-row").forEach(el => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hovering"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hovering"));
    });

    document.querySelectorAll(".project-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--spot-x", (x * 100) + "%");
        card.style.setProperty("--spot-y", (y * 100) + "%");
        card.style.transform = "perspective(900px) rotateX(" + ((.5-y)*5).toFixed(2) + "deg) rotateY(" + ((x-.5)*6).toFixed(2) + "deg) translateY(-7px)";
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });

    const hero = document.querySelector(".hero");
    const heroContent = document.querySelector(".hero-content");
    if (hero && heroContent) {
      hero.addEventListener("pointermove", event => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        heroContent.style.transform = "translate3d(" + (x * -7).toFixed(1) + "px," + (y * -5).toFixed(1) + "px,0)";
      });
      hero.addEventListener("pointerleave", () => { heroContent.style.transform = ""; });
    }
  }

  // Give repeated reveal elements a deliberate cascading entrance.
  document.querySelectorAll(".project-grid,.division-list,.about-layout").forEach(group => {
    [...group.querySelectorAll(":scope > .reveal, :scope > * > .reveal")].forEach((item, index) => {
      item.style.transitionDelay = Math.min(index * 110, 440) + "ms";
    });
  });

  // Morse-code signal: the words "things being" pulse LOKOU in standard timing.
  const morseWord = document.getElementById("morse-word");
  if (morseWord && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const code = [".-..", "---", "-.-", "---", "..-"];
    const unit = 180;
    const sequence = [];
    code.forEach((letter, letterIndex) => {
      [...letter].forEach((signal, signalIndex) => {
        sequence.push({ visible: true, duration: signal === "." ? unit : unit * 3 });
        const isLastSignal = signalIndex === letter.length - 1;
        sequence.push({ visible: false, duration: isLastSignal ? (letterIndex === code.length - 1 ? 0 : unit * 3) : unit });
      });
    });
    sequence.push({ visible: false, duration: unit * 7 });

    let step = 0;
    const playMorse = () => {
      const current = sequence[step];
      morseWord.classList.toggle("is-off", !current.visible);
      step = (step + 1) % sequence.length;
      window.setTimeout(playMorse, current.duration);
    };
    playMorse();
  }

})();
