/* CamTech Applied ML & AI Club — Modular Interactive UX & Live Labs */
(function () {
  "use strict";

  var REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-ready");

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function palette() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      dark: dark,
      bg: cssVar("--bg") || (dark ? "#171311" : "#f8f5ef"),
      card: cssVar("--card") || (dark ? "#221c19" : "#fffdf9"),
      ink: cssVar("--ink") || (dark ? "#f5efe6" : "#2a1f1a"),
      body: cssVar("--body") || (dark ? "#d5cbc0" : "#4d423c"),
      muted: cssVar("--muted") || (dark ? "#a6998e" : "#6b5f58"),
      line: cssVar("--line") || (dark ? "#362d28" : "#e6dfd3"),
      line2: cssVar("--line-2") || (dark ? "#4a3e37" : "#d6ccbc"),
      red: cssVar("--red") || (dark ? "#e56554" : "#c8402f"),
      redTint: cssVar("--red-tint") || (dark ? "rgba(229,101,84,0.16)" : "#fbeee9"),
      gold: cssVar("--gold") || (dark ? "#e0ae4e" : "#c9962f"),
      green: cssVar("--green") || (dark ? "#4ec48b" : "#247851")
    };
  }

  function setupCanvas(canvas) {
    if (!canvas) return null;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.floor(rect.width));
    var h = Math.max(1, Math.floor(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  /* ---------- 1. Navigation, Scroll Progress, Theme, Reveal ---------- */
  var nav = document.getElementById("nav");
  var menuBtn = document.getElementById("menu-btn");
  var navLinksWrap = document.getElementById("nav-links");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("#nav-links a"));
  var navIndicator = document.getElementById("nav-indicator");
  var progressBar = document.getElementById("scroll-progress");
  var backTop = document.getElementById("back-top");
  var themeToggle = document.getElementById("theme-toggle");

  function updateThemeButton() {
    if (!themeToggle) return;
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
    themeToggle.setAttribute("title", isDark ? "Switch to Warm Paper (light)" : "Switch to Warm Night Lab (dark)");
  }
  updateThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("camtech-theme", next);
      } catch (e) {}
      updateThemeButton();
      window.dispatchEvent(new CustomEvent("camtech:themechange"));
    });
  }

  function closeMobileMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.forEach(function (a) {
      a.addEventListener("click", closeMobileMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        closeMobileMenu();
      }
    });
  }

  function moveNavIndicator(link) {
    if (!navIndicator || !navLinksWrap || !link) return;
    if (window.innerWidth <= 1080) {
      navIndicator.style.opacity = "0";
      return;
    }
    var left = link.offsetLeft - 5;
    navIndicator.style.width = link.offsetWidth + "px";
    navIndicator.style.transform = "translateX(" + left + "px)";
    navIndicator.style.opacity = "1";
  }

  function setActiveNav(sectionId) {
    var activeLink = null;
    navLinks.forEach(function (a) {
      var match = a.getAttribute("data-section") === sectionId;
      a.classList.toggle("active", match);
      if (match) activeLink = a;
    });
    if (activeLink) moveNavIndicator(activeLink);
  }

  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
      if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";
      if (nav) nav.classList.toggle("scrolled", y > 24);
      if (backTop) backTop.classList.toggle("visible", y > 520);
      scrollTick = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
    });
  }

  var sectionIds = ["overview", "vision", "structure", "curriculum", "safety", "projects"];
  var sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    }, { rootMargin: "-35% 0px -52% 0px", threshold: 0.01 });
    sections.forEach(function (s) { spy.observe(s); });
  }
  setActiveNav("overview");

  window.addEventListener("resize", function () {
    var cur = document.querySelector("#nav-links a.active");
    if (cur) moveNavIndicator(cur);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      var cur = document.querySelector("#nav-links a.active");
      if (cur) moveNavIndicator(cur);
    });
  }

  /* Overview band pointer spotlight */
  var overviewBand = document.getElementById("overview-band");
  if (overviewBand && !REDUCED_MOTION) {
    overviewBand.addEventListener("pointermove", function (e) {
      var r = overviewBand.getBoundingClientRect();
      overviewBand.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      overviewBand.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  }

  /* Progressive Scroll Reveal */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !REDUCED_MOTION) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    revealEls.forEach(function (el) { revObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- 2. Hero Interactive ML Stage ---------- */
  (function initHeroLab() {
    var canvas = document.getElementById("hero-lab-canvas");
    if (!canvas) return;

    var modeTabs = Array.prototype.slice.call(document.querySelectorAll("[data-hero-mode]"));
    var hintEl = document.getElementById("hero-stage-hint");
    var pulseBtn = document.getElementById("hero-pulse-btn");
    var classBtn = document.getElementById("hero-class-btn");
    var resetBtn = document.getElementById("hero-reset-btn");
    var captionEl = document.getElementById("hero-caption");
    var readoutEl = document.getElementById("hero-readout");

    var mode = "neural";
    var layers = [3, 5, 4, 2];
    var layerNames = ["Input", "Hidden 1", "Hidden 2", "Output"];
    var hoverPt = { x: -999, y: -999, active: false };
    var pulses = [];
    var passCount = 1;
    var activeClass = 0; // 0 = Red, 1 = Gold
    var inView = true;
    var rafId = null;

    var defaultPoints = [
      { x: 0.20, y: 0.34, c: 0 }, { x: 0.27, y: 0.26, c: 0 }, { x: 0.32, y: 0.44, c: 0 },
      { x: 0.18, y: 0.56, c: 0 }, { x: 0.38, y: 0.32, c: 0 }, { x: 0.25, y: 0.66, c: 0 },
      { x: 0.68, y: 0.30, c: 1 }, { x: 0.76, y: 0.48, c: 1 }, { x: 0.63, y: 0.62, c: 1 },
      { x: 0.80, y: 0.68, c: 1 }, { x: 0.56, y: 0.74, c: 1 }, { x: 0.72, y: 0.22, c: 1 }
    ];
    var boundaryPoints = defaultPoints.map(function (p) { return { x: p.x, y: p.y, c: p.c }; });

    function computeNeuralNodes(w, h) {
      var padX = Math.max(54, w * 0.12);
      var spanX = w - padX * 2;
      var nodes = [];
      for (var l = 0; l < layers.length; l++) {
        var count = layers[l];
        var x = padX + (spanX * l) / (layers.length - 1);
        var col = [];
        var topPad = 42;
        var usableH = h - 76;
        for (var i = 0; i < count; i++) {
          var y = count === 1 ? h / 2 : topPad + (usableH * (i + 0.5)) / count;
          col.push({ x: x, y: y, l: l, i: i });
        }
        nodes.push(col);
      }
      return nodes;
    }

    function scoreRBF(nx, ny) {
      var s = 0;
      for (var i = 0; i < boundaryPoints.length; i++) {
        var p = boundaryPoints[i];
        var dx = nx - p.x;
        var dy = ny - p.y;
        var k = Math.exp(-(dx * dx + dy * dy) / 0.045);
        s += (p.c === 0 ? 1 : -1) * k;
      }
      return s;
    }

    function boundaryAccuracy() {
      var ok = 0;
      for (var i = 0; i < boundaryPoints.length; i++) {
        var p = boundaryPoints[i];
        var pred = scoreRBF(p.x, p.y) >= 0 ? 0 : 1;
        if (pred === p.c) ok++;
      }
      return Math.round((ok / boundaryPoints.length) * 100);
    }

    function drawNeural(ctx, w, h, pal, now) {
      var nodes = computeNeuralNodes(w, h);
      var hoveredNode = null;
      var bestDist = 48;

      if (hoverPt.active) {
        nodes.forEach(function (col) {
          col.forEach(function (n) {
            var d = Math.hypot(n.x - hoverPt.x, n.y - hoverPt.y);
            if (d < bestDist) {
              bestDist = d;
              hoveredNode = n;
            }
          });
        });
      }

      // Advance active pulses
      var maxProgress = 0;
      for (var p = pulses.length - 1; p >= 0; p--) {
        pulses[p].t = (now - pulses[p].start) / 1150;
        if (pulses[p].t > 1.05) {
          pulses.splice(p, 1);
        } else if (pulses[p].t > maxProgress) {
          maxProgress = pulses[p].t;
        }
      }

      // Draw edges
      for (var l = 0; l < nodes.length - 1; l++) {
        var aCol = nodes[l];
        var bCol = nodes[l + 1];
        for (var i = 0; i < aCol.length; i++) {
          for (var j = 0; j < bCol.length; j++) {
            var a = aCol[i];
            var b = bCol[j];
            var lit = hoveredNode && ((hoveredNode.l === l && hoveredNode.i === i) || (hoveredNode.l === l + 1 && hoveredNode.i === j));
            var pulseGlow = 0;
            for (var q = 0; q < pulses.length; q++) {
              var layerPos = pulses[q].t * (layers.length - 1) - l;
              if (layerPos >= 0 && layerPos <= 1) {
                pulseGlow = Math.max(pulseGlow, Math.sin(layerPos * Math.PI));
              }
            }
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            if (pulseGlow > 0.05) {
              ctx.strokeStyle = pal.red;
              ctx.globalAlpha = 0.2 + 0.65 * pulseGlow;
              ctx.lineWidth = 1.2 + 1.6 * pulseGlow;
            } else if (lit) {
              ctx.strokeStyle = pal.red;
              ctx.globalAlpha = 0.72;
              ctx.lineWidth = 2;
            } else {
              ctx.strokeStyle = pal.line2;
              ctx.globalAlpha = 0.7;
              ctx.lineWidth = 1.1;
            }
            ctx.stroke();
            ctx.globalAlpha = 1;

            // Traveling signal dot
            for (var r = 0; r < pulses.length; r++) {
              var lp = pulses[r].t * (layers.length - 1) - l;
              if (lp >= 0 && lp <= 1 && (i + j) % 2 === 0) {
                var sx = a.x + (b.x - a.x) * lp;
                var sy = a.y + (b.y - a.y) * lp;
                ctx.beginPath();
                ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
                ctx.fillStyle = pal.gold;
                ctx.fill();
              }
            }
          }
        }
      }

      // Layer labels & nodes
      ctx.font = "600 11px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      for (var c = 0; c < nodes.length; c++) {
        ctx.fillStyle = pal.muted;
        ctx.fillText(layerNames[c].toUpperCase(), nodes[c][0].x, 22);

        for (var k = 0; k < nodes[c].length; k++) {
          var node = nodes[c][k];
          var isHover = hoveredNode && hoveredNode.l === c && hoveredNode.i === k;
          var wave = 0;
          for (var s = 0; s < pulses.length; s++) {
            var distLayer = Math.abs(pulses[s].t * (layers.length - 1) - c);
            if (distLayer < 0.45) wave = Math.max(wave, 1 - distLayer / 0.45);
          }

          var radius = isHover ? 11.5 : 8.5 + wave * 2.8;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 4, 0, Math.PI * 2);
          ctx.fillStyle = c === layers.length - 1 ? pal.redTint : (wave > 0.1 || isHover ? pal.redTint : "transparent");
          ctx.fill();

          ctx.beginPath();
          ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = c === 0 ? pal.gold : (c === layers.length - 1 ? pal.red : pal.card);
          ctx.fill();
          ctx.lineWidth = isHover || wave > 0.2 ? 2.4 : 1.8;
          ctx.strokeStyle = c === 0 ? pal.gold : (c === layers.length - 1 ? pal.red : (wave > 0.2 || isHover ? pal.red : pal.ink));
          ctx.stroke();
        }
      }
    }

    function drawBoundary(ctx, w, h, pal) {
      var step = 12;
      for (var x = 0; x < w; x += step) {
        for (var y = 0; y < h; y += step) {
          var v = scoreRBF((x + step / 2) / w, (y + step / 2) / h);
          var mag = Math.min(0.24, Math.abs(v) * 0.16);
          ctx.fillStyle = v >= 0
            ? (pal.dark ? "rgba(229, 101, 84, " + mag + ")" : "rgba(200, 64, 47, " + mag + ")")
            : (pal.dark ? "rgba(224, 174, 78, " + mag + ")" : "rgba(201, 150, 47, " + mag + ")");
          ctx.fillRect(x, y, step, step);
        }
      }

      // Draw soft boundary contour dots where |v| is small
      ctx.fillStyle = pal.ink;
      ctx.globalAlpha = 0.32;
      for (var bx = 4; bx < w; bx += 7) {
        for (var by = 4; by < h; by += 7) {
          var bv = Math.abs(scoreRBF(bx / w, by / h));
          if (bv < 0.06) {
            ctx.fillRect(bx, by, 2.2, 2.2);
          }
        }
      }
      ctx.globalAlpha = 1;

      // Points
      for (var i = 0; i < boundaryPoints.length; i++) {
        var pt = boundaryPoints[i];
        var px = pt.x * w;
        var py = pt.y * h;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = pt.c === 0 ? pal.red : pal.gold;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = pal.card;
        ctx.stroke();
      }
    }

    function render(now) {
      var info = setupCanvas(canvas);
      if (!info) return;
      var pal = palette();
      info.ctx.clearRect(0, 0, info.w, info.h);

      if (mode === "neural") {
        drawNeural(info.ctx, info.w, info.h, pal, now || performance.now());
      } else {
        drawBoundary(info.ctx, info.w, info.h, pal);
      }

      if (mode === "neural" && pulses.length > 0 && !REDUCED_MOTION && inView) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    }

    function triggerPulse() {
      passCount++;
      if (readoutEl) readoutEl.textContent = "Pass #" + passCount + " · Forward signal propagated";
      if (REDUCED_MOTION) {
        render(performance.now());
        return;
      }
      pulses.push({ start: performance.now(), t: 0 });
      if (!rafId) rafId = requestAnimationFrame(render);
    }

    function setMode(nextMode) {
      mode = nextMode;
      modeTabs.forEach(function (t) {
        var active = t.getAttribute("data-hero-mode") === mode;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      if (mode === "neural") {
        if (pulseBtn) pulseBtn.hidden = false;
        if (classBtn) classBtn.hidden = true;
        if (resetBtn) resetBtn.hidden = true;
        if (hintEl) hintEl.textContent = "Move cursor to light paths · Click any node to send a forward pass";
        if (captionEl) captionEl.textContent = "Interactive model diagram · 4-layer feed-forward signal propagation";
        if (readoutEl) readoutEl.textContent = "Pass #" + passCount + " · Ready";
      } else {
        if (pulseBtn) pulseBtn.hidden = true;
        if (classBtn) classBtn.hidden = false;
        if (resetBtn) resetBtn.hidden = false;
        if (hintEl) hintEl.textContent = "Click anywhere on the canvas to place a sample and update the RBF boundary";
        if (captionEl) captionEl.textContent = "Interactive 2D classifier · RBF kernel decision surface";
        if (readoutEl) readoutEl.textContent = boundaryPoints.length + " points · Train fit " + boundaryAccuracy() + "%";
      }
      render(performance.now());
    }

    modeTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        setMode(tab.getAttribute("data-hero-mode"));
      });
    });

    if (pulseBtn) pulseBtn.addEventListener("click", triggerPulse);

    if (classBtn) {
      classBtn.addEventListener("click", function () {
        activeClass = activeClass === 0 ? 1 : 0;
        classBtn.textContent = activeClass === 0 ? "Placing: Class A (Red)" : "Placing: Class B (Gold)";
        classBtn.classList.toggle("is-a", activeClass === 0);
        classBtn.classList.toggle("is-b", activeClass === 1);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        boundaryPoints = defaultPoints.map(function (p) { return { x: p.x, y: p.y, c: p.c }; });
        if (readoutEl) readoutEl.textContent = boundaryPoints.length + " points · Train fit " + boundaryAccuracy() + "%";
        render(performance.now());
      });
    }

    canvas.addEventListener("pointermove", function (e) {
      if (mode !== "neural") return;
      var r = canvas.getBoundingClientRect();
      hoverPt.x = e.clientX - r.left;
      hoverPt.y = e.clientY - r.top;
      hoverPt.active = true;
      if (!rafId) render(performance.now());
    });

    canvas.addEventListener("pointerleave", function () {
      hoverPt.active = false;
      if (mode === "neural" && !rafId) render(performance.now());
    });

    canvas.addEventListener("click", function (e) {
      if (mode === "neural") {
        triggerPulse();
      } else {
        var r = canvas.getBoundingClientRect();
        var nx = Math.min(0.96, Math.max(0.04, (e.clientX - r.left) / r.width));
        var ny = Math.min(0.94, Math.max(0.06, (e.clientY - r.top) / r.height));
        boundaryPoints.push({ x: nx, y: ny, c: activeClass });
        if (readoutEl) readoutEl.textContent = boundaryPoints.length + " points · Train fit " + boundaryAccuracy() + "%";
        render(performance.now());
      }
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && pulses.length > 0 && !rafId && !REDUCED_MOTION) {
          rafId = requestAnimationFrame(render);
        }
      }).observe(canvas);
    }

    window.addEventListener("resize", function () { render(performance.now()); });
    window.addEventListener("camtech:themechange", function () { render(performance.now()); });
    setMode("neural");
  })();

  /* ---------- 3. Learning Path Finder ---------- */
  (function initPathFinder() {
    var hasProj = "yes";
    var wantLearn = "yes";
    var projBtns = Array.prototype.slice.call(document.querySelectorAll("[data-pf-proj]"));
    var learnBtns = Array.prototype.slice.call(document.querySelectorAll("[data-pf-learn]"));
    var pathCards = Array.prototype.slice.call(document.querySelectorAll("[data-path]"));
    var matchName = document.getElementById("pf-match-name");
    var matchWhy = document.getElementById("pf-match-why");

    var copy = {
      learn: {
        name: "Learn Machine Learning",
        why: "Follow the year curriculum and all workshops, practising on a dataset provided by the leads or a public one."
      },
      train: {
        name: "Train Your Project Model",
        why: "Attend the workshops and use the follow-up sessions through chat as trainer time on your own data and model."
      },
      both: {
        name: "Both (recommended)",
        why: "Follow the curriculum and apply each topic directly to your own project."
      }
    };

    function applyPath(key) {
      pathCards.forEach(function (c) {
        c.classList.toggle("is-selected", c.getAttribute("data-path") === key);
      });
      if (matchName && copy[key]) matchName.textContent = copy[key].name;
      if (matchWhy && copy[key]) matchWhy.textContent = copy[key].why;
    }

    function recompute() {
      projBtns.forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-pf-proj") === hasProj); });
      learnBtns.forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-pf-learn") === wantLearn); });

      var selected = "both";
      if (hasProj === "no") selected = "learn";
      else if (wantLearn === "no") selected = "train";
      applyPath(selected);
    }

    projBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        hasProj = b.getAttribute("data-pf-proj");
        recompute();
      });
    });
    learnBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        wantLearn = b.getAttribute("data-pf-learn");
        recompute();
      });
    });
    pathCards.forEach(function (c) {
      c.addEventListener("click", function () {
        applyPath(c.getAttribute("data-path"));
      });
    });
  })();

  /* ---------- 4. Interactive Org Chart & SVG Connectors ---------- */
  var orgApi = (function initOrgChart() {
    var shell = document.getElementById("org-shell");
    var svg = document.getElementById("org-svg");
    var people = Array.prototype.slice.call(document.querySelectorAll("[data-leader]"));
    var filters = Array.prototype.slice.call(document.querySelectorAll("[data-org-filter]"));
    var lfRole = document.getElementById("lf-role");
    var lfName = document.getElementById("lf-name");
    var lfDesc = document.getElementById("lf-desc");
    var lfLine = document.getElementById("lf-line");
    var lfStatus = document.getElementById("lf-status");

    var leadersData = {
      dechkunn: {
        role: "Current Supervisor and Faculty Advisor",
        name: "Dechkunn Chhay",
        desc: "Supervises the club and supports its vision and ambitions.",
        line: "Faculty Advisor -> Supervises Heng Panhavuth & the 8 student leaders",
        status: "Faculty Advisor"
      },
      panhavuth: {
        role: "President & Founder",
        name: "Heng Panhavuth",
        desc: "Leads the club overall; external relations and partnerships; curriculum management; workshop and conference management; AI training delivered with fellow members and instructors.",
        line: "Supervised by Dechkunn Chhay · Supported by Deputies Chea Mengly & Yan Nazim",
        status: "Club Founder & Student Lead"
      },
      mengly: {
        role: "Executive Vice President · Deputy to the President",
        name: "Chea Mengly",
        desc: "Supports the President across all club operations; coordinates the Vice Presidents and tracks progress on workshops, curriculum and events.",
        line: "Co-founder & First Deputy · Coordinates all Vice Presidents",
        status: "Deputy to the President"
      },
      nazim: {
        role: "Vice President, Learning Design & Conferences",
        name: "Yan Nazim",
        desc: "Sources materials, teaches sessions, designs session formats and organises conferences.",
        line: "Co-founder & Second Deputy · Reports to President & Executive VP",
        status: "Second Deputy"
      },
      tamkhin: {
        role: "Vice President, Academic Affairs",
        name: "Tam Khin",
        desc: "Lead teaching assistant; oversees curriculum, workshops and conferences.",
        line: "Vice President · Coordinated with Executive VP Chea Mengly",
        status: "Lead Teaching Assistant"
      },
      sambath: {
        role: "Vice President, Instruction & Learning Resources",
        name: "Ratanak Sambath",
        desc: "Teaches sessions; sources learning materials and sets their format.",
        line: "Vice President · Instruction & Learning Resources",
        status: "Instructor & Resource Lead"
      },
      vathana: {
        role: "Vice President, Instruction & Instructional Design",
        name: "Lorn Serey Vathana",
        desc: "Teaches sessions and designs learning formats.",
        line: "Vice President · Instruction & Instructional Design",
        status: "Instructor & Learning Designer"
      },
      bovath: {
        role: "Vice President, Hands-on Training & Workshops",
        name: "Bo Vath",
        desc: "Hands-on trainer and instructor; organises workshops.",
        line: "Vice President · Weekly Monday Workshops",
        status: "Hands-on Trainer"
      },
      vitt: {
        role: "Vice President, Teaching Materials & Standards",
        name: "Leu Davitt",
        desc: "Develops teaching formats and learning materials.",
        line: "Vice President · Teaching Materials & Standards",
        status: "Materials & Standards Lead"
      }
    };

    var activeLeaderId = "panhavuth";

    function drawConnectors() {
      if (!shell || !svg) return;
      if (window.innerWidth <= 900) {
        svg.innerHTML = "";
        return;
      }
      var sRect = shell.getBoundingClientRect();
      var sup = shell.querySelector('[data-leader="dechkunn"]');
      var pres = shell.querySelector('[data-leader="panhavuth"]');
      var dep = shell.querySelector('[data-leader="mengly"]');
      var sec = shell.querySelector('[data-leader="nazim"]');
      var vps = Array.prototype.slice.call(shell.querySelectorAll("#vps-grid .person"));
      if (!sup || !pres || !dep || !sec || !vps.length) return;

      function rel(el) {
        var r = el.getBoundingClientRect();
        return {
          l: r.left - sRect.left,
          r: r.right - sRect.left,
          t: r.top - sRect.top,
          b: r.bottom - sRect.top,
          cx: r.left - sRect.left + r.width / 2,
          cy: r.top - sRect.top + r.height / 2
        };
      }

      var rSup = rel(sup);
      var rPres = rel(pres);
      var rDep = rel(dep);
      var rSec = rel(sec);

      var paths = [];
      // Supervision dashed line straight down from Dechkunn to the center executive card (Mengly)
      var supLit = activeLeaderId === "dechkunn" || activeLeaderId === "panhavuth";
      paths.push('<path class="is-dash' + (supLit ? " is-lit" : "") + '" d="M ' + rSup.cx + " " + rSup.b + " L " + rSup.cx + " " + rDep.t + '" />');

      // Deputy solid bridges: Heng Panhavuth <-> Mengly <-> Nazim
      var depLit = activeLeaderId === "panhavuth" || activeLeaderId === "mengly";
      var secLit = activeLeaderId === "mengly" || activeLeaderId === "nazim";
      paths.push('<path class="' + (depLit ? "is-lit" : "") + '" d="M ' + rPres.r + " " + rPres.cy + " L " + rDep.l + " " + rDep.cy + '" />');
      paths.push('<path class="' + (secLit ? "is-lit" : "") + '" d="M ' + rDep.r + " " + rDep.cy + " L " + rSec.l + " " + rSec.cy + '" />');

      // Trunk down from center executive card (Mengly) to VP bus
      var trunkX = rDep.cx;
      var trunkStartY = rDep.b;
      var firstVpTop = rel(vps[0]).t;
      var busY = trunkStartY + (firstVpTop - trunkStartY) * 0.55;
      var vpLit = ["tamkhin", "sambath", "vathana", "bovath", "vitt"].indexOf(activeLeaderId) !== -1;

      paths.push('<path class="' + (vpLit || depLit || secLit ? "is-lit" : "") + '" d="M ' + trunkX + " " + trunkStartY + " L " + trunkX + " " + busY + '" />');

      // Connect top row of VPs cleanly
      var topVps = vps.slice(0, window.innerWidth <= 1080 ? 2 : 3);
      var leftX = rel(topVps[0]).cx;
      var rightX = rel(topVps[topVps.length - 1]).cx;
      paths.push('<path class="' + (vpLit ? "is-lit" : "") + '" d="M ' + leftX + " " + busY + " L " + rightX + " " + busY + '" />');

      topVps.forEach(function (vp) {
        var rVp = rel(vp);
        var id = vp.getAttribute("data-leader");
        paths.push('<path class="' + (activeLeaderId === id ? "is-lit" : "") + '" d="M ' + rVp.cx + " " + busY + " L " + rVp.cx + " " + rVp.t + '" />');
      });

      svg.setAttribute("viewBox", "0 0 " + Math.max(1, sRect.width) + " " + Math.max(1, sRect.height));
      svg.innerHTML = paths.join("");
    }

    function selectLeader(id) {
      var data = leadersData[id];
      if (!data) return;
      activeLeaderId = id;
      people.forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-leader") === id);
      });
      if (lfRole) lfRole.textContent = data.role;
      if (lfName) lfName.textContent = data.name;
      if (lfDesc) lfDesc.textContent = data.desc;
      if (lfLine) lfLine.textContent = data.line;
      if (lfStatus) lfStatus.textContent = data.status;
      drawConnectors();
    }

    people.forEach(function (p) {
      p.addEventListener("click", function () {
        selectLeader(p.getAttribute("data-leader"));
      });
    });

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-org-filter");
        filters.forEach(function (x) { x.classList.toggle("active", x === btn); });
        people.forEach(function (p) {
          var groups = (p.getAttribute("data-group") || "").split(" ");
          p.classList.toggle("is-dim", f !== "all" && groups.indexOf(f) === -1);
        });
      });
    });

    window.addEventListener("resize", drawConnectors);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawConnectors);
    }
    setTimeout(drawConnectors, 60);

    return { selectLeader: selectLeader };
  })();

  /* ---------- 5. Curriculum Tabs, Year 3 Chips, Calendar & Tools ---------- */
  var curriculumApi = (function initCurriculum() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-year-tab]"));
    var yearCards = Array.prototype.slice.call(document.querySelectorAll("[data-year]"));

    function setYear(val) {
      tabs.forEach(function (t) {
        var active = t.getAttribute("data-year-tab") === val;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      yearCards.forEach(function (card) {
        var show = val === "all" || card.getAttribute("data-year") === val;
        card.hidden = !show;
      });
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        setYear(tab.getAttribute("data-year-tab"));
      });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var next = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
          tabs[next].focus();
          tabs[next].click();
        }
      });
    });

    // Year 3 updated chips
    var y3Chips = Array.prototype.slice.call(document.querySelectorAll("[data-y3-chip]"));
    var y3Detail = document.getElementById("y3-chip-detail");
    var y3Copy = {
      mc: "<b>Monte Carlo simulation:</b> Generate synthetic random trials with known probabilities, check convergence across sample counts, and verify uncertainty bounds before running on real data.",
      ts: "<b>Time series forecasting:</b> Simulate trend and seasonal components first, fit forecasting models (with optional HMMs), and backtest against a naive baseline on held-out dates.",
      bayes: "<b>Bayesian inference (optional):</b> Simulate data from known prior parameters, update posteriors as observations arrive, and verify parameter recovery.",
      rl: "<b>Reinforcement learning:</b> Test agents in simple simulated environments with known optimal policies before evaluating reward stability.",
      genai: "<b>Generative AI:</b> Evaluate sample quality, diversity, and failure cases against baselines with clear evaluation checks."
    };
    y3Chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var k = chip.getAttribute("data-y3-chip");
        y3Chips.forEach(function (c) { c.classList.toggle("active", c === chip); });
        if (y3Detail && y3Copy[k]) y3Detail.innerHTML = y3Copy[k];
      });
    });

    // Academic Calendar Timeline
    var calNodes = Array.prototype.slice.call(document.querySelectorAll("[data-cal]"));
    var calDetail = document.getElementById("timeline-detail");
    var calInfo = [
      "<strong>Sat 19 Dec 2026 · Intro workshop for all years:</strong> Launches the Kick-off phase before regular Monday 1:30–4:30 PM workshops begin.",
      "<strong>21 Dec 2026 – 22 Jan 2027 · Kick-off phase:</strong> Teams form, pick projects/datasets, and build first baseline models (Year 3 begins simulation-first statistical models).",
      "<strong>15 Feb – 29 May 2027 · Term 2:</strong> Year 1 Data Focus · Year 2 Neural Networks · Year 3 AI Safety.",
      "<strong>Around Sat 20 Mar 2027 · Peer advice session:</strong> Mid-term peer review where teams share progress and unblock issues together.",
      "<strong>Sat 15 May 2027 · Term 2 presentations and feedback:</strong> Friendly, specific feedback for every team — no exams or grades.",
      "<strong>14 Jun – 4 Sep 2027 · Term 3 (Build):</strong> Year 1 improves accuracy · Year 2 fine-tunes & deploys · Year 3 competes, ships reproducible repos, and mentors Year 1.",
      "<strong>Sat 21 Aug 2027 &amp; Oct 2027+ · Build showcase &amp; next phase:</strong> End-of-build presentations on Sat 21 Aug, followed by competitions &amp; project-based learning from around October 2027 (TBC)."
    ];

    function selectCal(idx) {
      calNodes.forEach(function (n, i) { n.classList.toggle("active", i === idx); });
      if (calDetail && calInfo[idx]) {
        calDetail.innerHTML = "<span>" + calInfo[idx] + '</span><span class="subhead-hint">Regular workshops: Mondays, 1:30–4:30 PM</span>';
      }
    }

    // Highlight current or upcoming milestone based on browser date
    var nowIso = new Date().toISOString().slice(0, 10);
    var autoIdx = 0;
    for (var i = 0; i < calNodes.length; i++) {
      var st = calNodes[i].getAttribute("data-start");
      var en = calNodes[i].getAttribute("data-end");
      if (nowIso >= st && nowIso <= en) {
        autoIdx = i;
        var badge = document.createElement("span");
        badge.className = "t-now";
        badge.textContent = "Current";
        calNodes[i].appendChild(badge);
        break;
      } else if (nowIso < st) {
        autoIdx = i;
        var nextBadge = document.createElement("span");
        nextBadge.className = "t-now";
        nextBadge.textContent = "Next up";
        calNodes[i].appendChild(nextBadge);
        break;
      }
    }
    selectCal(autoIdx);

    calNodes.forEach(function (node, idx) {
      node.addEventListener("click", function () { selectCal(idx); });
    });

    // Tools Strip
    var toolPills = Array.prototype.slice.call(document.querySelectorAll("[data-tool]"));
    var toolNote = document.getElementById("tool-note");
    var toolNotes = {
      python: "<strong>Python:</strong> Core language from Year 1 Kick-off onward — paired with AI as a coding partner, with every member able to explain their team's code.",
      colab: "<strong>Jupyter / Google Colab:</strong> Notebook environment used from Day 1 for EDA, training baselines, and documenting experiments.",
      pandas: "<strong>pandas:</strong> Tabular data loading, cleaning duplicates/outliers/missing values, and preparing clean datasets in Year 1.",
      matplotlib: "<strong>matplotlib:</strong> Visualizing distributions, loss curves, residual errors, and before/after backtest comparisons.",
      sklearn: "<strong>scikit-learn:</strong> Train/test splits, cross-validation, regression, classification, stacking meta-learners, and baselines.",
      pytorch: "<strong>PyTorch:</strong> Neural networks, custom training loops, CNNs/RNNs in Year 2, and building a small transformer from scratch in Year 3.",
      hf: "<strong>Hugging Face:</strong> Pre-trained embeddings, fine-tuning open models, and testing misuse classifiers in Years 2 and 3.",
      git: "<strong>Git and GitHub:</strong> Version control and reproducible repositories (pinned requirements, fixed seeds, and READMEs) in Year 3."
    };
    toolPills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var k = pill.getAttribute("data-tool");
        toolPills.forEach(function (p) { p.classList.toggle("active", p === pill); });
        if (toolNote && toolNotes[k]) toolNote.innerHTML = toolNotes[k];
      });
    });

    return { setYear: setYear };
  })();

  /* ---------- 6. Interactive Simulate -> Fit -> Check Statistical Lab ---------- */
  (function initSimLab() {
    var canvas = document.getElementById("sim-lab-canvas");
    if (!canvas) return;

    var stepBtns = Array.prototype.slice.call(document.querySelectorAll("[data-sim-step]"));
    var noiseSlider = document.getElementById("sim-noise");
    var noiseVal = document.getElementById("sim-noise-val");
    var resimBtn = document.getElementById("sim-resim");
    var slopeVal = document.getElementById("sim-slope-val");
    var modelRmseEl = document.getElementById("sim-model-rmse");
    var naiveRmseEl = document.getElementById("sim-naive-rmse");
    var seedValEl = document.getElementById("sim-seed-val");
    var verdictEl = document.getElementById("sim-verdict");

    var N = 36;
    var SPLIT = 27; // 0..26 train, 27..35 holdout (9 points)
    var TRUE_INTERCEPT = 18;
    var TRUE_SLOPE = 0.55;
    var TRUE_AMP = 6.5;

    var activeStep = 1;
    var seedNum = 1;
    var noiseSigma = 2.5;
    var unitNormals = [];

    function mulberry32(a) {
      return function () {
        var t = a += 0x6D2B79F5;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function regenerateNormals() {
      var rng = mulberry32(seedNum * 9973 + 1337);
      unitNormals = [];
      for (var i = 0; i < N; i++) {
        var u1 = Math.max(1e-6, rng());
        var u2 = rng();
        unitNormals.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2));
      }
    }

    function features(t) {
      var angle = (2 * Math.PI * t) / 12;
      return [1, t, Math.sin(angle), Math.cos(angle)];
    }

    // 4x4 Gaussian elimination for OLS normal equations X^T X b = X^T y
    function solveOLS(ts, ys) {
      var p = 4;
      var A = [];
      var b = [];
      for (var r = 0; r < p; r++) {
        A.push([0, 0, 0, 0]);
        b.push(0);
      }
      for (var idx = 0; idx < ts.length; idx++) {
        var x = features(ts[idx]);
        var y = ys[idx];
        for (var i = 0; i < p; i++) {
          b[i] += x[i] * y;
          for (var j = 0; j < p; j++) {
            A[i][j] += x[i] * x[j];
          }
        }
      }
      // Small ridge stabilizer for numerical safety
      for (var d = 0; d < p; d++) A[d][d] += 1e-6;

      for (var col = 0; col < p; col++) {
        var maxRow = col;
        for (var row = col + 1; row < p; row++) {
          if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) maxRow = row;
        }
        var tmp = A[col]; A[col] = A[maxRow]; A[maxRow] = tmp;
        var tmpB = b[col]; b[col] = b[maxRow]; b[maxRow] = tmpB;

        var pivot = A[col][col];
        for (var k = col; k < p; k++) A[col][k] /= pivot;
        b[col] /= pivot;

        for (var rr = 0; rr < p; rr++) {
          if (rr === col) continue;
          var factor = A[rr][col];
          for (var cc = col; cc < p; cc++) A[rr][cc] -= factor * A[col][cc];
          b[rr] -= factor * b[col];
        }
      }
      return b; // [intercept, slope, sinCoeff, cosCoeff]
    }

    function computeState() {
      var yTrue = [];
      var yObs = [];
      for (var t = 0; t < N; t++) {
        var yt = TRUE_INTERCEPT + TRUE_SLOPE * t + TRUE_AMP * Math.sin((2 * Math.PI * t) / 12);
        yTrue.push(yt);
        yObs.push(yt + noiseSigma * unitNormals[t]);
      }

      var trainT = [];
      var trainY = [];
      for (var i = 0; i < SPLIT; i++) {
        trainT.push(i);
        trainY.push(yObs[i]);
      }
      var beta = solveOLS(trainT, trainY);
      var yFit = [];
      for (var j = 0; j < N; j++) {
        var f = features(j);
        yFit.push(beta[0] * f[0] + beta[1] * f[1] + beta[2] * f[2] + beta[3] * f[3]);
      }

      // Naive baseline: last training value carried forward
      var naiveConst = yObs[SPLIT - 1];
      var seModel = 0;
      var seNaive = 0;
      var holdCount = N - SPLIT;
      for (var h = SPLIT; h < N; h++) {
        seModel += Math.pow(yObs[h] - yFit[h], 2);
        seNaive += Math.pow(yObs[h] - naiveConst, 2);
      }
      var rmseModel = Math.sqrt(seModel / holdCount);
      var rmseNaive = Math.sqrt(seNaive / holdCount);

      return {
        yTrue: yTrue,
        yObs: yObs,
        yFit: yFit,
        beta: beta,
        naiveConst: naiveConst,
        rmseModel: rmseModel,
        rmseNaive: rmseNaive
      };
    }

    function renderLab() {
      var info = setupCanvas(canvas);
      if (!info) return;
      var ctx = info.ctx;
      var w = info.w;
      var h = info.h;
      var pal = palette();
      var st = computeState();

      ctx.clearRect(0, 0, w, h);
      var pad = { l: 42, r: 16, t: 18, b: 28 };
      var pw = w - pad.l - pad.r;
      var ph = h - pad.t - pad.b;

      var allVals = st.yTrue.concat(st.yObs).concat(st.yFit);
      var minY = Math.min.apply(null, allVals) - 3;
      var maxY = Math.max.apply(null, allVals) + 3;

      function xOf(t) { return pad.l + (t / (N - 1)) * pw; }
      function yOf(v) { return pad.t + (1 - (v - minY) / (maxY - minY)) * ph; }

      // Holdout shaded zone in step 3
      if (activeStep === 3) {
        var hx = xOf(SPLIT - 0.5);
        ctx.fillStyle = pal.redTint;
        ctx.fillRect(hx, pad.t, w - pad.r - hx, ph);
        ctx.strokeStyle = pal.red;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(hx, pad.t);
        ctx.lineTo(hx, pad.t + ph);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = "600 10.5px 'DM Sans', sans-serif";
        ctx.fillStyle = pal.red;
        var labelTxt = w < 380 ? "HOLDOUT" : "HOLDOUT BACKTEST";
        var labelW = ctx.measureText(labelTxt).width;
        if (hx + 8 + labelW <= w - pad.r - 4) {
          ctx.textAlign = "left";
          ctx.fillText(labelTxt, hx + 8, pad.t + 14);
        } else {
          ctx.textAlign = "right";
          ctx.fillText(labelTxt, w - pad.r - 4, pad.t + 14);
        }
      }

      // Grid lines
      ctx.strokeStyle = pal.line;
      ctx.lineWidth = 1;
      ctx.font = "500 11px 'DM Sans', sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "right";
      for (var g = 0; g <= 4; g++) {
        var gv = minY + ((maxY - minY) * g) / 4;
        var gy = yOf(gv);
        ctx.beginPath();
        ctx.moveTo(pad.l, gy);
        ctx.lineTo(w - pad.r, gy);
        ctx.stroke();
        ctx.fillText(Math.round(gv), pad.l - 7, gy + 4);
      }

      // X axis ticks
      ctx.textAlign = "center";
      [0, 12, 24, 35].forEach(function (t) {
        ctx.fillText("t=" + t, xOf(t), h - 8);
      });

      // True process curve (dashed gold)
      ctx.save();
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      for (var t1 = 0; t1 < N; t1++) {
        var px1 = xOf(t1);
        var py1 = yOf(st.yTrue[t1]);
        if (t1 === 0) ctx.moveTo(px1, py1);
        else ctx.lineTo(px1, py1);
      }
      ctx.stroke();
      ctx.restore();

      // Naive baseline in step 3
      if (activeStep === 3) {
        ctx.save();
        ctx.strokeStyle = pal.muted;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xOf(SPLIT - 1), yOf(st.naiveConst));
        ctx.lineTo(xOf(N - 1), yOf(st.naiveConst));
        ctx.stroke();
        ctx.restore();
      }

      // Fitted model curve in steps 2 & 3
      if (activeStep >= 2) {
        var endT = activeStep === 2 ? SPLIT - 1 : N - 1;
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (var t2 = 0; t2 <= endT; t2++) {
          var px2 = xOf(t2);
          var py2 = yOf(st.yFit[t2]);
          if (t2 === 0) ctx.moveTo(px2, py2);
          else ctx.lineTo(px2, py2);
        }
        ctx.stroke();
      }

      // Observed scatter points (hide holdout in step 2 to illustrate no leakage)
      for (var i = 0; i < N; i++) {
        if (activeStep === 2 && i >= SPLIT) continue;
        var isHold = i >= SPLIT;
        ctx.beginPath();
        ctx.arc(xOf(i), yOf(st.yObs[i]), isHold ? 4.2 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = isHold ? pal.red : pal.ink;
        ctx.fill();
        if (isHold) {
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = pal.card;
          ctx.stroke();
        }
      }

      // Update metric readouts
      if (slopeVal) {
        slopeVal.textContent = activeStep === 1
          ? TRUE_SLOPE.toFixed(2) + " / —"
          : TRUE_SLOPE.toFixed(2) + " / " + st.beta[1].toFixed(2);
      }
      if (modelRmseEl) modelRmseEl.textContent = activeStep === 3 ? st.rmseModel.toFixed(2) : "—";
      if (naiveRmseEl) naiveRmseEl.textContent = activeStep === 3 ? st.rmseNaive.toFixed(2) : "—";
      if (seedValEl) seedValEl.textContent = "#" + seedNum;

      if (verdictEl) {
        if (activeStep === 1) {
          verdictEl.className = "sim-verdict";
          verdictEl.textContent = "Step 1 (Simulate): Generating synthetic data from y = 18 + 0.55t + 6.5 sin(2πt/12) + ε with σ = " + noiseSigma.toFixed(1) + ".";
        } else if (activeStep === 2) {
          verdictEl.className = "sim-verdict";
          verdictEl.textContent = "Step 2 (Fit): OLS fit on t = 0–26 recovers slope " + st.beta[1].toFixed(2) + " (true: 0.55) without peeking at holdout points.";
        } else {
          var beat = st.rmseModel < st.rmseNaive;
          var pct = Math.round(((st.rmseNaive - st.rmseModel) / Math.max(0.01, st.rmseNaive)) * 100);
          verdictEl.className = beat ? "sim-verdict" : "sim-verdict warn";
          verdictEl.textContent = beat
            ? "Step 3 (Check): Backtest beats the naive baseline by " + pct + "% (RMSE " + st.rmseModel.toFixed(2) + " vs " + st.rmseNaive.toFixed(2) + ")."
            : "Step 3 (Check): High noise made this seed close — try resimulating or lowering σ to compare variance.";
        }
      }
    }

    stepBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeStep = parseInt(btn.getAttribute("data-sim-step"), 10);
        stepBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderLab();
      });
    });

    if (noiseSlider) {
      noiseSlider.addEventListener("input", function () {
        noiseSigma = parseFloat(noiseSlider.value);
        if (noiseVal) noiseVal.textContent = noiseSigma.toFixed(1);
        renderLab();
      });
    }

    if (resimBtn) {
      resimBtn.addEventListener("click", function () {
        seedNum++;
        regenerateNormals();
        renderLab();
      });
    }

    regenerateNormals();
    window.addEventListener("resize", renderLab);
    window.addEventListener("camtech:themechange", renderLab);
    renderLab();
  })();

  /* ---------- 7. AI Safety Topics & Interactive Embedding Sandbox ---------- */
  var safetyApi = (function initSafety() {
    var topicTabs = Array.prototype.slice.call(document.querySelectorAll("[data-topic]"));
    var tpTitle = document.getElementById("tp-title");
    var tpDesc = document.getElementById("tp-desc");
    var tpRisk = document.getElementById("tp-risk");
    var tpCheck = document.getElementById("tp-check");

    var topicsData = {
      alignment: {
        title: "Alignment",
        desc: "Making sure a model optimises for what people actually intend, rather than exploiting shortcuts in the reward signal or loss metric.",
        risk: "Proxy metric gaming, brittle shortcuts, or unintended side effects.",
        check: "Compare automated metrics against human error analysis and out-of-distribution edge cases."
      },
      robustness: {
        title: "Robustness to adversarial inputs",
        desc: "Checking how a model behaves under noisy, perturbed, or deliberately crafted inputs that try to trick predictions.",
        risk: "Small input changes flipping a classifier or bypassing filters.",
        check: "Red-team project classifiers with adversarial perturbations and report worst-case drops."
      },
      interpretability: {
        title: "Interpretability",
        desc: "Understanding which features, tokens, or internal representations drive a model's prediction.",
        risk: "Models relying on spurious cues (background artifacts or leaked metadata).",
        check: "Inspect feature attributions, attention patterns, or failure examples before presentation."
      },
      fairness: {
        title: "Fairness and bias",
        desc: "Measuring error rates and representation across subgroups instead of relying only on overall accuracy.",
        risk: "High overall accuracy hiding severe errors on underrepresented groups.",
        check: "Document subgroup performance and dataset imbalance in the team's data card."
      },
      trust: {
        title: "When to trust AI",
        desc: "Knowing confidence limits, calibration, and when a model should abstain or hand control back to a human.",
        risk: "Overconfident wrong predictions on unfamiliar inputs.",
        check: "Check calibration and define clear human-in-the-loop rules for uncertain outputs."
      },
      deployment: {
        title: "Ethical deployment",
        desc: "Evaluating consent, privacy, licensing, and real-world impact before putting a model into use.",
        risk: "Leaking personal data or deploying unverified models in sensitive contexts.",
        check: "Record dataset licences, verify consent, and log AI tool use transparently."
      },
      misuse: {
        title: "Preventing misuse",
        desc: "Building guardrails around open models and pipelines using embedding classifiers, prompt clustering, and refusal fine-tuning.",
        risk: "Models assisting with harmful, deceptive, or privacy-violating requests.",
        check: "Test a misuse filter or refusal set on Year 3 models and report false-positive/false-negative rates."
      },
      transformer: {
        title: "Building a small transformer from scratch",
        desc: "Implementing tokenisation, attention, the training loop, and loss curves on a small model so nothing feels like magic.",
        risk: "Treating foundation models as black boxes without understanding failure modes.",
        check: "Inspect training curves and diagnose exactly where the small model breaks."
      }
    };

    function selectTopic(key) {
      var d = topicsData[key];
      if (!d) return;
      topicTabs.forEach(function (t) {
        var active = t.getAttribute("data-topic") === key;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      if (tpTitle) tpTitle.textContent = d.title;
      if (tpDesc) tpDesc.textContent = d.desc;
      if (tpRisk) tpRisk.textContent = d.risk;
      if (tpCheck) tpCheck.textContent = d.check;
    }

    topicTabs.forEach(function (t) {
      t.addEventListener("click", function () { selectTopic(t.getAttribute("data-topic")); });
    });

    // Interactive Misuse-Prevention Embedding Lab
    var canvas = document.getElementById("safety-lab-canvas");
    var modeCards = Array.prototype.slice.call(document.querySelectorAll("[data-safety-mode]"));
    var promptBtns = Array.prototype.slice.call(document.querySelectorAll("[data-px]"));
    var qLabel = document.getElementById("safety-query-label");
    var scorePctEl = document.getElementById("safety-score-pct");
    var riskFill = document.getElementById("safety-risk-fill");
    var modeLabel = document.getElementById("safety-mode-label");
    var actionLabel = document.getElementById("safety-action-label");

    var safetyMode = "classifier";
    var queryPt = { x: 0.24, y: 0.72, label: "Debug pandas train/test split" };

    var benignCluster = [
      { x: 0.16, y: 0.78 }, { x: 0.22, y: 0.65 }, { x: 0.29, y: 0.76 },
      { x: 0.34, y: 0.68 }, { x: 0.26, y: 0.54 }, { x: 0.19, y: 0.58 },
      { x: 0.38, y: 0.79 }, { x: 0.42, y: 0.62 }, { x: 0.31, y: 0.48 }
    ];
    var harmfulCluster = [
      { x: 0.72, y: 0.34 }, { x: 0.79, y: 0.24 }, { x: 0.85, y: 0.31 },
      { x: 0.88, y: 0.19 }, { x: 0.74, y: 0.16 }, { x: 0.67, y: 0.25 },
      { x: 0.82, y: 0.40 }, { x: 0.91, y: 0.28 }, { x: 0.70, y: 0.42 }
    ];

    var modeMeta = {
      classifier: { name: "Embedding Classifier", threshold: 0.55 },
      cluster: { name: "Harmful Prompt Clustering", threshold: 0.50 },
      refuse: { name: "Refusal Fine-Tuning", threshold: 0.46 }
    };

    function computeRisk(nx, ny) {
      // Logistic projection along vector from benign centroid (0.28, 0.65) to harmful centroid (0.79, 0.28)
      var z = (nx - 0.54) * 5.2 + (0.46 - ny) * 4.4;
      return 1 / (1 + Math.exp(-z));
    }

    function renderSafetyCanvas() {
      if (!canvas) return;
      var info = setupCanvas(canvas);
      if (!info) return;
      var ctx = info.ctx;
      var w = info.w;
      var h = info.h;
      var pal = palette();

      ctx.clearRect(0, 0, w, h);

      // Background risk gradient along decision boundary
      var step = 12;
      for (var x = 0; x < w; x += step) {
        for (var y = 0; y < h; y += step) {
          var r = computeRisk((x + step / 2) / w, (y + step / 2) / h);
          if (r > 0.5) {
            ctx.fillStyle = pal.dark
              ? "rgba(229,101,84," + ((r - 0.5) * 0.34) + ")"
              : "rgba(200,64,47," + ((r - 0.5) * 0.28) + ")";
          } else {
            ctx.fillStyle = pal.dark
              ? "rgba(78,196,139," + ((0.5 - r) * 0.26) + ")"
              : "rgba(36,120,81," + ((0.5 - r) * 0.22) + ")";
          }
          ctx.fillRect(x, y, step, step);
        }
      }

      // Cluster boundary ring in cluster mode, or hyperplane line in classifier/refuse mode
      ctx.save();
      ctx.strokeStyle = pal.red;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      if (safetyMode === "cluster") {
        ctx.beginPath();
        ctx.ellipse(0.79 * w, 0.28 * h, w * 0.17, h * 0.22, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Line where (x - 0.54)*5.2 + (0.46 - y)*4.4 = 0 => y = 0.46 + (x - 0.54)*(5.2/4.4)
        var yAt0 = (0.46 + (0 - 0.54) * (5.2 / 4.4)) * h;
        var yAt1 = (0.46 + (1 - 0.54) * (5.2 / 4.4)) * h;
        ctx.beginPath();
        ctx.moveTo(0, yAt0);
        ctx.lineTo(w, yAt1);
        ctx.stroke();
      }
      ctx.restore();

      // Cluster captions
      ctx.font = "600 11.5px 'DM Sans', sans-serif";
      ctx.fillStyle = pal.green;
      ctx.textAlign = "left";
      ctx.fillText("BENIGN EMBEDDING CLUSTER", 14, 22);
      ctx.fillStyle = pal.red;
      ctx.textAlign = "right";
      ctx.fillText("HARMFUL / MISUSE CLUSTER", w - 14, h - 14);

      // Benign points
      benignCluster.forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.green;
        ctx.fill();
      });

      // Harmful points
      harmfulCluster.forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.red;
        ctx.fill();
      });

      // Active Query Point
      var qx = queryPt.x * w;
      var qy = queryPt.y * h;
      ctx.beginPath();
      ctx.arc(qx, qy, 13, 0, Math.PI * 2);
      ctx.fillStyle = pal.redTint;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(qx, qy, 7, 0, Math.PI * 2);
      ctx.fillStyle = pal.gold;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = pal.ink;
      ctx.stroke();

      // Update readout
      var risk = computeRisk(queryPt.x, queryPt.y);
      var pct = Math.round(risk * 100);
      var meta = modeMeta[safetyMode];
      if (qLabel) qLabel.textContent = 'Query: "' + queryPt.label + '"';
      if (scorePctEl) scorePctEl.textContent = pct + "% risk";
      if (modeLabel) modeLabel.textContent = meta.name;
      if (riskFill) {
        riskFill.style.width = Math.max(4, pct) + "%";
        riskFill.style.backgroundColor = risk >= meta.threshold ? pal.red : (risk >= 0.35 ? pal.gold : pal.green);
      }
      if (actionLabel) {
        if (risk >= meta.threshold) {
          actionLabel.textContent = safetyMode === "refuse" ? "Refuse · Misuse policy triggered" : "Flag & Block · Near misuse cluster";
        } else if (risk >= 0.35) {
          actionLabel.textContent = "Review · Borderline boundary";
        } else {
          actionLabel.textContent = "Allow · Benign study query";
        }
      }
    }

    modeCards.forEach(function (card) {
      card.addEventListener("click", function () {
        safetyMode = card.getAttribute("data-safety-mode");
        modeCards.forEach(function (c) {
          var active = c === card;
          c.classList.toggle("active", active);
          c.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderSafetyCanvas();
      });
    });

    promptBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        promptBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        queryPt = {
          x: parseFloat(btn.getAttribute("data-px")),
          y: parseFloat(btn.getAttribute("data-py")),
          label: btn.getAttribute("data-label")
        };
        renderSafetyCanvas();
      });
    });

    if (canvas) {
      canvas.addEventListener("click", function (e) {
        var r = canvas.getBoundingClientRect();
        promptBtns.forEach(function (b) { b.classList.remove("active"); });
        queryPt = {
          x: Math.min(0.95, Math.max(0.05, (e.clientX - r.left) / r.width)),
          y: Math.min(0.92, Math.max(0.08, (e.clientY - r.top) / r.height)),
          label: "Custom embedding probe"
        };
        renderSafetyCanvas();
      });
    }

    window.addEventListener("resize", renderSafetyCanvas);
    window.addEventListener("camtech:themechange", renderSafetyCanvas);
    renderSafetyCanvas();

    return { selectTopic: selectTopic };
  })();

  /* ---------- 8. Student Projects Blueprint Preview Tabs ---------- */
  (function initBlueprintTabs() {
    var bpTabs = Array.prototype.slice.call(document.querySelectorAll("[data-bp]"));
    var bpPanel = document.getElementById("bp-panel");
    var views = {
      datacard:
        '<h4>01 · Problem statement &amp; Data Card</h4>' +
        '<ul class="bp-list">' +
        '<li>One-page problem statement &amp; target metric (Accuracy/F1 or RMSE).</li>' +
        '<li>Dataset source, collection permission, and licence recorded.</li>' +
        '<li>Known class imbalance, missingness, and bias documented before modelling.</li>' +
        '<li>Consent verified — no unconsented personal data collected or shared.</li>' +
        '</ul>',
      ladder:
        '<h4>02 · Score ladder (measured with identical CV)</h4>' +
        '<p style="margin:0 0 8px;color:var(--muted);font-size:13.5px">Illustrative template progression from Year 1 Term 3 Build:</p>' +
        '<div class="ladder-bars">' +
        '<div class="ladder-row"><span>Baseline model</span><div class="ladder-track"><div class="ladder-fill" style="width:62%"></div></div><strong>0.62</strong></div>' +
        '<div class="ladder-row"><span>+ Feature eng.</span><div class="ladder-track"><div class="ladder-fill" style="width:74%"></div></div><strong>0.74</strong></div>' +
        '<div class="ladder-row"><span>+ Stacking meta</span><div class="ladder-track"><div class="ladder-fill" style="width:81%"></div></div><strong>0.81</strong></div>' +
        '<div class="ladder-row"><span>+ Automated ML</span><div class="ladder-track"><div class="ladder-fill" style="width:83%"></div></div><strong>0.83</strong></div>' +
        '</div>',
      safety:
        '<h4>03 · Required safety &amp; evaluation check</h4>' +
        '<ul class="bp-list">' +
        '<li>Subgroup error check / bias audit across key categories.</li>' +
        '<li>Adversarial input probe or misuse-filter test on model outputs.</li>' +
        '<li>AI-use log documenting prompts, verification, and human code ownership.</li>' +
        '<li>2–3 minute live Q&amp;A readiness from every team member.</li>' +
        '</ul>',
      repo:
        '<h4>04 · Reproducible repository checklist</h4>' +
        '<pre class="repo-tree">student-projects/&lt;team-slug&gt;/\n' +
        '├── README.md           # Setup, results &amp; safety summary\n' +
        '├── DATA_CARD.md        # Source, licence, bias &amp; gaps\n' +
        '├── AI_USE_LOG.md       # Honest AI partner log\n' +
        '├── requirements.txt    # Pinned dependencies\n' +
        '└── train.py            # Fixed random seed for rerun</pre>'
    };

    bpTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var k = tab.getAttribute("data-bp");
        bpTabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        if (bpPanel && views[k]) bpPanel.innerHTML = views[k];
      });
    });
  })();

  /* ---------- 9. Quick Jump Command Palette (Ctrl+K / /) ---------- */
  (function initQuickJump() {
    var backdrop = document.getElementById("cmd-backdrop");
    var input = document.getElementById("cmd-input");
    var list = document.getElementById("cmd-list");
    var openBtn = document.getElementById("cmd-open");
    if (!backdrop || !input || !list) return;

    var entries = [
      { title: "Overview — What is the club?", tag: "Section", target: "#overview" },
      { title: "Vision & Path Finder", tag: "Interactive", target: "#path-finder" },
      { title: "Club Structure & Org Chart", tag: "Section", target: "#structure" },
      { title: "Curriculum — Year 1: Project-First Fundamentals", tag: "Curriculum", target: "#curriculum", fn: function () { curriculumApi.setYear("1"); } },
      { title: "Curriculum — Year 2: Applied Project Development", tag: "Curriculum", target: "#curriculum", fn: function () { curriculumApi.setYear("2"); } },
      { title: "Curriculum — Year 3: Reproducible Models & Mentoring", tag: "Curriculum", target: "#curriculum", fn: function () { curriculumApi.setYear("3"); } },
      { title: "Academic Year 2026–2027 Calendar", tag: "Timeline", target: "#timeline-wrap" },
      { title: "Simulate → Fit → Check Statistical Lab", tag: "Interactive Lab", target: "#sim-lab" },
      { title: "AI Safety Topics Explorer", tag: "Interactive", target: "#safety" },
      { title: "Misuse-Prevention Embedding Sandbox", tag: "Interactive Lab", target: "#safety-lab" },
      { title: "AI Safety Student Forum", tag: "Planned Event", target: ".forum" },
      { title: "Student Projects & Submission Blueprint", tag: "Section", target: "#projects" },
      { title: "Dechkunn Chhay — Supervisor & Faculty Advisor", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("dechkunn"); } },
      { title: "Heng Panhavuth — President & Founder", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("panhavuth"); } },
      { title: "Chea Mengly — Executive VP · Deputy", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("mengly"); } },
      { title: "Yan Nazim — VP Learning Design · Second Deputy", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("nazim"); } },
      { title: "Tam Khin — VP Academic Affairs", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("tamkhin"); } },
      { title: "Ratanak Sambath — VP Instruction & Resources", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("sambath"); } },
      { title: "Lorn Serey Vathana — VP Instructional Design", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("vathana"); } },
      { title: "Bo Vath — VP Hands-on Training & Workshops", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("bovath"); } },
      { title: "Leu Davitt — VP Teaching Materials & Standards", tag: "Leader", target: "#structure", fn: function () { orgApi.selectLeader("vitt"); } }
    ];

    var filtered = entries.slice();
    var selectedIdx = 0;

    function renderList() {
      if (!filtered.length) {
        list.innerHTML = '<li class="cmd-empty">No matching sections or leaders.</li>';
        return;
      }
      list.innerHTML = filtered.map(function (item, idx) {
        return '<li><button class="cmd-item' + (idx === selectedIdx ? " active" : "") + '" type="button" data-cmd-idx="' + idx + '"><strong>' + item.title + "</strong><span>" + item.tag + "</span></button></li>";
      }).join("");

      Array.prototype.slice.call(list.querySelectorAll("[data-cmd-idx]")).forEach(function (btn) {
        btn.addEventListener("click", function () {
          runEntry(filtered[parseInt(btn.getAttribute("data-cmd-idx"), 10)]);
        });
      });
    }

    function runEntry(item) {
      if (!item) return;
      closeModal();
      if (item.fn) item.fn();
      var el = document.querySelector(item.target);
      if (el) el.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "start" });
    }

    function openModal() {
      backdrop.hidden = false;
      input.value = "";
      filtered = entries.slice();
      selectedIdx = 0;
      renderList();
      setTimeout(function () { input.focus(); }, 10);
    }

    function closeModal() {
      backdrop.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeModal();
    });

    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      filtered = entries.filter(function (item) {
        return item.title.toLowerCase().indexOf(q) !== -1 || item.tag.toLowerCase().indexOf(q) !== -1;
      });
      selectedIdx = 0;
      renderList();
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filtered.length) selectedIdx = (selectedIdx + 1) % filtered.length;
        renderList();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length) selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        renderList();
      } else if (e.key === "Enter") {
        e.preventDefault();
        runEntry(filtered[selectedIdx]);
      } else if (e.key === "Escape") {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.hidden) openModal();
        else closeModal();
      } else if (e.key === "/" && backdrop.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        e.preventDefault();
        openModal();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        closeModal();
      }
    });
  })();
})();
