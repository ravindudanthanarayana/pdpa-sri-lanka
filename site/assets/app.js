/* Sri Lanka PDPA Skill site: small, dependency-free interactions.
   Everything degrades gracefully: without JavaScript the page shows its full
   content (the first demo is in the HTML) and the copy buttons are the only loss. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Translations: the build embeds this page's js.* strings (English fallback included) ---------- */
  var STRINGS = {};
  try { STRINGS = JSON.parse(($("#i18n") || {}).textContent || "{}"); } catch (e) {}
  function T(key) { return STRINGS[key] || key; }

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
    if (btn.classList.contains("copy")) btn.textContent = ok ? T("js.copied") : T("js.copy_fallback");
    if (status) status.textContent = ok ? label : T("js.copy_failed");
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
      text = clone.textContent.trim(); label = T("js.copied_command");
    } else { text = btn.dataset.copyText; label = T("js.copied_prompt"); }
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

  /* ---------- Demo: excerpts from the project's recorded test runs ----------
     Prompts stay in English: they are the inputs the tests actually used.
     Findings are translated; file paths, code and section references never are. */
  var E = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var SEV = { crit: T("js.sev_critical"), high: T("js.sev_high"), med: T("js.sev_medium") };
  function row(sev, finding, evidence, law) {
    return "<tr><td><span class='sev " + sev + "'>" + SEV[sev] + "</span></td><td>" + E(finding) + "</td><td><code>" + E(evidence) + "</code></td><td>" + law + "</td></tr>";
  }
  function table(rows) {
    return "<table><thead><tr><th>" + T("js.th_severity") + "</th><th>" + T("js.th_finding") + "</th><th>" + T("js.th_evidence") +
      "</th><th>" + T("js.th_law") + "</th></tr></thead><tbody>" + rows.join("") + "</tbody></table>";
  }
  var tool = "<p class='tool'><span class='dot-ok'></span>Skill(pdpa-sri-lanka)</p>";
  var DEMOS = {
    review: {
      prompt: "Review this application for Sri Lanka PDPA compliance.",
      html: function () { return tool + "<p>" + T("js.review_lead") + "</p>" + table([
        row("high", T("js.review_r1"), "src/routes/users.ts:25-28", "s. 10 🟢"),
        row("high", T("js.review_r2"), "src/routes/users.ts:17", "s. 10 🟢"),
        row("high", T("js.review_r3"), "db/schema.sql:17-26", "Sch. II(a) 🟢"),
        row("high", T("js.review_r4"), "src/ai/support-bot.ts:9-16", "s. 7 🟢")
      ]); }
    },
    schema: {
      prompt: "Audit my database schema for personal data protection issues.",
      html: function () { return tool + "<p>" + T("js.schema_lead") + "</p>" + table([
        row("crit", T("js.schema_r1"), "db/schema.sql:17-25", "s. 5, Sch. II(a) 🟢"),
        row("crit", T("js.schema_r2"), "db/schema.sql:11", "s. 10 🟢"),
        row("high", T("js.schema_r3"), "db/schema.sql:7", "ss. 7, 10 🟢"),
        row("high", T("js.schema_r4"), "db/schema.sql:33", "s. 24, Sch. V 🟢 · s. 18 🟡")
      ]); }
    },
    aws: {
      prompt: "Review my AWS infrastructure for PDPA-related risks.",
      html: function () { return tool + "<p>" + T("js.aws_lead") + "</p>" + table([
        row("high", T("js.aws_r1"), "infra/main.tf:4-9", "s. 10 🟢"),
        row("high", T("js.aws_r2"), "infra/main.tf:17,25-31", "s. 10 🟢"),
        row("high", T("js.aws_r3"), "infra/main.tf:18", "s. 10 🟢"),
        row("med", T("js.aws_r4"), "infra/main.tf", "ss. 12, 23 🟢")
      ]); }
    },
    transfer: {
      prompt: "Assess cross-border personal data transfers.",
      html: function () { return tool + "<p>" + T("js.transfer_lead") + "</p>" +
        "<p class='muted small'>" + T("js.transfer_basis") + "</p>" +
        "<div class='chips'><span>" + [T("js.transfer_i1"), T("js.transfer_i2"), T("js.transfer_i3"), T("js.transfer_i4"), T("js.transfer_i5")].join("</span><span>") + "</span></div>" +
        "<p class='small'>" + T("js.transfer_rec") + "</p>"; }
    },
    ai: {
      prompt: "Review my AI application for personal data protection risks.",
      html: function () { return tool + "<p>" + T("js.ai_lead") + "</p>" + table([
        row("crit", T("js.ai_r1"), "src/rag/index.ts:14", "s. 10 🟢"),
        row("crit", T("js.ai_r2"), "src/ai/support-bot.ts:9-16", "s. 5(b), Sch. II 🟢"),
        row("high", T("js.ai_r3"), "src/ai/support-bot.ts:9-16", "s. 7 🟢"),
        row("high", T("js.ai_r4"), "src/ai/support-bot.ts:15,17", "ss. 7, 9, 10 🟢")
      ]); }
    },
    notice: {
      prompt: "Generate a privacy notice for my application.",
      html: function () { return tool + "<p>" + T("js.notice_lead") + "</p>" +
        "<ul class='small'><li>" + [T("js.notice_s1"), T("js.notice_s2"), T("js.notice_s3"), T("js.notice_s4")].join("</li><li>") + "</li></ul>" +
        "<p class='small muted'>" + T("js.notice_next") + "</p>"; }
    }
  };

  var demoTabs = $(".demo-tabs");
  var promptEl = $("#demo-prompt"), outEl = $("#demo-out");

  function show(key) {
    var d = DEMOS[key]; if (!d) return;
    promptEl.textContent = d.prompt;
    outEl.innerHTML = d.html();
    outEl.style.animation = "none"; void outEl.offsetWidth; outEl.style.animation = "";
  }
  if (demoTabs && promptEl && outEl) tablist(demoTabs, function (tab) { show(tab.dataset.demo); });

  /* ---------- Language switch: remember the choice and stay on the same section ---------- */
  $$("[data-lang]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      try { localStorage.setItem("lang", a.dataset.lang); } catch (err) {}
      if (a.getAttribute("aria-current")) { e.preventDefault(); return; }
      var here = null;
      $$("main section[id]").forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.35) here = s.id; });
      if (here) { e.preventDefault(); location.href = a.href.split("#")[0] + "#" + here; }
    });
  });

  /* ---------- Reveal on scroll ---------- */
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
    if (days > 1) cd.innerHTML = T("js.countdown_many").replace("{n}", days);
    else if (days === 1) cd.innerHTML = T("js.countdown_one");
    else cd.innerHTML = T("js.countdown_done");
  }

})();
