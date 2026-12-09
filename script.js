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


  // GitHub-backed featured-work carousel. New images in assets/showcase become slides.
  const carouselStage = document.getElementById("carousel-stage");
  if (carouselStage) {
    const carouselApi = "https://api.github.com/repos/lokouGaamerDev/LokouStudios/contents/assets/showcase?ref=main";
    const extensions = /\\.(avif|gif|jpe?g|png|webp)$/i;
    const titleFromName = name => name.replace(extensions, "").replace(/[-_]+/g, " ").replace(/\\s+/g, " ").trim();
    fetch(carouselApi, { headers: { Accept: "application/vnd.github+json" } })
      .then(response => { if (!response.ok) throw new Error("Could not load work"); return response.json(); })
      .then(files => {
        const slides = files.filter(file => file.type === "file" && extensions.test(file.name))
          .sort((a, b) => a.name.localeCompare(b.name));
        if (!slides.length) {
          carouselStage.innerHTML = '<div class="carousel-loading">YOUR NEXT PROJECT GOES HERE<span>ADD IMAGES TO THE GITHUB SHOWCASE FOLDER</span></div>';
          return;
        }
        const title = document.getElementById("carousel-title");
        const kicker = document.getElementById("carousel-kicker");
        const counter = document.getElementById("carousel-counter");
        const thumbs = document.getElementById("carousel-thumbnails");
        const progressBar = document.getElementById("carousel-progress");
        let active = 0;
        let timer = null;
        let progressTimer = null;
        const duration = 6000;
        const render = () => {
          const file = slides[active];
          const label = titleFromName(file.name);
          const img = document.createElement("img");
          img.className = "carousel-image";
          img.src = file.download_url;
          img.alt = label;
          img.fetchPriority = "high";
          img.decoding = "async";
          const overlay = document.createElement("div");
          overlay.className = "carousel-image-shade";
          const tag = document.createElement("span");
          tag.textContent = "LOKOU / PROJECT " + String(active + 1).padStart(2, "0");
          const name = document.createElement("strong");
          name.textContent = label;
          overlay.append(tag, name);
          carouselStage.replaceChildren(img, overlay);
          title.textContent = label;
          kicker.textContent = "FEATURED WORK / " + String(active + 1).padStart(3, "0");
          counter.textContent = String(active + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
          [...thumbs.children].forEach((button, index) => {
            button.classList.toggle("is-active", index === active);
            button.setAttribute("aria-pressed", String(index === active));
          });
        };
        const restartTimer = () => {
          window.clearInterval(timer);
          window.clearInterval(progressTimer);
          progressBar.style.transition = "none";
          progressBar.style.width = "0%";
          requestAnimationFrame(() => {
            progressBar.style.transition = "width " + duration + "ms linear";
            progressBar.style.width = "100%";
          });
          if (slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            timer = window.setTimeout(() => { active = (active + 1) % slides.length; render(); restartTimer(); }, duration);
          }
        };
        slides.forEach((file, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "carousel-thumb";
          button.setAttribute("aria-label", "Show " + titleFromName(file.name));
          button.setAttribute("aria-pressed", "false");
          const thumb = document.createElement("img");
          thumb.src = file.download_url;
          thumb.alt = "";
          thumb.loading = "lazy";
          const caption = document.createElement("span");
          caption.textContent = titleFromName(file.name);
          button.append(thumb, caption);
          button.addEventListener("click", () => { active = index; render(); restartTimer(); });
          thumbs.append(button);
        });
        document.getElementById("carousel-prev").addEventListener("click", () => { active = (active - 1 + slides.length) % slides.length; render(); restartTimer(); });
        document.getElementById("carousel-next").addEventListener("click", () => { active = (active + 1) % slides.length; render(); restartTimer(); });
        render();
        restartTimer();
        document.addEventListener("visibilitychange", () => { if (document.hidden) window.clearTimeout(timer); else restartTimer(); });
      })
      .catch(() => {
        carouselStage.innerHTML = '<div class="carousel-loading">WORK SHOWCASE<span>IMAGES WILL APPEAR HERE WHEN GITHUB IS AVAILABLE</span></div>';
      });
  }

})();