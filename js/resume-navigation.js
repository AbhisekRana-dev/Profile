/* Resume sidebar controller: fixed beside all four Resume pages, then
   attached to the Resume section's bottom edge so it exits before Services. */
(function () {
  "use strict";

  const resume = document.getElementById("resume-section");
  const nav = document.getElementById("navi");
  if (!resume || !nav) return;

  const navColumn = nav.parentElement;
  const links = Array.from(nav.querySelectorAll("a[href^='#page-']"));
  const pages = links.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);
  const desktop = window.matchMedia("(min-width: 768px)");
  const fixedTop = 118;
  let scheduled = false;

  function resetPosition() {
    nav.classList.remove("resume-nav-fixed", "resume-nav-at-end", "resume-nav-hidden");
    ["left", "top", "width", "max-width"].forEach(function (property) {
      nav.style.removeProperty(property);
    });
  }

  function updateActiveLink() {
    if (!pages.length) return;
    const referenceY = window.scrollY + fixedTop + 90;
    let activeIndex = 0;

    for (let i = 0; i < pages.length; i += 1) {
      const pageTop = pages[i].getBoundingClientRect().top + window.scrollY;
      const pageBottom = pageTop + pages[i].offsetHeight;
      if (referenceY >= pageTop && referenceY < pageBottom) {
        activeIndex = i;
        break;
      }
      if (referenceY >= pageBottom) activeIndex = i;
    }

    links.forEach(function (link, index) {
      const active = index === activeIndex;
      link.classList.toggle("current", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function update() {
    scheduled = false;

    if (!desktop.matches) {
      resetPosition();
      updateActiveLink();
      return;
    }

    const sectionRect = resume.getBoundingClientRect();
    const navHeight = nav.offsetHeight;
    const columnRect = navColumn.getBoundingClientRect();

    // Before Resume reaches the sticky line, leave the card in its normal
    // left column. Once it reaches the line, keep it fixed while scrolling.
    if (sectionRect.top > fixedTop) {
      resetPosition();
      updateActiveLink();
      return;
    }

    // Once the fixed card would cross the Resume section's lower edge,
    // anchor it to the bottom of Resume. It then scrolls out naturally
    // instead of overlapping Services or Projects.
    if (sectionRect.bottom <= 0) {
      resetPosition();
      nav.classList.add("resume-nav-hidden");
    } else if (sectionRect.bottom < fixedTop + navHeight) {
      nav.classList.remove("resume-nav-fixed", "resume-nav-hidden");
      nav.classList.add("resume-nav-at-end");
      nav.style.left = Math.round(columnRect.left - sectionRect.left) + "px";
      nav.style.top = Math.max(0, Math.round(resume.offsetHeight - navHeight - 8)) + "px";
      nav.style.width = Math.round(columnRect.width) + "px";
      nav.style.maxWidth = Math.round(columnRect.width) + "px";
    } else {
      nav.classList.remove("resume-nav-at-end", "resume-nav-hidden");
      nav.classList.add("resume-nav-fixed");
      nav.style.left = Math.round(columnRect.left) + "px";
      nav.style.top = fixedTop + "px";
      nav.style.width = Math.round(columnRect.width) + "px";
      nav.style.maxWidth = Math.round(columnRect.width) + "px";
    }

    updateActiveLink();
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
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

  scheduleUpdate();
})();
