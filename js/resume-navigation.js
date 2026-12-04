/* Robust Resume sidebar portal.
   It is fixed in the viewport throughout Education, Experience, Skills and
   Achievements; near the Resume boundary it follows the boundary upward and
   disappears after the section ends. Moving the node to body avoids sticky
   clipping/scrolling caused by the short Bootstrap sidebar column. */
(function () {
  "use strict";

  function initResumeSidebar() {
    const resume = document.getElementById("resume-section");
    const nav = document.getElementById("navi");
    if (!resume || !nav || !nav.parentElement) return;

    const navColumn = nav.parentElement;
    const links = Array.from(nav.querySelectorAll("a[href^='#page-']"));
    const pages = links.map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    }).filter(Boolean);

    const desktop = window.matchMedia("(min-width: 992px)");
    const getNavbarBottom = function () {
      const navbar = document.getElementById("ftco-navbar");
      if (!navbar) return 0;
      const rect = navbar.getBoundingClientRect();
      return rect.bottom > 0 ? Math.ceil(rect.bottom) : 0;
    };
    const viewportCenterTop = function (height) {
      const navbarBottom = getNavbarBottom();
      const availableHeight = Math.max(160, window.innerHeight - navbarBottom - 18);
      return navbarBottom + 18 + Math.max(12, Math.round((availableHeight - height) / 2));
    };
    const placeholder = document.createElement("div");
    placeholder.className = "resume-nav-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    nav.parentNode.insertBefore(placeholder, nav);
    let isPortaled = false;
    let framePending = false;

    function setActiveLink() {
      if (!pages.length) return;

      const activeLine = viewportCenterTop(nav.getBoundingClientRect().height || 280) + 86;
      const marker = window.scrollY + activeLine;
      let active = 0;

      pages.forEach(function (page, index) {
        const pageTop = page.getBoundingClientRect().top + window.scrollY;
        if (marker >= pageTop) active = index;
      });

      links.forEach(function (link, index) {
        const selected = index === active;
        link.classList.toggle("current", selected);
        if (selected) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    function restoreToColumn() {
      if (isPortaled) {
        if (placeholder.parentNode) {
          placeholder.parentNode.replaceChild(nav, placeholder);
        } else {
          navColumn.appendChild(nav);
        }
        isPortaled = false;
      } else if (placeholder.parentNode) {
        placeholder.remove();
      }
      nav.classList.remove("resume-nav-portal", "resume-nav-hidden");
      nav.removeAttribute("style");
    }

    function moveToBody() {
      if (isPortaled) return;
      const measuredHeight = Math.ceil(nav.getBoundingClientRect().height);
      if (!placeholder.parentNode) navColumn.insertBefore(placeholder, nav);
      placeholder.style.height = measuredHeight + "px";
      placeholder.style.width = "100%";
      placeholder.style.display = "block";
      placeholder.style.visibility = "hidden";
      document.body.appendChild(nav);
      isPortaled = true;
      nav.classList.add("resume-nav-portal");
    }

    function update() {
      framePending = false;

      if (!desktop.matches) {
        restoreToColumn();
        setActiveLink();
        return;
      }

      const sectionRect = resume.getBoundingClientRect();
      const navColumnRect = navColumn.getBoundingClientRect();
      const inlineHeight = Math.ceil(nav.getBoundingClientRect().height || 280);
      const fixedTop = viewportCenterTop(inlineHeight);

      // Before Resume reaches the vertical centre line, keep the original
      // left-column position. Once it reaches the line, keep it fixed there.
      if (sectionRect.top > fixedTop) {
        restoreToColumn();
        setActiveLink();
        return;
      }

      // Once Resume has entered, portal the actual menu to the viewport layer.
      moveToBody();
      // Measure after applying portal styles so the boundary calculation uses
      // the final card height, not the smaller inline-navigation height.
      const navHeight = Math.ceil(nav.getBoundingClientRect().height || 280);
      const centeredTop = viewportCenterTop(navHeight);

      const left = Math.round(navColumnRect.left);
      const width = Math.round(navColumnRect.width);
      nav.style.position = "fixed";
      nav.style.left = left + "px";
      nav.style.width = width + "px";
      nav.style.maxWidth = width + "px";
      nav.style.right = "auto";
      // Keep the fixed header above the menu when the Resume panel exits upward.
      nav.style.zIndex = "1020";

      // Let the box track the bottom edge of Resume, so it never overlaps Services.
      const endTop = Math.min(centeredTop, Math.floor(sectionRect.bottom - navHeight - 10));
      if (sectionRect.bottom <= -10 || endTop <= -navHeight) {
        nav.classList.add("resume-nav-hidden");
        nav.style.top = (-navHeight - 20) + "px";
      } else {
        nav.classList.remove("resume-nav-hidden");
        nav.style.top = Math.max(-navHeight - 20, endTop) + "px";
      }

      setActiveLink();
    }

    function scheduleUpdate() {
      if (framePending) return;
      framePending = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("load", scheduleUpdate);

    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", scheduleUpdate);
    } else if (typeof desktop.addListener === "function") {
      desktop.addListener(scheduleUpdate);
    }

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(scheduleUpdate);
      observer.observe(resume);
    }

    // Re-measure once fonts and layout have finished settling.
    scheduleUpdate();
    window.setTimeout(scheduleUpdate, 250);
    window.setTimeout(scheduleUpdate, 900);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initResumeSidebar, { once: true });
  } else {
    initResumeSidebar();
  }
})();
