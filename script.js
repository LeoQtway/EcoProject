(() => {
  "use strict";

  /* ---------- Navigation ---------- */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  const setMenu = (open) => {
    navMenu.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  navToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("is-open")));
  navMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = [...navMenu.querySelectorAll("a[href^='#']")];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Scroll reveal + counters ---------- */
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const start = performance.now();
    const dur = 1400;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      entry.target.querySelectorAll("[data-count]").forEach(animateCount);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    revealObserver.observe(el);
  });

  /* ---------- Future outlook toggle ---------- */
  const scenarioBtns = document.querySelectorAll("[data-scenario]");
  const panels = document.querySelectorAll("[data-panel]");
  const meterFill = document.getElementById("meterFill");
  const meterVal = document.getElementById("meterVal");

  const setScenario = (name) => {
    scenarioBtns.forEach((b) => {
      const active = b.dataset.scenario === name;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    panels.forEach((p) => p.classList.toggle("is-dim", p.dataset.panel !== name));
    const bad = name === "continue";
    meterFill.classList.toggle("is-bad", bad);
    meterVal.textContent = bad ? "Shrinking fast" : "Stable & recovering";
  };
  scenarioBtns.forEach((b) => b.addEventListener("click", () => setScenario(b.dataset.scenario)));
  setScenario("now");

  /* ---------- Eco-action checklist ---------- */
  const STORAGE_KEY = "eco-checklist-v2";
  const boxes = [...document.querySelectorAll("#checklist input[type='checkbox']")];
  const ringFg = document.getElementById("ringFg");
  const ringVal = document.getElementById("ringVal");
  const ring = ringFg.closest(".ring");
  const countEl = document.getElementById("checklistCount");
  const msgEl = document.getElementById("checklistMsg");
  const CIRC = 2 * Math.PI * 52;

  const messages = [
    [0, "Every journey starts with one step. Pick your first habit!"],
    [1, "Great start! One habit is already a real change."],
    [35, "You're building momentum. Keep going!"],
    [70, "Impressive! Small actions really add up."],
    [100, "Amazing! Every action counts—especially together 🌳"],
  ];

  const load = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
  };
  const save = (values) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(values)); } catch { /* storage unavailable */ }
  };

  const updateChecklist = () => {
    const checked = boxes.filter((b) => b.checked);
    const pct = Math.round((checked.length / boxes.length) * 100);
    ringFg.style.strokeDashoffset = String(CIRC * (1 - pct / 100));
    ringVal.textContent = pct + "%";
    ring.classList.toggle("is-complete", pct === 100);
    countEl.textContent = `${checked.length} of ${boxes.length} habits`;
    let msg = messages[0][1];
    for (const [min, text] of messages) {
      if ((min === 1 ? checked.length >= 1 : pct >= min)) msg = text;
    }
    msgEl.textContent = msg;
    save(checked.map((b) => b.value));
  };

  const saved = load();
  boxes.forEach((b) => {
    b.checked = saved.includes(b.value);
    b.addEventListener("change", updateChecklist);
  });
  document.getElementById("checklistReset").addEventListener("click", () => {
    boxes.forEach((b) => { b.checked = false; });
    updateChecklist();
  });
  updateChecklist();

  /* ---------- Media kit filters ---------- */
  const filters = document.querySelectorAll(".filter");
  const mediaCards = document.querySelectorAll(".media-card");
  filters.forEach((f) => f.addEventListener("click", () => {
    const type = f.dataset.filter;
    filters.forEach((x) => {
      x.classList.toggle("is-active", x === f);
      x.setAttribute("aria-pressed", String(x === f));
    });
    mediaCards.forEach((c) => {
      const show = type === "all" || c.dataset.type === type;
      c.classList.toggle("is-hidden", !show);
      if (show) c.classList.add("is-visible");
    });
  }));

  /* ---------- Audience Quiz ---------- */
  const quizForm = document.getElementById("audienceQuiz");
  const quizResult = document.getElementById("quizResult");
  const quizReset = document.getElementById("quizReset");

  quizForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fieldsets = [...quizForm.querySelectorAll(".quiz-q")];
    let score = 0;

    fieldsets.forEach((fs) => {
      const correct = fs.dataset.correct;
      const chosen = fs.querySelector("input[type='radio']:checked");
      fs.classList.remove("is-correct", "is-wrong");
      if (chosen && chosen.value === correct) {
        score += 1;
        fs.classList.add("is-correct");
      } else {
        fs.classList.add("is-wrong");
      }
    });

    quizResult.classList.add("is-visible");
    quizResult.textContent = `Score: ${score} of ${fieldsets.length}. ${
      score === fieldsets.length
        ? "Great job! You caught all the key points from the talk."
        : "Good try! Review the highlighted questions and try again."
    }`;
  });

  quizReset.addEventListener("click", () => {
    quizForm.reset();
    quizForm.querySelectorAll(".quiz-q").forEach((fs) => fs.classList.remove("is-correct", "is-wrong"));
    quizResult.textContent = "";
    quizResult.classList.remove("is-visible");
  });

  /* ---------- Ambient forest sound (Web Audio, no files needed) ---------- */
  const soundBtns = document.querySelectorAll("[data-sound-toggle]");
  const volumeInput = document.getElementById("volume");
  let ctx = null;
  let master = null;
  let birdTimer = null;
  let playing = false;

  const buildAudio = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const len = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 600;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.5;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.25;
    lfo.connect(lfoGain).connect(windGain.gain);

    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.05;
    const lfo2Gain = ctx.createGain();
    lfo2Gain.gain.value = 250;
    lfo2.connect(lfo2Gain).connect(filter.frequency);

    noise.connect(filter).connect(windGain).connect(master);
    noise.start();
    lfo.start();
    lfo2.start();
  };

  const chirp = () => {
    if (!ctx || !playing) return;
    const now = ctx.currentTime;
    const notes = 2 + Math.floor(Math.random() * 4);
    const base = 2200 + Math.random() * 1800;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(master); }

    for (let i = 0; i < notes; i++) {
      const t = now + i * (0.09 + Math.random() * 0.05);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.5), t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(base * 0.8, t + 0.08);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g).connect(pan || master);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  };

  const scheduleBirds = () => {
    clearTimeout(birdTimer);
    if (!playing) return;
    chirp();
    birdTimer = setTimeout(scheduleBirds, 1200 + Math.random() * 3500);
  };

  const targetVolume = () => (Number(volumeInput.value) / 100) * 0.8;

  const updateButtons = () => {
    soundBtns.forEach((b) => {
      b.setAttribute("aria-pressed", String(playing));
      const icon = b.querySelector(".sound-btn__icon");
      const label = b.querySelector(".sound-btn__label");
      if (icon) icon.textContent = playing ? "🔊" : "🔈";
      if (label) {
        const isPreview = b.closest(".media-card");
        label.textContent = isPreview
          ? (playing ? "Stop ambience" : "Preview ambience")
          : (playing ? "Sound on" : "Sound off");
      }
    });
  };

  const toggleSound = async () => {
    if (!ctx) buildAudio();
    if (ctx.state === "suspended") await ctx.resume();
    playing = !playing;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(playing ? targetVolume() : 0, now + 1.2);
    if (playing) scheduleBirds(); else clearTimeout(birdTimer);
    updateButtons();
  };

  soundBtns.forEach((b) => b.addEventListener("click", toggleSound));
  volumeInput.addEventListener("input", () => {
    if (ctx && playing) master.gain.setTargetAtTime(targetVolume(), ctx.currentTime, 0.1);
  });
})();