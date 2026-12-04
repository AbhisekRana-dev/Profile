/* Scroll reveal for the five portfolio service cards. */
(function () {
  "use strict";

  var section = document.getElementById("services-section");
  if (!section) return;

  var cards = Array.prototype.slice.call(
    section.querySelectorAll(".service-visual-card")
  );
  if (!cards.length) return;

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Unsupported browsers and reduced-motion users see all cards immediately. */
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  section.classList.add("services-motion-enabled");

  cards.forEach(function (card, index) {
    card.style.setProperty("--service-reveal-delay", Math.min(index * 95, 380) + "ms");
  });

  var observer = new IntersectionObserver(function (entries, activeObserver) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      activeObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -36px 0px"
  });

  cards.forEach(function (card) {
    observer.observe(card);
  });
})();
