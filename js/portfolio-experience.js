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

  function decorateExistingReveals() {
    if (reducedMotion) return;
    document.body.classList.add("portfolio-visible-motion-active");
    var revealItems = document.querySelectorAll(".motion-reveal");
    revealItems.forEach(function (element, index) {
      element.classList.add("portfolio-motion-rich");
      element.style.setProperty("--portfolio-motion-delay", (index % 5) * 85 + "ms");
    });
  }

  function createBubbleEffects() {
    if (reducedMotion) return;
    var root = document.getElementById("bubble-background");
    if (!root) return;

    var isTouch = window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;
    var ambientLimit = isTouch ? 9 : 14;
    var maxCursorBubbles = isTouch ? 10 : 20;
    var lastPointer = 0;
    var lastScroll = 0;

    function spawnAmbientBubble(left, delay) {
      if (root.childElementCount >= ambientLimit) {
        if (root.firstElementChild) root.firstElementChild.remove();
      }
      var bubble = document.createElement("span");
      bubble.className = "portfolio-bubble";
      var size = 13 + Math.round(Math.random() * 31);
      var duration = 12 + Math.random() * 8;
      bubble.style.left = (typeof left === "number" ? left : 4 + Math.random() * 92) + "%";
      bubble.style.width = size + "px";
      bubble.style.height = size + "px";
      bubble.style.setProperty("--bubble-duration", duration + "s");
      bubble.style.setProperty("--bubble-drift", (Math.random() * 90 - 45).toFixed(0) + "px");
      bubble.style.animationDelay = (delay || 0) + "ms";
      root.appendChild(bubble);
      bubble.addEventListener("animationend", function () {
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
      }, { once: true });
    }

    function spawnCursorBubble(x, y) {
      var now = Date.now();
      var throttle = isTouch ? 115 : 58;
      if (now - lastPointer < throttle) return;
      lastPointer = now;
      var nodes = document.querySelectorAll(".portfolio-cursor-bubble");
      if (nodes.length >= maxCursorBubbles && nodes[0]) nodes[0].remove();

      var bubble = document.createElement("span");
      bubble.className = "portfolio-cursor-bubble";
      var size = isTouch ? 16 : 10 + Math.round(Math.random() * 9);
      bubble.style.left = (x - size / 2) + "px";
      bubble.style.top = (y - size / 2) + "px";
      bubble.style.width = size + "px";
      bubble.style.height = size + "px";
      document.body.appendChild(bubble);
      bubble.addEventListener("animationend", function () {
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
      }, { once: true });
    }

    /* A few bubbles are already moving when the page appears. */
    for (var i = 0; i < 7; i += 1) spawnAmbientBubble(8 + i * 13, i * 520);

    var ambientTimer = null;
    function startAmbientTimer() {
      if (ambientTimer) return;
      ambientTimer = window.setInterval(function () {
        if (document.visibilityState === "visible") spawnAmbientBubble();
      }, isTouch ? 2600 : 2100);
    }
    function stopAmbientTimer() {
      if (!ambientTimer) return;
      window.clearInterval(ambientTimer);
      ambientTimer = null;
    }
    startAmbientTimer();

    window.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      spawnCursorBubble(event.clientX, event.clientY);
    }, { passive: true });

    document.addEventListener("touchmove", function (event) {
      if (!event.touches || !event.touches.length) return;
      var touch = event.touches[0];
      spawnCursorBubble(touch.clientX, touch.clientY);
    }, { passive: true });

    window.addEventListener("scroll", function () {
      var now = Date.now();
      if (now - lastScroll < 165) return;
      lastScroll = now;
      var x = window.innerWidth * (.12 + Math.random() * .76);
      spawnCursorBubble(x, Math.max(40, window.innerHeight - 58));
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState !== "visible") {
        stopAmbientTimer();
      } else {
        startAmbientTimer();
      }
    });
  }

  function enableResumeTimeline() {
    var section = document.getElementById("resume-section");
    if (!section || reducedMotion || !("IntersectionObserver" in window)) return;
    var cards = section.querySelectorAll(".resume-wrap");
    if (!cards.length) return;
    section.classList.add("resume-motion-active");
    cards.forEach(function (card, index) {
      card.style.setProperty("--resume-card-delay", (index % 4) * 105 + "ms");
    });
  }

  function init() {
    addOpeningParticles();
    enableExtraReveals();
    decorateExistingReveals();
    createBubbleEffects();
    enableResumeTimeline();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
