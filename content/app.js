(() => {
  const WA_NUMBER = "6282245671942";
  const SITE_PASSWORD = "kitamenyenangkan";
  const UNLOCK_KEY = "through-the-four-open";
  const MUSIC_CANDIDATES = [
    "audio/coming-up-roses.mp3",
    "audio/theres-only-me-and-you.mp3",
    "audio/theres-only-me-and-you.m4a",
    "audio/theres-only-me-and-you.ogg"
  ];
  const MUSIC_VOLUME = 0.22;
  const ANSWERS = {
    lanjut: "lanjut, sayang",
    pelan: "lanjut, tapi kita omongin pelan-pelan",
    waktu: "aku butuh waktu dulu"
  };

  const lock = document.getElementById("lock");
  const lockForm = document.getElementById("lockForm");
  const lockInput = document.getElementById("lockInput");
  const lockError = document.getElementById("lockError");
  const opening = document.getElementById("opening");
  const startBtn = document.getElementById("startBtn");
  const story = document.getElementById("story");
  const soundBtn = document.getElementById("soundBtn");
  const soundLabel = document.getElementById("soundLabel");
  const bgm = document.getElementById("bgm");
  const chaptersEl = document.getElementById("chapters");
  const stackStage = document.getElementById("stackStage");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCap = document.getElementById("lightboxCap");
  const lightboxClose = document.getElementById("lightboxClose");
  const answerBox = document.getElementById("answerBox");
  const answerText = document.getElementById("answerText");
  const waLink = document.getElementById("waLink");

  const laptopQuery = window.matchMedia("(min-width: 900px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let musicReady = false;
  let musicOn = false;
  let started = false;
  let allPhotos = [];
  let stackPhotos = [];
  let zTop = 5;
  let dragState = null;

  document.body.classList.add("is-locked");

  function isLaptop() {
    return laptopQuery.matches;
  }

  function whatsappUrl(label) {
    const text = `Hai Vian, jawaban aku: ${label}`;
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  function showOpening() {
    lock.hidden = true;
    opening.hidden = false;
  }

  function unlockSite() {
    try { sessionStorage.setItem(UNLOCK_KEY, "1"); } catch (err) {}
    showOpening();
  }

  try {
    if (sessionStorage.getItem(UNLOCK_KEY) === "1") showOpening();
    else lockInput.focus();
  } catch (err) {
    lockInput.focus();
  }

  lockForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (lockInput.value === SITE_PASSWORD) {
      lockError.hidden = true;
      unlockSite();
      return;
    }
    lockError.hidden = false;
    lockInput.value = "";
    lockInput.focus();
  });

  function allMemoryPhotos() {
    const photos = [];
    window.MEMORIES.chapters.forEach((chapter) => {
      chapter.photos.forEach((photo) => photos.push(photo));
    });
    return photos;
  }

  function photosPerRow() {
    return isLaptop() ? 2 : 1;
  }

  function hangTilt(seed) {
    const tilts = [-4.6, 3.2, -2.4, 5.1, -3.5, 2.1, -5.4, 3.8];
    return tilts[seed % tilts.length];
  }

  function renderJourney() {
    const favoriteImg = document.getElementById("favoriteImg");
    favoriteImg.src = window.MEMORIES.favorite.src;

    chaptersEl.innerHTML = "";
    let hangIndex = 0;
    window.MEMORIES.chapters.forEach((chapter) => {
      const section = document.createElement("section");
      section.className = "chapter";
      section.id = chapter.id;
      section.innerHTML = `
        <header class="chapter-head reveal">
          <p class="kicker">${chapter.kicker}</p>
          <h3>${chapter.title}</h3>
          <p>${chapter.lead}</p>
        </header>
      `;

      const photos = chapter.photos.slice();
      const perRow = photosPerRow();
      for (let index = 0; index < photos.length; index += perRow) {
        const row = document.createElement("div");
        row.className = "light-run reveal";
        row.dataset.seed = String(hangIndex);
        photos.slice(index, index + perRow).forEach((photo) => {
          const hang = document.createElement("figure");
          hang.className = "hang";
          hang.tabIndex = 0;
          hang.dataset.src = photo.src;
          hang.dataset.caption = photo.caption;
          hang.dataset.dir = hangIndex % 2 === 0 ? "1" : "-1";
          hang.style.setProperty("--tilt", `${hangTilt(hangIndex)}deg`);
          hang.innerHTML = `
            <span class="clip" aria-hidden="true"></span>
            <img src="${photo.src}" alt="${photo.caption}" loading="lazy" decoding="async" />
            <figcaption>${photo.caption}</figcaption>
          `;
          hang.addEventListener("click", () => openLightbox(photo.src, photo.caption));
          hang.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openLightbox(photo.src, photo.caption);
            }
          });
          row.appendChild(hang);
          hangIndex += 1;
        });
        section.appendChild(row);
      }
      chaptersEl.appendChild(section);
    });
    requestAnimationFrame(layoutLightRuns);
  }

  function curvePoint(width, seed, t) {
    const sag = isLaptop() ? 78 : 58;
    const lift = ((seed % 5) - 2) * 6;
    const y0 = 28 + (seed % 3) * 4;
    const y1 = 34 + ((seed + 1) % 3) * 5;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag + lift) + t * t * y1;
    return { x: t * width, y };
  }

  function layoutLightRuns() {
    document.querySelectorAll(".light-run").forEach((run) => {
      const width = run.clientWidth || 1;
      const seed = Number(run.dataset.seed || 0);
      run.querySelectorAll(".wire, .bulb").forEach((node) => node.remove());

      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "wire");
      svg.setAttribute("viewBox", `0 0 ${width} 160`);
      svg.setAttribute("preserveAspectRatio", "none");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const points = [];
      for (let i = 0; i <= 24; i += 1) {
        const point = curvePoint(width, seed, i / 24);
        points.push(`${i === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
      }
      path.setAttribute("d", points.join(" "));
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "#2c2118");
      path.setAttribute("stroke-width", "2.4");
      path.setAttribute("stroke-linecap", "round");
      svg.appendChild(path);
      run.prepend(svg);

      const bulbCount = isLaptop() ? 16 : 9;
      for (let i = 0; i < bulbCount; i += 1) {
        const t = (i + 0.5) / bulbCount;
        const point = curvePoint(width, seed, t);
        const bulb = document.createElement("span");
        bulb.className = "bulb";
        bulb.style.left = `${point.x}px`;
        bulb.style.top = `${point.y}px`;
        bulb.style.setProperty("--delay", `${((seed * 0.37 + i * 0.53) % 4).toFixed(2)}s`);
        bulb.style.setProperty("--dur", `${(2.8 + ((seed + i) % 5) * 0.45).toFixed(2)}s`);
        bulb.innerHTML = "<i></i>";
        run.appendChild(bulb);
      }

      const hangs = [...run.querySelectorAll(".hang")];
      hangs.forEach((hang, index) => {
        const t = hangs.length === 1 ? 0.5 : 0.28 + index * 0.44;
        const point = curvePoint(width, seed, t);
        hang.style.left = `${point.x}px`;
        hang.style.top = `${point.y + 8}px`;
      });
    });
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function stackCount() {
    return isLaptop() ? 8 : 5;
  }

  function placePolaroid(card, i, total) {
    const stage = stackStage.getBoundingClientRect();
    const spreadX = isLaptop() ? 46 : 18;
    const spreadY = isLaptop() ? 22 : 14;
    const left = Math.max(8, (stage.width - card.offsetWidth) / 2 + (i - (total - 1) / 2) * spreadX);
    const top = 28 + i * spreadY;
    const rot = (i - (total - 1) / 2) * (isLaptop() ? 4.2 : 3.2);
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    card.style.transform = `rotate(${rot}deg)`;
    card.dataset.rot = String(rot);
  }

  function renderStack(photos) {
    stackPhotos = photos;
    stackStage.innerHTML = "";
    photos.forEach((photo, i) => {
      const card = document.createElement("article");
      card.className = "polaroid";
      card.tabIndex = 0;
      card.dataset.src = photo.src;
      card.dataset.caption = photo.caption;
      card.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" /><span>${photo.caption}</span>`;
      card.style.zIndex = String(i + 1);
      stackStage.appendChild(card);
      placePolaroid(card, i, photos.length);
    });
    zTop = photos.length + 1;
  }

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCap.textContent = caption;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
  }

  function onPointerDown(event) {
    const card = event.target.closest(".polaroid");
    if (!card || !stackStage.contains(card)) return;
    card.setPointerCapture(event.pointerId);
    const rot = Number(card.dataset.rot || 0);
    dragState = {
      card,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origLeft: card.offsetLeft,
      origTop: card.offsetTop,
      rot,
      moved: false
    };
    zTop += 1;
    card.style.zIndex = String(zTop);
    card.style.transform = `rotate(${rot}deg) scale(1.03)`;
  }

  function onPointerMove(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    if (Math.hypot(dx, dy) > 6) dragState.moved = true;
    const stage = stackStage.getBoundingClientRect();
    const card = dragState.card;
    const maxLeft = stage.width - card.offsetWidth - 4;
    const maxTop = stage.height - card.offsetHeight - 4;
    const left = Math.min(Math.max(-20, dragState.origLeft + dx), Math.max(4, maxLeft));
    const top = Math.min(Math.max(-10, dragState.origTop + dy), Math.max(4, maxTop));
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }

  function onPointerUp(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const { card, moved, rot } = dragState;
    card.style.transform = `rotate(${rot}deg)`;
    if (!moved) openLightbox(card.dataset.src, card.dataset.caption);
    dragState = null;
  }

  async function findMusic() {
    for (const src of MUSIC_CANDIDATES) {
      try {
        const res = await fetch(src, { method: "HEAD" });
        if (res.ok) return src;
      } catch (err) {
        // file:// or missing file: stay silent
      }
    }
    return null;
  }

  function setSoundUi() {
    soundBtn.hidden = false;
    soundBtn.setAttribute("aria-pressed", musicOn ? "true" : "false");
    if (!musicReady) soundLabel.textContent = "lagunya off";
    else soundLabel.textContent = musicOn ? "lagunya on" : "lagunya off";
  }

  async function startExperience() {
    if (started) return;
    started = true;
    story.hidden = false;
    document.body.classList.remove("is-locked");
    opening.classList.add("is-leaving");
    window.setTimeout(() => {
      opening.hidden = true;
    }, 820);

    renderJourney();
    allPhotos = allMemoryPhotos();
    renderStack(shuffle(allPhotos).slice(0, stackCount()));
    observeReveals();
    bindSway();
    bindLetter();

    const musicSrc = await findMusic();
    if (musicSrc) {
      bgm.src = musicSrc;
      musicReady = true;
      bgm.volume = MUSIC_VOLUME;
      try {
        await bgm.play();
        musicOn = true;
      } catch (err) {
        musicOn = false;
      }
    } else {
      musicReady = false;
      musicOn = false;
    }
    setSoundUi();
    document.getElementById("favorite").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
  }

  function observeReveals() {
    const nodes = document.querySelectorAll(".reveal, .hang, .light-run");
    if (reduceMotion.matches) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-in");
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach((node) => observer.observe(node));
  }

  function bindLetter() {
    const stage = document.getElementById("letterStage");
    if (!stage || stage.dataset.bound) return;
    stage.dataset.bound = "1";
    const settle = () => {
      stage.classList.add("is-shown", "is-stamped", "is-open", "is-letter-out");
    };
    if (reduceMotion.matches) {
      settle();
      return;
    }
    stage.classList.add("is-armed");
    const play = () => {
      if (stage.dataset.played) return;
      stage.dataset.played = "1";
      stage.classList.add("is-shown");
      window.setTimeout(() => stage.classList.add("is-stamped"), 720);
      window.setTimeout(() => stage.classList.add("is-open"), 1480);
      window.setTimeout(() => stage.classList.add("is-letter-out"), 2280);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          play();
          observer.disconnect();
        }
      });
    }, { threshold: 0.28, rootMargin: "0px 0px -10% 0px" });
    observer.observe(stage);
  }

  function bindSway() {
    if (reduceMotion.matches) return;
    let lastY = window.scrollY;
    let velocity = 0;
    let swaying = false;
    const tick = () => {
      velocity *= 0.84;
      document.querySelectorAll(".hang").forEach((hang) => {
        const dir = Number(hang.dataset.dir || 1);
        const sway = Math.max(-8, Math.min(8, velocity * 0.42 * dir));
        hang.style.setProperty("--sway", `${sway.toFixed(2)}deg`);
      });
      if (Math.abs(velocity) > 0.04) requestAnimationFrame(tick);
      else {
        swaying = false;
        document.querySelectorAll(".hang").forEach((hang) => hang.style.setProperty("--sway", "0deg"));
      }
    };
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      velocity += (y - lastY) * 0.09;
      lastY = y;
      if (!swaying) {
        swaying = true;
        requestAnimationFrame(tick);
      }
    }, { passive: true });
  }

  startBtn.addEventListener("click", startExperience);

  soundBtn.addEventListener("click", async () => {
    if (!musicReady) {
      musicOn = false;
      setSoundUi();
      return;
    }
    if (musicOn) {
      bgm.pause();
      musicOn = false;
    } else {
      try {
        await bgm.play();
        musicOn = true;
      } catch (err) {
        musicOn = false;
      }
    }
    setSoundUi();
  });

  shuffleBtn.addEventListener("click", () => {
    renderStack(shuffle(allPhotos).slice(0, stackCount()));
  });

  stackStage.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  stackStage.addEventListener("keydown", (event) => {
    const card = event.target.closest(".polaroid");
    if (!card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(card.dataset.src, card.dataset.caption);
    }
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  document.getElementById("choices").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-answer]");
    if (!button) return;
    const key = button.dataset.answer;
    const label = ANSWERS[key] || button.dataset.label;
    document.querySelectorAll("#choices button").forEach((item) => {
      item.classList.toggle("is-picked", item === button);
    });
    answerText.textContent = label;
    const href = whatsappUrl(label);
    waLink.href = href;
    answerBox.hidden = false;
    answerBox.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "nearest" });
    window.open(href, "_blank", "noopener");
  });

  let laptopLayout = isLaptop();
  window.addEventListener("resize", () => {
    if (!started || dragState) return;
    if (isLaptop() !== laptopLayout) {
      laptopLayout = isLaptop();
      renderJourney();
      observeReveals();
    } else {
      layoutLightRuns();
    }
    renderStack(stackPhotos);
  });
})();
