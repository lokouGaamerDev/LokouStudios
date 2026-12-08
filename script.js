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


  // Public work gallery: images added to assets/showcase in GitHub appear automatically.
  const showcaseGrid = document.getElementById("showcase-grid");
  const showcaseCount = document.getElementById("showcase-count");
  if (showcaseGrid) {
    const imageExtensions = /\.(avif|gif|jpe?g|png|webp)$/i;
    const galleryApi = "https://api.github.com/repos/lokouGaamerDev/LokouStudios/contents/assets/showcase?ref=main";
    fetch(galleryApi, { headers: { Accept: "application/vnd.github+json" } })
      .then(response => {
        if (!response.ok) throw new Error("Gallery is not available yet");
        return response.json();
      })
      .then(files => {
        const images = files.filter(file => file.type === "file" && imageExtensions.test(file.name))
          .sort((a, b) => a.name.localeCompare(b.name));
        if (showcaseCount) showcaseCount.textContent = String(images.length).padStart(2, "0") + " ITEMS";
        if (!images.length) return;
        showcaseGrid.replaceChildren();
        images.forEach((file, index) => {
          const link = document.createElement("a");
          link.className = "showcase-item";
          link.href = file.html_url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.style.animationDelay = Math.min(index * 70, 420) + "ms";
          const img = document.createElement("img");
          img.src = file.download_url;
          img.alt = file.name.replace(imageExtensions, "").replace(/[-_]+/g, " ");
          img.loading = index < 2 ? "eager" : "lazy";
          img.decoding = "async";
          const caption = document.createElement("figcaption");
          caption.textContent = file.name.replace(imageExtensions, "").replace(/[-_]+/g, " ").toUpperCase();
          link.append(img, caption);
          showcaseGrid.append(link);
        });
      })
      .catch(() => {
        if (showcaseCount) showcaseCount.textContent = "GALLERY";
        const message = showcaseGrid.querySelector(".showcase-empty > span:last-child");
        if (message) message.textContent = "The gallery will appear once the showcase folder is available on GitHub.";
      });
  }

})();