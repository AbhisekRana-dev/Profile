/* Keep exactly one navbar item active based on the visible page section.
   This prevents Bootstrap ScrollSpy and hover/focus states from leaving
   multiple filled pills at the same time. */
(function () {
  "use strict";

  function initNavbarActiveState() {
    const nav = document.getElementById("ftco-navbar");
    if (!nav) return;

    const links = Array.from(nav.querySelectorAll('.navbar-nav a[href^="#"]'));
    const pairs = links.map(function (link) {
      return { link: link, item: link.closest(".nav-item"), section: document.querySelector(link.getAttribute("href")) };
    }).filter(function (entry) {
      return entry.item && entry.section;
    });

    if (!pairs.length) return;
    let scheduled = false;

    function update() {
      scheduled = false;
      const navbarHeight = nav.getBoundingClientRect().height || 76;
      const marker = window.scrollY + navbarHeight + 110;
      let current = pairs[0];

      pairs.forEach(function (entry) {
        const sectionTop = entry.section.getBoundingClientRect().top + window.scrollY;
        if (sectionTop <= marker) current = entry;
      });

      pairs.forEach(function (entry) {
        const active = entry === current;
        entry.item.classList.toggle("active", active);
        entry.link.classList.toggle("active", active);
        if (active) {
          entry.link.setAttribute("aria-current", "page");
        } else {
          entry.link.removeAttribute("aria-current");
        }
      });
    }

    function schedule() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    window.addEventListener("load", schedule);
    schedule();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNavbarActiveState, { once: true });
  } else {
    initNavbarActiveState();
  }
})();
