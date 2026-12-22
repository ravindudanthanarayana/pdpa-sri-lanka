// Copy-to-clipboard for commands and prompts. No dependencies.
(function () {
  "use strict";
  var status = document.getElementById("copy-status");

  function textOf(el) {
    var clone = el.cloneNode(true);
    clone.querySelectorAll("[aria-hidden='true']").forEach(function (n) { n.remove(); });
    return clone.textContent.trim();
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
  }

  document.querySelectorAll("button[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!target) return;
      var label = btn.textContent;
      copy(textOf(target)).then(function () {
        btn.textContent = "Copied";
        btn.classList.add("done");
        if (status) status.textContent = "Copied to clipboard";
      }, function () {
        btn.textContent = "Press Ctrl+C";
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }).then(function () {
        setTimeout(function () {
          btn.textContent = label;
          btn.classList.remove("done");
          if (status) status.textContent = "";
        }, 1800);
      });
    });
  });
})();
