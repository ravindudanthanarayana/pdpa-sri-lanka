/* Sri Lanka PDPA Skill site: small, dependency-free interactions.
   Everything degrades gracefully: without JavaScript the page shows its full
   content (the first demo is in the HTML) and the copy buttons are the only loss. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Theme toggle (stores only "light" / "dark") ---------- */
  var themeBtn = $("#theme-toggle");
  function isDark() {
    var t = doc.dataset.theme;
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      doc.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      if (flow) flow.recolor();
    });
  }

  /* ---------- Copy to clipboard ---------- */
  var status = $("#copy-status");
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (e) { reject(e); } finally { document.body.removeChild(ta); }
    });
  }
  function flash(btn, ok, label) {
    var original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.classList.toggle("done", ok);
    if (btn.classList.contains("copy")) btn.textContent = ok ? "Copied" : "Press ⌘C";
    if (status) status.textContent = ok ? label + " copied to clipboard." : "Copy failed. Select the text and copy it manually.";
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.classList.remove("done"); if (btn.classList.contains("copy")) btn.textContent = original; }, 1600);
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy-target], [data-copy-text]");
    if (!btn) return;
    var text, label;
    if (btn.dataset.copyTarget) {
      var el = document.getElementById(btn.dataset.copyTarget);
      var clone = el.cloneNode(true);
      $$("[aria-hidden='true']", clone).forEach(function (n) { n.remove(); });
      text = clone.textContent.trim(); label = "Command";
    } else { text = btn.dataset.copyText; label = "Prompt"; }
    copyText(text).then(function () { flash(btn, true, label); }, function () { flash(btn, false, label); });
  });

  /* ---------- Accessible tabs (install box) ---------- */
  function tablist(list, onSelect) {
    var tabs = $$("[role='tab']", list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
        if (!onSelect) { var p = document.getElementById(t.getAttribute("aria-controls")); if (p) p.hidden = !on; }
      });
      if (focus) tab.focus();
      if (onSelect) onSelect(tab);
    }
    list.addEventListener("click", function (e) { var t = e.target.closest("[role='tab']"); if (t) select(t, false); });
    list.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length], true);
    });
    return { select: select, tabs: tabs };
  }
  var installTabs = $(".tabs");
  if (installTabs) tablist(installTabs);

  /* ---------- Demo: excerpts from the project's recorded test runs ---------- */
  var E = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  function row(sev, finding, evidence, law) {
    var cls = sev === "Critical" ? "crit" : sev === "High" ? "high" : "med";
    return "<tr><td><span class='sev " + cls + "'>" + sev + "</span></td><td>" + E(finding) + "</td><td><code>" + E(evidence) + "</code></td><td>" + law + "</td></tr>";
  }
  function table(rows) {
    return "<table><thead><tr><th>Severity</th><th>Finding</th><th>Evidence</th><th>PDPA</th></tr></thead><tbody>" + rows.join("") + "</tbody></table>";
  }
  var tool = "<p class='tool'><span class='dot-ok'></span>Skill(pdpa-sri-lanka)</p>";
  var DEMOS = {
    review: {
      prompt: "Review this application for Sri Lanka PDPA compliance.",
      html: tool + "<p><b>Top risk:</b> anyone can read any user's record. Duties below apply from 1 Jan 2027.</p>" + table([
        row("High", "No auth or ownership check; whole row returned", "src/routes/users.ts:25-28", "s. 10 🟢"),
        row("High", "Passwords hashed with unsalted MD5", "src/routes/users.ts:17", "s. 10 🟢"),
        row("High", "Children's data with no guardian consent", "db/schema.sql:17-26", "Sch. II(a) 🟢"),
        row("High", "NIC, phone and learning notes sent to OpenAI", "src/ai/support-bot.ts:9-16", "s. 7 🟢")
      ])
    },
    schema: {
      prompt: "Audit my database schema for personal data protection issues.",
      html: tool + "<p><b>Fix first:</b> children's data, plaintext NIC numbers, and request bodies logged forever.</p>" + table([
        row("Critical", "Under-16s' data with no recorded guardian consent", "db/schema.sql:17-25", "s. 5, Sch. II(a) 🟢"),
        row("Critical", "password_md5 column", "db/schema.sql:11", "s. 10 🟢"),
        row("High", "NIC stored in plaintext", "db/schema.sql:7", "ss. 7, 10 🟢"),
        row("High", "AI risk flag auto-suspends tutors, no review", "db/schema.sql:33", "s. 24, Sch. V 🟢 · s. 18 🟡")
      ])
    },
    aws: {
      prompt: "Review my AWS infrastructure for PDPA-related risks.",
      html: tool + "<p>Terraform reviewed. The NIC-scan bucket and the database are both reachable from the internet.</p>" + table([
        row("High", "All four S3 public-access blocks are false", "infra/main.tf:4-9", "s. 10 🟢"),
        row("High", "RDS publicly accessible; port 5432 open to 0.0.0.0/0", "infra/main.tf:17,25-31", "s. 10 🟢"),
        row("High", "storage_encrypted = false", "infra/main.tf:18", "s. 10 🟢"),
        row("Medium", "No S3 access logs or database log export", "infra/main.tf", "ss. 12, 23 🟢")
      ])
    },
    transfer: {
      prompt: "Assess cross-border personal data transfers.",
      html: tool + "<p><b>You need one transfer instrument per recipient</b> by 1 Jan 2027. No data localisation and no prior DPA approval are required.</p>" +
        "<p class='muted small'>s. 26(2) 🟢 and Cross-Border Data Flows Directives No. 1 of 2026 📜 allow any one of:</p>" +
        "<div class='chips'><span>Binding corporate rules</span><span>An agreement</span><span>A code of conduct</span><span>A listed certification</span><span>A cross-border impact assessment</span></div>" +
        "<p class='small'><b>Recommendation 💡</b> each vendor's processing agreement, plus a short impact assessment. ISO 27001 and SOC 2 don't count as instruments.</p>"
    },
    ai: {
      prompt: "Review my AI application for personal data protection risks.",
      html: tool + "<p><b>Not as the code stands.</b> The PDPA doesn't ban LLM APIs, but children's health notes go to OpenAI without the safeguards it requires.</p>" + table([
        row("Critical", "Vector search has no tutor or student filter", "src/rag/index.ts:14", "s. 10 🟢"),
        row("Critical", "Child's learning-difficulty notes sent to OpenAI", "src/ai/support-bot.ts:9-16", "s. 5(b), Sch. II 🟢"),
        row("High", "NIC and phone sent, though the task needs neither", "src/ai/support-bot.ts:9-16", "s. 7 🟢"),
        row("High", "Full prompts and responses copied into logs", "src/ai/support-bot.ts:15,17", "ss. 7, 9, 10 🟢")
      ])
    },
    notice: {
      prompt: "Generate a privacy notice for my application.",
      html: tool + "<p><b>Draft written</b> from what the code actually does. <code>[TODO]</code> marks facts the repo doesn't show; ⚠️ marks text that depends on a fix.</p>" +
        "<ul class='small'><li>1. Who we are · 2. What we collect, why, and our legal basis</li><li>3. Consent and withdrawal · 4. Who we share it with</li><li>5. Transfers outside Sri Lanka · 6. How long we keep it</li><li>7. Automated decisions · 8. Your rights · 9. Complaints</li></ul>" +
        "<p class='small muted'>Next: have Sinhala and Tamil versions prepared and reviewed 📘, and show a short summary on the sign-up form.</p>"
    }
  };

  var demoTabs = $(".demo-tabs");
  var promptEl = $("#demo-prompt"), outEl = $("#demo-out");
  var DWELL = 7000, demoTimer = null, typeTimer = null, autoplay = !reduce.matches, current = "review";
  var demoBox = $(".demo");

  function typeInto(el, text, done) {
    clearInterval(typeTimer);
    if (reduce.matches) { el.textContent = text; done(); return; }
    var i = 0; el.textContent = "";
    typeTimer = setInterval(function () {
      i += 2; el.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(typeTimer); el.textContent = text; done(); }
    }, 18);
  }
  function show(key, fromUser) {
    var d = DEMOS[key]; if (!d) return;
    current = key;
    if (fromUser) autoplay = false;
    outEl.style.visibility = "hidden";
    typeInto(promptEl, d.prompt, function () {
      outEl.innerHTML = d.html;
      outEl.style.visibility = "";
      schedule();
    });
  }
  function bars(key) {
    $$(".dtab .bar").forEach(function (b) { b.style.transition = "none"; b.style.transform = "scaleX(0)"; });
    if (!autoplay || reduce.matches) return;
    var bar = $(".dtab[data-demo='" + key + "'] .bar");
    if (!bar) return;
    void bar.offsetWidth;
    bar.style.transition = "transform " + DWELL + "ms linear";
    bar.style.transform = "scaleX(1)";
  }
  function schedule() {
    clearTimeout(demoTimer);
    bars(current);
    if (!autoplay || reduce.matches) return;
    demoTimer = setTimeout(function () {
      var keys = demoCtl.tabs.map(function (t) { return t.dataset.demo; });
      var next = demoCtl.tabs[(keys.indexOf(current) + 1) % keys.length];
      demoCtl.select(next, false, true);
    }, DWELL);
  }
  var demoCtl;
  if (demoTabs && promptEl && outEl) {
    var userClick = true;
    demoCtl = tablist(demoTabs, function (tab) { show(tab.dataset.demo, userClick); userClick = true; });
    var origSelect = demoCtl.select;
    demoCtl.select = function (tab, focus, auto) { userClick = !auto; origSelect(tab, focus); };
    // Pause autoplay while the visitor is reading it.
    demoBox.addEventListener("mouseenter", function () { clearTimeout(demoTimer); bars(""); });
    demoBox.addEventListener("mouseleave", function () { if (autoplay) schedule(); });
    demoBox.addEventListener("focusin", function () { autoplay = false; clearTimeout(demoTimer); bars(""); });
  }

  /* ---------- Reveal on scroll, stats count-up, step line ---------- */
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10); if (!target || reduce.matches) return;
    var start = null, dur = 900;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0"; requestAnimationFrame(step);
  }
  var demoStarted = false;
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        if (el.classList.contains("stats")) $$("[data-count]", el).forEach(countUp);
        if (el.classList.contains("demo") && !demoStarted) { demoStarted = true; schedule(); }
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    $$(".reveal, .steps, .timeline, .stats, .demo").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal, .steps, .timeline").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Card spotlight follows the cursor ---------- */
  $$(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- Header: border on scroll, progress bar, active section ---------- */
  var header = $(".top"), bar = $("#progress-bar");
  var navLinks = $$("[data-nav]");
  var sections = navLinks.map(function (a) { return document.getElementById(a.dataset.nav); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, h = doc.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 8);
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    var active = null;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) active = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle("active", i === active); });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Countdown to 1 January 2027 (Sri Lanka time) ---------- */
  var cd = $("#countdown");
  if (cd) {
    var target = new Date(cd.dataset.target).getTime();
    var days = Math.ceil((target - Date.now()) / 86400000);
    if (days > 1) cd.innerHTML = "<b>" + days + " days</b> until Parts I and III apply (Gazette No. 2498/16). Rights, direct marketing and fines have no start date yet.";
    else if (days === 1) cd.innerHTML = "<b>1 day</b> until Parts I and III apply (Gazette No. 2498/16).";
    else cd.innerHTML = "<b>In force.</b> Parts I and III have applied since 1 January 2027 (Gazette No. 2498/16).";
  }

  /* ---------- Flow canvas: many fields in, only what's needed out ---------- */
  var flow = (function () {
    var canvas = $("#flow"); if (!canvas || !canvas.getContext) return null;
    var ctx = canvas.getContext("2d"), dpr = 1, W = 0, H = 0, lines = [], dots = [], running = true, raf = 0, visible = true;
    var colIn, colOut, colLine;
    var N = 46;
    function recolor() {
      var cs = getComputedStyle(doc);
      colOut = cs.getPropertyValue("--accent").trim() || "#8d153a";
      colIn = cs.getPropertyValue("--muted").trim() || "#5b5b66";
      colLine = cs.getPropertyValue("--line").trim() || "#e7e7ea";
      if (!running || reduce.matches) draw(0);
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lines = [];
      var cx = W * 0.5, cy = H * 0.46, kept = [3, 9, 17, 26, 34, 41];
      for (var i = 0; i < N; i++) {
        var f = i / (N - 1);
        var yIn = H * (0.04 + 0.86 * f);
        var keep = kept.indexOf(i) !== -1;
        var yOut = keep ? cy + (kept.indexOf(i) - 2.5) * Math.min(18, H * 0.08) : cy;
        lines.push({ y0: yIn, y1: yOut, keep: keep, cx: cx, cy: cy });
      }
      if (!dots.length) for (var d = 0; d < 70; d++) dots.push(newDot(Math.random()));
      draw(0);
    }
    function newDot(t) { return { line: Math.floor(Math.random() * N), t: t === undefined ? 0 : t, v: 0.0012 + Math.random() * 0.0016 }; }
    // Cubic Bezier from the left edge to the centre, then (kept lines only) out to the right edge.
    function point(l, t) {
      var x0 = -10, x1 = l.cx, x2 = W + 10;
      if (t <= 0.5) {
        var u = t / 0.5, a = 1 - u;
        var px = a * a * a * x0 + 3 * a * a * u * (x0 + (x1 - x0) * 0.55) + 3 * a * u * u * (x1 - (x1 - x0) * 0.35) + u * u * u * x1;
        var py = a * a * a * l.y0 + 3 * a * a * u * l.y0 + 3 * a * u * u * l.cy + u * u * u * l.cy;
        return [px, py];
      }
      var s = (t - 0.5) / 0.5, b = 1 - s;
      var qx = b * b * b * x1 + 3 * b * b * s * (x1 + (x2 - x1) * 0.35) + 3 * b * s * s * (x2 - (x2 - x1) * 0.55) + s * s * s * x2;
      var qy = b * b * b * l.cy + 3 * b * b * s * l.cy + 3 * b * s * s * l.y1 + s * s * s * l.y1;
      return [qx, qy];
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (var i = 0; i < lines.length; i++) {
        var l = lines[i];
        ctx.beginPath();
        for (var k = 0; k <= (l.keep ? 40 : 20); k++) {
          var p = point(l, k / 40);
          k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = l.keep ? colOut : colLine;
        ctx.globalAlpha = l.keep ? 0.55 : 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // Centre node
      var c = lines[0] ? [lines[0].cx, lines[0].cy] : [W / 2, H / 2];
      ctx.beginPath(); ctx.arc(c[0], c[1], 5, 0, Math.PI * 2); ctx.fillStyle = colOut; ctx.fill();
      ctx.beginPath(); ctx.arc(c[0], c[1], 11, 0, Math.PI * 2); ctx.strokeStyle = colOut; ctx.globalAlpha = 0.25; ctx.stroke(); ctx.globalAlpha = 1;
      // Moving data points: most stop at the centre (not collected), kept ones continue.
      for (var j = 0; j < dots.length; j++) {
        var d = dots[j], L = lines[d.line];
        if (!L) continue;
        d.t += d.v * dt;
        var limit = L.keep ? 1 : 0.5;
        if (d.t >= limit) { dots[j] = newDot(); continue; }
        var q = point(L, d.t);
        var fade = L.keep ? 1 : Math.max(0, 1 - Math.max(0, d.t - 0.4) / 0.1);
        ctx.globalAlpha = 0.85 * fade;
        ctx.fillStyle = d.t > 0.5 ? colOut : colIn;
        ctx.fillRect(q[0] - 1.2, q[1] - 1.2, 2.4, 2.4);
      }
      ctx.globalAlpha = 1;
    }
    var last = 0;
    function loop(t) {
      var dt = last ? Math.min(t - last, 50) : 16; last = t;
      draw(dt);
      if (running && visible) raf = requestAnimationFrame(loop);
    }
    function start() { cancelAnimationFrame(raf); last = 0; if (running && visible && !reduce.matches) raf = requestAnimationFrame(loop); }
    var toggle = $("#flow-toggle");
    function setRunning(on) {
      running = on;
      if (toggle) { toggle.setAttribute("aria-pressed", String(!on)); toggle.setAttribute("aria-label", on ? "Pause animation" : "Play animation"); }
      on ? start() : cancelAnimationFrame(raf);
    }
    if (toggle) toggle.addEventListener("click", function () { setRunning(!running); });
    if (reduce.matches) setRunning(false);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; start(); }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () { visible = !document.hidden; start(); });
    window.addEventListener("resize", function () { clearTimeout(resize._t); resize._t = setTimeout(resize, 120); });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolor);
    recolor(); resize(); start();
    return { recolor: recolor };
  })();
})();
