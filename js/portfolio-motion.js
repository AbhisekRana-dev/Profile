/* Lightweight interaction layer for the portfolio refresh. */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const progress = document.createElement("div");
  progress.id = "portfolio-scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  // Lightweight floating bubble field. Decorative only; never blocks clicks.
  const bubbleField = document.getElementById("bubble-background");
  if (bubbleField && !reduceMotion) {
    bubbleField.setAttribute("aria-hidden", "true");
    bubbleField.innerHTML = "";
    for (let i = 0; i < 18; i += 1) {
      const bubble = document.createElement("span");
      bubble.className = "portfolio-bubble";
      bubble.style.setProperty("--bubble-left", (i * 47 + 11) % 100 + "%");
      bubble.style.setProperty("--bubble-delay", (i % 7) * -1.7 + "s");
      bubble.style.setProperty("--bubble-size", 7 + (i % 5) * 8 + "px");
      bubbleField.appendChild(bubble);
    }
  }

  const backTop = document.createElement("button");
  backTop.id = "portfolio-back-top";
  backTop.type = "button";
  backTop.setAttribute("aria-label", "Back to top");
  backTop.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
  document.body.appendChild(backTop);
  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  function updateScrollUI() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, percent)) + "%";
    backTop.classList.toggle("is-visible", window.scrollY > 420);
  }
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI);
  updateScrollUI();

  const revealTargets = document.querySelectorAll(
    ".heading-section, .resume-wrap, .services-1, .skill-card, .project, .img-about, #contact-section .form-group"
  );

  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealTargets.forEach(function (element, index) {
      element.classList.add("motion-reveal");
      element.style.transitionDelay = (index % 5) * 65 + "ms";
      revealObserver.observe(element);
    });
  }

  // Keep the active navigation item in sync with the section in view.
  const navLinks = Array.from(document.querySelectorAll('#ftco-nav a[href^="#"]'));
  const sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          const active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }
})();
