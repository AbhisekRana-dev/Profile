/* Theme control, pointer/scroll bubble accents and portfolio contact form. */
(function () {
  "use strict";

  // The portfolio is intentionally fixed to Day mode; no theme switch or saved preference.
  const root = document.documentElement;
  root.setAttribute("data-theme", "light");
  root.setAttribute("data-theme-resolved", "light");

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
    const status = document.getElementById("contact-form-status");
    const submitButton = form.querySelector('button[type="submit"]');
    const accessKeyInput = form.querySelector('input[name="access_key"]');

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const accessKey = String(accessKeyInput && accessKeyInput.value || "").trim();
      if (!accessKey || accessKey === "ADD_WEB3FORMS_ACCESS_KEY") {
        if (status) {
          status.textContent = "Email delivery is not connected yet. The site owner must add the Web3Forms access key for rabhisek2030@gmail.com.";
          status.classList.add("is-error");
        }
        return;
      }

      const originalButton = submitButton ? submitButton.innerHTML : "";
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute("aria-busy", "true");
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2" aria-hidden="true"></i>Sending...';
      }
      if (status) {
        status.textContent = "Sending your message...";
        status.classList.remove("is-error", "is-success");
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        let result;
        try {
          result = await response.json();
        } catch (parseError) {
          throw new Error("The email service returned an unreadable response. Please try again.");
        }

        if (!response.ok || !result || result.success !== true) {
          const message = result && (result.message || (result.body && result.body.message));
          throw new Error(message || "Your message could not be sent. Please try again later.");
        }

        form.reset();
        if (status) {
          status.textContent = "Message sent successfully! Thank you for contacting me. I will get back to you soon.";
          status.classList.remove("is-error");
          status.classList.add("is-success");
        }
      } catch (error) {
        if (status) {
          status.textContent = error && error.message
            ? error.message
            : "Unable to send your message right now. Please email rabhisek2030@gmail.com directly.";
          status.classList.remove("is-success");
          status.classList.add("is-error");
        }
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute("aria-busy");
          submitButton.innerHTML = originalButton;
        }
      }
    });
  }
})();
