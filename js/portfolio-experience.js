/* Premium inside-page reveal and opening atmosphere.
   Uses deterministic decorative elements, intersection observers and no dependencies. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function addOpeningParticles() {
    var opening = document.getElementById("portfolio-opening-screen");
    if (!opening || reducedMotion || opening.querySelector(".portfolio-opening-particles")) return;

    var field = document.createElement("div");
    field.className = "portfolio-opening-particles";
    field.setAttribute("aria-hidden", "true");

    for (var i = 0; i < 18; i += 1) {
      var particle = document.createElement("span");
      var x = 5 + ((i * 37) % 90);
      var y = 7 + ((i * 53) % 86);
      var size = 3 + (i % 4) * 2;
      var duration = 5.5 + (i % 6) * 1.2;
      var delay = -((i % 8) * 0.7);
      particle.style.setProperty("--particle-x", x + "%");
      particle.style.setProperty("--particle-y", y + "%");
      particle.style.setProperty("--particle-size", size + "px");
      particle.style.setProperty("--particle-duration", duration + "s");
      particle.style.setProperty("--particle-delay", delay + "s");
      field.appendChild(particle);
    }
    opening.appendChild(field);
  }

  function enableExtraReveals() {
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    var selectors = [
      "#about-section .about-info li",
      ".ftco-partner .partner",
      "#resume-section .page > .heading",
      "#services-section .service-visual-card",
      ".portfolio-hireme-content",
      "#contact-section .contact-message-photo-panel",
      "#contact-section .contact-message-form-panel"
    ];

    var unique = new Set();
    selectors.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (element) {
        if (!element.classList.contains("motion-reveal") &&
            !element.classList.contains("portfolio-extra-reveal")) {
          unique.add(element);
        }
      });
    });

    if (!unique.size) return;
    document.body.classList.add("portfolio-experience-ready");

    var targets = Array.from(unique);
    targets.forEach(function (element, index) {
      element.classList.add("portfolio-extra-reveal");
      element.style.setProperty("--portfolio-extra-delay", (index % 5) * 75 + "ms");
    });

    var observer = new IntersectionObserver(function (entries, activeObserver) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("portfolio-extra-visible");
        activeObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -42px 0px"
    });

    targets.forEach(function (element) {
      observer.observe(element);
    });
  }

  function init() {
    addOpeningParticles();
    enableExtraReveals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
