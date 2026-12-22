/* Sri Lanka PDPA Skill site: small, dependency-free interactions.
   Everything degrades gracefully: without JavaScript the page shows its full
   content (the first demo is in the HTML) and the copy buttons are the only loss. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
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

  function show(key) {
    var d = DEMOS[key]; if (!d) return;
    promptEl.textContent = d.prompt;
    outEl.innerHTML = d.html;
    outEl.style.animation = "none"; void outEl.offsetWidth; outEl.style.animation = "";
  }
  if (demoTabs && promptEl && outEl) tablist(demoTabs, function (tab) { show(tab.dataset.demo); });

  /* ---------- Reveal on scroll, stats count-up, step line ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Header: border on scroll, active section ---------- */
  var header = $(".top");
  var navLinks = $$("[data-nav]");
  var sections = navLinks.map(function (a) { return document.getElementById(a.dataset.nav); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 8);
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

})();
