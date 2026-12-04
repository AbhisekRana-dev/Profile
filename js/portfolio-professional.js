/* Theme control, pointer/scroll bubble accents and portfolio contact form. */
(function () {
  "use strict";

  const root = document.documentElement;
  const themeButton = document.getElementById("portfolio-theme-toggle");
  const themeLabel = document.getElementById("portfolio-theme-label");
  const themeIcon = document.getElementById("portfolio-theme-icon");
  const themeModes = ["light", "dark", "system"];
  const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");
  let themeMode = "light";

  try {
    const savedTheme = window.localStorage.getItem("portfolio-theme");
    if (themeModes.includes(savedTheme)) themeMode = savedTheme;
  } catch (error) {
    // Keep the default Day theme when browser storage is unavailable.
  }

  function applyTheme(mode) {
    themeMode = themeModes.includes(mode) ? mode : "light";
    const resolved = themeMode === "system"
      ? (systemPreference.matches ? "dark" : "light")
      : themeMode;

    root.setAttribute("data-theme", themeMode);
    root.setAttribute("data-theme-resolved", resolved);

    if (themeLabel) {
      themeLabel.textContent = themeMode === "light"
        ? "Day"
        : themeMode === "dark" ? "Night" : "System";
    }
    if (themeIcon) {
      themeIcon.className = themeMode === "dark"
        ? "fas fa-moon"
        : themeMode === "system" ? "fas fa-desktop" : "fas fa-sun";
      themeIcon.setAttribute("aria-hidden", "true");
    }
    if (themeButton) {
      const readable = themeMode.charAt(0).toUpperCase() + themeMode.slice(1);
      themeButton.setAttribute("aria-label", "Colour theme: " + readable + ". Activate to change theme.");
      themeButton.setAttribute("title", "Colour theme: " + readable);
    }
  }

  applyTheme(themeMode);

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      const currentIndex = themeModes.indexOf(themeMode);
      const nextMode = themeModes[(currentIndex + 1) % themeModes.length];
      applyTheme(nextMode);
      try {
        window.localStorage.setItem("portfolio-theme", nextMode);
      } catch (error) {
        // Theme still changes for this visit when storage is disabled.
      }
    });
  }

  function refreshSystemTheme() {
    if (themeMode === "system") applyTheme("system");
  }
  if (typeof systemPreference.addEventListener === "function") {
    systemPreference.addEventListener("change", refreshSystemTheme);
  } else if (typeof systemPreference.addListener === "function") {
    systemPreference.addListener(refreshSystemTheme);
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Replace failed project images with a calm in-card fallback instead of broken-image text.
  document.querySelectorAll("#projects-section .portfolio-project-image img").forEach(function (image) {
    image.addEventListener("error", function () {
      const wrapper = image.closest(".portfolio-project-image");
      if (!wrapper || wrapper.classList.contains("is-image-fallback")) return;
      wrapper.classList.add("is-image-fallback");
      const fallback = document.createElement("span");
      fallback.className = "project-image-fallback-label";
      fallback.textContent = image.alt || "Project preview";
      wrapper.appendChild(fallback);
      image.remove();
    }, { once: true });
  });

  const bubbleLayer = document.getElementById("bubble-background");

  if (!reduceMotion && bubbleLayer) {
    function addAmbientBubble() {
      if (document.hidden || bubbleLayer.querySelectorAll(".portfolio-bubble").length >= 12) return;

      const bubble = document.createElement("span");
      const size = 10 + Math.random() * 24;
      const duration = 17 + Math.random() * 9;
      bubble.className = "portfolio-bubble";
      bubble.style.width = size + "px";
      bubble.style.height = size + "px";
      bubble.style.left = (Math.random() * 96 + 2) + "%";
      bubble.style.setProperty("--bubble-duration", duration + "s");
      bubble.style.setProperty("--bubble-drift", (-32 + Math.random() * 64) + "px");
      bubbleLayer.appendChild(bubble);
      window.setTimeout(function () { bubble.remove(); }, duration * 1000 + 500);
    }

    function addCursorBubble(x, y, size) {
      const bubble = document.createElement("span");
      const diameter = size || (7 + Math.random() * 12);
      bubble.className = "portfolio-cursor-bubble";
      bubble.style.width = diameter + "px";
      bubble.style.height = diameter + "px";
      bubble.style.left = (x - diameter / 2) + "px";
      bubble.style.top = (y - diameter / 2) + "px";
      document.body.appendChild(bubble);
      window.setTimeout(function () { bubble.remove(); }, 950);
    }

    for (let index = 0; index < 7; index += 1) {
      window.setTimeout(addAmbientBubble, index * 520);
    }
    window.setInterval(addAmbientBubble, 2400);

    let lastPointerTime = 0;
    document.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      const now = Date.now();
      if (now - lastPointerTime < 115) return;
      lastPointerTime = now;
      addCursorBubble(event.clientX, event.clientY);
    }, { passive: true });

    let lastHoverTime = 0;
    document.addEventListener("pointerover", function (event) {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (!target || !target.closest || !target.closest("a, button, .portfolio-project-card, .skill-card, .services-1")) return;
      const now = Date.now();
      if (now - lastHoverTime < 240) return;
      lastHoverTime = now;
      addCursorBubble(event.clientX, event.clientY, 9);
      addCursorBubble(event.clientX + 12, event.clientY - 5, 6);
    }, { passive: true });

    let lastScrollTime = 0;
    document.addEventListener("scroll", function () {
      const now = Date.now();
      if (now - lastScrollTime < 190) return;
      lastScrollTime = now;
      const x = 24 + Math.random() * Math.max(80, window.innerWidth - 48);
      const y = Math.max(36, window.innerHeight - 42 - Math.random() * 115);
      addCursorBubble(x, y, 7 + Math.random() * 8);
    }, { passive: true });
  }

  const form = document.getElementById("portfolio-contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const subject = String(data.get("subject") || "Portfolio enquiry").trim();
      const message = String(data.get("message") || "").trim();
      const body = "Name: " + name + "\nEmail: " + email + "\n\n" + message;
      const status = document.getElementById("contact-form-status");

      if (status) {
        status.textContent = "Opening your email app with the message filled in. Please press Send there to deliver it.";
      }
      window.location.href = "mailto:rabhisek2030@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
})();
