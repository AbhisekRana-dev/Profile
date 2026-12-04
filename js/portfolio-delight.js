/* Pointer-aware hero polish. Scroll reveal and progress remain in portfolio-motion.js. */
(function () {
  "use strict";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.getElementById("home-section");
  if (!hero || reduceMotion) return;

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const glow = document.createElement("div");
    glow.className = "portfolio-pointer-glow";
    glow.setAttribute("aria-hidden", "true");
    hero.appendChild(glow);

    const art = hero.querySelector(".portfolio-hero-art");
    let frame = 0;
    hero.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        const bounds = hero.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        hero.style.setProperty("--pointer-x", x + "px");
        hero.style.setProperty("--pointer-y", y + "px");
        if (art) {
          const dx = (event.clientX - (bounds.left + bounds.width / 2)) / bounds.width;
          const dy = (event.clientY - (bounds.top + bounds.height / 2)) / bounds.height;
          art.style.translate = (dx * 9).toFixed(1) + "px " + (dy * 7).toFixed(1) + "px";
        }
      });
    }, { passive: true });

    hero.addEventListener("pointerleave", function () {
      hero.style.setProperty("--pointer-x", "50%");
      hero.style.setProperty("--pointer-y", "50%");
      if (art) art.style.translate = "0 0";
    }, { passive: true });
  }
})();
