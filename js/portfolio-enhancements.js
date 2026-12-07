/* Additive interaction, reveal, navigation and graceful error enhancements. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches;

  // Custom cursor is desktop-only; touch devices keep their native pointer behaviour.
  if (finePointer && !reduceMotion) {
    var dot = document.createElement("span");
    var ring = document.createElement("span");
    dot.className = "portfolio-cursor-dot";
    ring.className = "portfolio-cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
    document.body.appendChild(dot);
    document.body.classList.add("portfolio-custom-cursor");
    var pointerX = -100, pointerY = -100, ringX = -100, ringY = -100, cursorFrame = 0;
    function paintCursor() {
      ringX += (pointerX - ringX) * .24;
      ringY += (pointerY - ringY) * .24;
      dot.style.transform = "translate3d(" + pointerX + "px," + pointerY + "px,0) translate(-50%,-50%)";
      ring.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0) translate(-50%,-50%)";
      if (Math.abs(pointerX - ringX) > .35 || Math.abs(pointerY - ringY) > .35) {
        cursorFrame = window.requestAnimationFrame(paintCursor);
      } else {
        cursorFrame = 0;
      }
    }
    document.addEventListener("pointermove", function (event) {
      pointerX = event.clientX; pointerY = event.clientY;
      document.body.classList.add("portfolio-cursor-active");
      if (!cursorFrame) cursorFrame = window.requestAnimationFrame(paintCursor);
    }, { passive: true });
    document.addEventListener("pointerover", function (event) {
      if (event.target && event.target.closest && event.target.closest("a,button,input,textarea,select,[role='button'],.portfolio-project-card,.skill-showcase-card")) {
        document.body.classList.add("portfolio-cursor-hover");
      }
    }, { passive: true });
    document.addEventListener("pointerout", function (event) {
      if (event.target && event.target.closest && event.target.closest("a,button,input,textarea,select,[role='button'],.portfolio-project-card,.skill-showcase-card") &&
          (!event.relatedTarget || !event.relatedTarget.closest || !event.relatedTarget.closest("a,button,input,textarea,select,[role='button'],.portfolio-project-card,.skill-showcase-card"))) {
        document.body.classList.remove("portfolio-cursor-hover");
      }
      if (!event.relatedTarget) document.body.classList.remove("portfolio-cursor-active");
    }, { passive: true });
    window.addEventListener("blur", function () { document.body.classList.remove("portfolio-cursor-active"); });
  }

  // Add reveal behaviour progressively so content remains visible if JavaScript is unavailable.
  var revealTargets = document.querySelectorAll(
    "#about-section .portfolio-about-heading, #about-section .portfolio-about-profile, #about-section .portfolio-about-main, " +
    "#resume-section .resume-wrap, #services-section .services-1, #projects-section .portfolio-project-card, " +
    "#blog-section .skill-showcase-card, #contact-section .contact-info > div, #contact-section .contact-message-panel"
  );
  if (!reduceMotion && "IntersectionObserver" in window && revealTargets.length) {
    document.body.classList.add("portfolio-enhancements-ready");
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
    revealTargets.forEach(function (element, index) {
      element.classList.add("portfolio-reveal");
      if (index % 4) element.setAttribute("data-reveal-delay", String(index % 4));
      revealObserver.observe(element);
    });
  }

  // Premium hover response is additive and does not intercept clicks or keyboard input.
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".portfolio-hero-action, .portfolio-about-action, .portfolio-hireme-cta, .contact-message-submit-button, .portfolio-project-card, .skill-showcase-card, .services-1").forEach(function (element) {
      element.classList.add("portfolio-enhanced-interaction");
    });
  }

  // Smooth same-page navigation; existing menu/scrollspy handlers remain in place.
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link || reduceMotion || link.hasAttribute("data-no-smooth-scroll")) return;
    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    var target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, document.title, window.location.pathname + window.location.search + hash);
  });

  // Friendly runtime error notice. Errors are logged and never block the page.
  var noticeTimer;
  function showErrorNotice(message) {
    var existing = document.querySelector(".portfolio-error-notice");
    if (existing) existing.remove();
    var notice = document.createElement("div");
    notice.className = "portfolio-error-notice";
    notice.setAttribute("role", "status");
    notice.innerHTML = "<span aria-hidden='true'>⚠️</span><span><strong>Something went wrong</strong></span>";
    var copy = document.createElement("span");
    copy.textContent = message || "A page feature could not load. You can continue browsing the portfolio.";
    notice.children[1].appendChild(copy);
    var close = document.createElement("button");
    close.type = "button"; close.setAttribute("aria-label", "Dismiss notification"); close.textContent = "×";
    close.addEventListener("click", function () { notice.remove(); window.clearTimeout(noticeTimer); });
    notice.appendChild(close);
    document.body.appendChild(notice);
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(function () { if (notice.isConnected) notice.remove(); }, 7000);
  }
  window.addEventListener("error", function (event) {
    if (event && event.message) {
      console.error("[Portfolio]", event.message, event.filename || "");
      if (event.message !== "Script error.") showErrorNotice("A page feature could not load. You can continue browsing the portfolio.");
    }
  });
  window.addEventListener("unhandledrejection", function (event) {
    console.error("[Portfolio] Unhandled promise rejection", event.reason);
  });

  // External links open safely in a new tab when explicitly marked as such.
  document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
    var rel = (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (rel.indexOf("noopener") === -1) rel.push("noopener");
    if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");
    link.setAttribute("rel", rel.join(" "));
  });
})();
