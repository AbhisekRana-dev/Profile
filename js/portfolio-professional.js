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
    const endpoint = "https://formsubmit.co/ajax/rabhisek2030@gmail.com";
    let submitting = false;

    function showStatus(message, kind, includeMailLink) {
      if (!status) return;
      status.replaceChildren(document.createTextNode(message));
      status.classList.toggle("is-error", kind === "error");
      status.classList.toggle("is-success", kind === "success");
      if (includeMailLink) {
        const link = document.createElement("a");
        const name = form.elements.name ? form.elements.name.value.trim() : "";
        const email = form.elements.email ? form.elements.email.value.trim() : "";
        const topic = form.elements.visitor_subject ? form.elements.visitor_subject.value : "Portfolio enquiry";
        const messageText = form.elements.message ? form.elements.message.value.trim() : "";
        const subject = "Portfolio enquiry: " + topic;
        const body = "Name: " + name + "\\nEmail: " + email + "\\nTopic: " + topic + "\\n\\nMessage:\\n" + messageText;
        link.href = "mailto:rabhisek2030@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        link.textContent = " Open your email app instead.";
        link.className = "contact-form-fallback-link";
        status.appendChild(link);
      }
    }

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (submitting || !form.reportValidity()) return;

      submitting = true;
      const originalButton = submitButton ? submitButton.innerHTML : "";
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute("aria-busy", "true");
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2" aria-hidden="true"></i>Sending...';
      }
      showStatus("Connecting securely to the message service...", "pending", false);

      const controller = new AbortController();
      const timeoutId = window.setTimeout(function () {
        controller.abort();
      }, 15000);

      try {
        const payload = {};
        new FormData(form).forEach(function (value, key) {
          payload[key] = String(value);
        });
        payload._replyto = payload.email || "";
        if (payload.visitor_subject) {
          payload._subject = "Portfolio enquiry: " + payload.visitor_subject;
        }

        const response = await fetch(endpoint, {
          method: "POST",
          mode: "cors",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        let result;
        try {
          result = await response.json();
        } catch (parseError) {
          throw new Error("The message service returned an unreadable response. Please use the email option below.");
        }

        const accepted = result && String(result.success).toLowerCase() === "true";
        if (!response.ok || !accepted) {
          const serviceMessage = result && result.message ? String(result.message) : "";
          if (/activat|confirm/i.test(serviceMessage)) {
            showStatus(
              "One-time setup is required: FormSubmit has sent an activation email to rabhisek2030@gmail.com. Open that inbox (and Spam), click its Activate Form link, then try sending again. Your message has not been confirmed yet.",
              "error",
              true
            );
          } else {
            showStatus(
              serviceMessage || "The message service did not accept this submission. Your message has not been confirmed.",
              "error",
              true
            );
          }
          return;
        }

        form.reset();
        showStatus(
          "Your message was accepted by the form service. This confirms submission, not inbox delivery; please check your email for any first-time activation request.",
          "success",
          false
        );
      } catch (error) {
        if (error && error.name === "AbortError") {
          showStatus(
            "The request timed out after 15 seconds. We could not confirm that your message was sent. Please try again or use the email option.",
            "error",
            true
          );
        } else {
          showStatus(
            error && error.message
              ? error.message
              : "We could not connect to the message service. Your message has not been confirmed.",
            "error",
            true
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        submitting = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute("aria-busy");
          submitButton.innerHTML = originalButton;
        }
      }
    });
  }
})();
