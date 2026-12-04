/* Section-aware Resume sidebar.
   The floating card is active only while #resume-section is in the viewport.
   It tracks Education, Experience, Skills and Achievements without affecting other sections. */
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

  const desktopQuery = window.matchMedia("(min-width: 992px)");
  const fixedTop = 112;
  let scheduled = false;

  function clearFloatingStyles() {
    nav.classList.remove("resume-nav-floating");
    nav.style.removeProperty("left");
    nav.style.removeProperty("width");
    nav.style.removeProperty("max-width");
  }

  function setActivePage(scrollPosition) {
    let activeIndex = -1;

    for (let i = 0; i < pages.length; i += 1) {
      const top = pages[i].getBoundingClientRect().top + window.scrollY;
      const bottom = top + pages[i].offsetHeight;
      if (scrollPosition >= top && scrollPosition < bottom) {
        activeIndex = i;
        break;
      }
    }

    // When Resume first enters the viewport, default to Education.
    if (activeIndex < 0 && pages.length) {
      const firstTop = pages[0].getBoundingClientRect().top + window.scrollY;
      const lastPage = pages[pages.length - 1];
      const lastBottom = lastPage.getBoundingClientRect().top + window.scrollY + lastPage.offsetHeight;
      if (scrollPosition < firstTop) activeIndex = 0;
      else if (scrollPosition >= lastBottom) activeIndex = pages.length - 1;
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

    if (!desktopQuery.matches) {
      clearFloatingStyles();
      const sectionRect = resume.getBoundingClientRect();
      const visible = sectionRect.bottom > 0 && sectionRect.top < window.innerHeight;
      if (visible) setActivePage(window.scrollY + fixedTop + 80);
      else links.forEach(function (link) {
        link.classList.remove("current");
        link.removeAttribute("aria-current");
      });
      return;
    }

    const sectionRect = resume.getBoundingClientRect();
    const navHeight = nav.offsetHeight || 260;

    // Start as soon as the Resume section enters the viewport; stop before
    // the fixed card could extend beyond the end of the Resume section.
    const sectionIsVisible = sectionRect.top < window.innerHeight &&
      sectionRect.bottom > fixedTop + navHeight;

    if (!sectionIsVisible) {
      clearFloatingStyles();
      links.forEach(function (link) {
        link.classList.remove("current");
        link.removeAttribute("aria-current");
      });
      return;
    }

    const columnRect = navColumn.getBoundingClientRect();
    nav.classList.add("resume-nav-floating");
    nav.style.left = Math.round(columnRect.left) + "px";
    nav.style.width = Math.round(columnRect.width) + "px";
    nav.style.maxWidth = Math.round(columnRect.width) + "px";

    setActivePage(window.scrollY + fixedTop + 80);
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate);

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", scheduleUpdate);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(scheduleUpdate);
  }

  // Recalculate after images/fonts/layout shifts have settled.
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(resume);
  }

  scheduleUpdate();
})();
