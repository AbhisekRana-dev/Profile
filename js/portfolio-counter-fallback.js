/* Reliable project counters: retain real data-number values even if legacy animation plugins fail. */
(function () {
  "use strict";
  function setPortfolioCounters() {
    document.querySelectorAll("#section-counter .number[data-number]").forEach(function (node) {
      var value = Number(node.getAttribute("data-number"));
      if (Number.isFinite(value)) node.textContent = value.toLocaleString();
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setPortfolioCounters, { once: true });
  } else {
    setPortfolioCounters();
  }
})();
