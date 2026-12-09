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

  // Custom, keyboard-accessible scroll rail. Native page scrolling remains intact.
  const railTrack = document.getElementById("scroll-rail-track");
  const railThumb = document.getElementById("scroll-rail-thumb");
  const railValue = document.getElementById("scroll-rail-value");
  if (railTrack && railThumb && railValue) {
    let draggingRail = false;
    const getScrollRange = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const updateRail = () => {
      const range = getScrollRange();
      const ratio = range ? window.scrollY / range : 0;
      const travel = Math.max(0, railTrack.clientHeight - railThumb.offsetHeight);
      railThumb.style.transform = "translateY(" + (ratio * travel) + "px)";
      const percent = Math.round(ratio * 100);
      railValue.textContent = String(percent).padStart(2, "0") + "%";
      railThumb.setAttribute("aria-valuenow", String(percent));
    };
    const moveToPointer = clientY => {
      const bounds = railTrack.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - railThumb.offsetHeight);
      const offset = Math.min(travel, Math.max(0, clientY - bounds.top - railThumb.offsetHeight / 2));
      window.scrollTo({ top: (offset / travel) * getScrollRange(), behavior: "auto" });
    };
    railTrack.addEventListener("pointerdown", event => {
      draggingRail = true;
      railTrack.setPointerCapture(event.pointerId);
      moveToPointer(event.clientY);
    });
    railTrack.addEventListener("pointermove", event => {
      if (draggingRail) moveToPointer(event.clientY);
    });
    railTrack.addEventListener("pointerup", () => { draggingRail = false; });
    railTrack.addEventListener("pointercancel", () => { draggingRail = false; });
    railThumb.addEventListener("keydown", event => {
      const range = getScrollRange();
      const step = Math.max(120, window.innerHeight * .12);
      if (event.key === "ArrowDown" || event.key === "ArrowRight") window.scrollBy({ top: step, behavior: "smooth" });
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") window.scrollBy({ top: -step, behavior: "smooth" });
      else if (event.key === "PageDown") window.scrollBy({ top: window.innerHeight * .8, behavior: "smooth" });
      else if (event.key === "PageUp") window.scrollBy({ top: -window.innerHeight * .8, behavior: "smooth" });
      else if (event.key === "Home") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (event.key === "End") window.scrollTo({ top: range, behavior: "smooth" });
      else return;
      event.preventDefault();
    });
    window.addEventListener("scroll", updateRail, { passive: true });
    window.addEventListener("resize", updateRail);
    updateRail();
  }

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

  // Animate each project bar when its full project card enters the viewport.
  const progressCards = document.querySelectorAll(".project-card");
  const reduceProgressMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animateProgressCard = card => {
    const track = card.querySelector(".progress-track");
    const bar = track?.querySelector("span[data-progress]");
    const counter = track?.previousElementSibling?.querySelector("[data-progress-count]");
    if (!bar || bar.dataset.animated === "true") return;
    bar.dataset.animated = "true";
    const target = Math.max(0, Math.min(100, Number(bar.dataset.progress) || 0));
    const initialText = counter?.textContent.trim() || "";
    const padded = /^0\\d/.test(initialText);
    const formatValue = value => (padded ? String(value).padStart(2, "0") : String(value)) + "%";
    if (reduceProgressMotion) {
      bar.style.width = target + "%";
      if (counter) counter.textContent = formatValue(target);
      bar.classList.add("is-animated");
      return;
    }
    const duration = 2400;
    const startTime = performance.now();
    const tick = now => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      bar.style.width = value + "%";
      if (counter) counter.textContent = formatValue(Math.min(target, Math.floor(value)));
      if (progress < 1) requestAnimationFrame(tick);
      else {
        bar.style.width = target + "%";
        if (counter) counter.textContent = formatValue(target);
        bar.classList.add("is-animated");
      }
    };
    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window) {
    const progressObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateProgressCard(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    progressCards.forEach(card => progressObserver.observe(card));
  } else {
    const checkProgressCards = () => {
      progressCards.forEach(card => {
        if (card.getBoundingClientRect().top < window.innerHeight * 0.92) {
          animateProgressCard(card);
        }
      });
    };
    window.addEventListener("scroll", checkProgressCards, { passive: true });
    window.addEventListener("resize", checkProgressCards);
    checkProgressCards();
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


  // Manifest-backed featured-work carousel (avoids GitHub folder API rate limits).
  const carouselStage = document.getElementById("carousel-stage");
  if (carouselStage) {
    const manifestUrl = "https://raw.githubusercontent.com/lokouGaamerDev/LokouStudios/main/assets/showcase/manifest.json";
    const title = document.getElementById("carousel-title");
    const description = document.getElementById("carousel-description");
    const projectLink = document.getElementById("carousel-project-link");
    const kicker = document.getElementById("carousel-kicker");
    const counter = document.getElementById("carousel-counter");
    const thumbs = document.getElementById("carousel-thumbnails");
    const progressBar = document.getElementById("carousel-progress");
    let slides = [];
    let active = 0;
    const duration = 6000;
    let slideTimer = null;
    const startProgress = () => {
      window.clearTimeout(slideTimer);
      if (!progressBar || slides.length < 2) return;
      progressBar.style.transition = "none";
      progressBar.style.width = "0%";
      void progressBar.offsetWidth;
      progressBar.style.transition = "width " + duration + "ms linear";
      progressBar.style.width = "100%";
      slideTimer = window.setTimeout(() => {
        if (document.hidden) return;
        active = (active + 1) % slides.length;
        render();
        startProgress();
      }, duration);
    };
    const render = () => {
      const project = slides[active];
      const previousImage = carouselStage.querySelector(".carousel-image:not(.is-leaving)");
      const previousShade = carouselStage.querySelector(".carousel-image-shade:not(.is-leaving)");
      if (previousImage) previousImage.classList.add("is-leaving");
      if (previousShade) previousShade.classList.add("is-leaving");

      const img = document.createElement("img");
      img.className = "carousel-image is-entering";
      img.src = project.image;
      img.alt = project.title;
      img.fetchPriority = "high";
      img.decoding = "async";
      img.onerror = () => {
        img.remove();
        if (!carouselStage.querySelector(".carousel-image")) {
          carouselStage.innerHTML = '<div class="carousel-loading">IMAGE COULD NOT LOAD<span>CHECK THE IMAGE PATH IN THE SHOWCASE MANIFEST</span></div>';
        }
      };

      const overlay = document.createElement("div");
      overlay.className = "carousel-image-shade is-entering";
      const tag = document.createElement("span");
      tag.textContent = "LOKOU / PROJECT " + String(active + 1).padStart(2, "0");
      const name = document.createElement("strong");
      name.textContent = project.title;
      overlay.append(tag, name);
      carouselStage.append(img, overlay);

      requestAnimationFrame(() => {
        img.classList.add("is-visible");
        overlay.classList.add("is-visible");
        img.classList.remove("is-entering");
        overlay.classList.remove("is-entering");
      });
      window.setTimeout(() => {
        carouselStage.querySelectorAll(".is-leaving").forEach(node => node.remove());
      }, 650);

      title.textContent = project.title;
      description.textContent = project.description || "";
      if (project.url && project.url.trim()) {
        projectLink.href = project.url;
        projectLink.hidden = false;
        projectLink.removeAttribute("aria-hidden");
        projectLink.style.display = "";
        projectLink.style.pointerEvents = "";
      } else {
        projectLink.hidden = true;
        projectLink.removeAttribute("href");
        projectLink.setAttribute("aria-hidden", "true");
        projectLink.style.display = "none";
        projectLink.style.pointerEvents = "none";
      }
      kicker.textContent = "FEATURED WORK / " + String(active + 1).padStart(3, "0");
      counter.textContent = String(active + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
      [...thumbs.children].forEach((button, index) => {
        button.classList.toggle("is-active", index === active);
        button.setAttribute("aria-pressed", String(index === active));
      });
    };
    fetch(manifestUrl + "?v=20261227", { cache: "no-store" })
      .then(response => { if (!response.ok) throw new Error("Showcase manifest unavailable"); return response.json(); })
      .then(data => {
        slides = Array.isArray(data.projects) ? data.projects.filter(project => project.image && project.title) : [];
        if (!slides.length) throw new Error("No showcase projects configured");
        slides.forEach((project, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "carousel-thumb";
          button.setAttribute("aria-label", "Show " + project.title);
          button.setAttribute("aria-pressed", "false");
          const thumb = document.createElement("img");
          thumb.src = project.image;
          thumb.alt = "";
          thumb.loading = "lazy";
          const caption = document.createElement("span");
          caption.textContent = project.title;
          button.append(thumb, caption);
          button.addEventListener("click", () => { active = index; render(); startProgress(); });
          thumbs.append(button);
        });
        document.getElementById("carousel-prev").addEventListener("click", () => { active = (active - 1 + slides.length) % slides.length; render(); startProgress(); });
        document.getElementById("carousel-next").addEventListener("click", () => { active = (active + 1) % slides.length; render(); startProgress(); });
        render();
        startProgress();
        document.addEventListener("visibilitychange", () => { if (!document.hidden) startProgress(); });
      })
      .catch(() => {
        carouselStage.innerHTML = '<div class="carousel-loading">WORK SHOWCASE<span>THE PROJECT LIST COULD NOT BE LOADED — PLEASE TRY AGAIN SOON</span></div>';
      });
  }

})();