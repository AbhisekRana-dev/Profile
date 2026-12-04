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
  const particlePalette = [
    "#ea48cf", "#c94fe9", "#8c62f5", "#557ff5",
    "#38c7e8", "#f38ad9", "#a6a0ff"
  ];

  if (!reduceMotion) {
    const maxParticles = 48;
    let lastPointerTime = 0;
    let lastHoverTime = 0;
    let lastScrollTime = 0;
    let lastTouchTime = 0;
    let lastPoint = { x: window.innerWidth / 2, y: window.innerHeight * 0.52 };
    let previousPointer = null;
    let lastPointerSpeed = 0;

    function randomBetween(min, max) {
      return min + Math.random() * (max - min);
    }

    function activeParticleCount() {
      return document.querySelectorAll(".portfolio-interaction-particle").length;
    }

    function addParticle(x, y, options) {
      const settings = options || {};
      const isSpark = Boolean(settings.spark);
      const size = isSpark ? randomBetween(2, 4) : randomBetween(4, 11);
      const angle = settings.angle == null ? randomBetween(0, Math.PI * 2) : settings.angle;
      const distance = settings.distance == null ? randomBetween(13, 43) : settings.distance;
      const driftX = Math.cos(angle) * distance + randomBetween(-5, 5);
      const driftY = Math.sin(angle) * distance - randomBetween(5, 20);
      const duration = isSpark ? randomBetween(420, 690) : randomBetween(650, 1050);

      if (activeParticleCount() >= maxParticles) {
        const oldest = document.querySelector(".portfolio-interaction-particle");
        if (oldest) oldest.remove();
      }

      const particle = document.createElement("span");
      particle.className = "portfolio-interaction-particle" + (isSpark ? " is-spark" : "");
      particle.setAttribute("aria-hidden", "true");
      particle.style.left = (x - size / 2) + "px";
      particle.style.top = (y - size / 2) + "px";
      particle.style.width = size + "px";
      particle.style.height = size + "px";
      particle.style.setProperty("--particle-color", particlePalette[Math.floor(Math.random() * particlePalette.length)]);
      particle.style.setProperty("--particle-dx", driftX.toFixed(1) + "px");
      particle.style.setProperty("--particle-dy", driftY.toFixed(1) + "px");
      particle.style.setProperty("--particle-duration", duration.toFixed(0) + "ms");
      document.body.appendChild(particle);

      particle.addEventListener("animationend", function () {
        particle.remove();
      }, { once: true });
      window.setTimeout(function () {
        if (particle.isConnected) particle.remove();
      }, duration + 180);
    }

    function emitBubbleBurst(x, y, strength) {
      if (document.hidden) return;
      const amount = Math.max(2, Math.min(12, strength || 6));
      const originX = Math.max(5, Math.min(window.innerWidth - 5, x));
      const originY = Math.max(5, Math.min(window.innerHeight - 5, y));
      const phase = randomBetween(0, Math.PI * 2);

      for (let index = 0; index < amount; index += 1) {
        const angle = phase + (Math.PI * 2 * index / amount) + randomBetween(-0.35, 0.35);
        addParticle(originX + randomBetween(-5, 5), originY + randomBetween(-5, 5), {
          angle: angle,
          distance: randomBetween(12, strength > 7 ? 48 : 34)
        });
      }

      if (amount >= 6) {
        for (let index = 0; index < Math.ceil(amount / 3); index += 1) {
          addParticle(originX + randomBetween(-12, 12), originY + randomBetween(-12, 12), {
            spark: true,
            angle: randomBetween(0, Math.PI * 2),
            distance: randomBetween(18, 52)
          });
        }
      }
    }

    // Ambient bubbles drift slowly in the background, while interaction bursts
    // are emitted only where the visitor moves, taps, hovers or scrolls.
    if (bubbleLayer) {
      function addAmbientBubble() {
        const limit = window.matchMedia("(max-width: 767px)").matches ? 6 : 10;
        if (document.hidden || bubbleLayer.querySelectorAll(".portfolio-bubble").length >= limit) return;

        const bubble = document.createElement("span");
        const size = randomBetween(5, 17);
        const duration = randomBetween(15, 23);
        bubble.className = "portfolio-bubble";
        bubble.style.width = size + "px";
        bubble.style.height = size + "px";
        bubble.style.left = randomBetween(3, 97) + "%";
        bubble.style.setProperty("--bubble-duration", duration + "s");
        bubble.style.setProperty("--bubble-drift", randomBetween(-36, 36) + "px");
        bubbleLayer.appendChild(bubble);
        window.setTimeout(function () {
          if (bubble.isConnected) bubble.remove();
        }, duration * 1000 + 500);
      }

      for (let index = 0; index < 4; index += 1) {
        window.setTimeout(addAmbientBubble, index * 560);
      }
      window.setInterval(addAmbientBubble, 3300);
    }

    // Desktop mouse and pen: a soft particle trail follows movement and forms
    // a brighter cluster when the pointer moves quickly or shakes direction.
    document.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      const now = Date.now();
      const point = { x: event.clientX, y: event.clientY };
      let speed = 0;

      if (previousPointer) {
        const elapsed = Math.max(1, now - previousPointer.time);
        const dx = point.x - previousPointer.x;
        const dy = point.y - previousPointer.y;
        speed = Math.sqrt(dx * dx + dy * dy) / elapsed;
        if (previousPointer.dx != null && (dx * previousPointer.dx + dy * previousPointer.dy) < -28) {
          speed = Math.max(speed, 1.25);
        }
        point.dx = dx;
        point.dy = dy;
      }

      previousPointer = { x: point.x, y: point.y, dx: point.dx, dy: point.dy, time: now };
      lastPointerSpeed = speed;
      lastPoint = point;

      if (now - lastPointerTime < 75) return;
      lastPointerTime = now;
      emitBubbleBurst(point.x, point.y, speed > 1.05 ? 8 : 4);
    }, { passive: true });

    // A short burst on hover gives buttons, cards and navigation links a
    // visible response without changing their layout or click behaviour.
    document.addEventListener("pointerover", function (event) {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (!target || !target.closest || !target.closest("a, button, .portfolio-project-card, .skill-card, .services-1")) return;
      const now = Date.now();
      if (now - lastHoverTime < 420) return;
      lastHoverTime = now;
      emitBubbleBurst(event.clientX, event.clientY, 7);
    }, { passive: true });

    document.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch") return;
      lastPoint = { x: event.clientX, y: event.clientY };
      emitBubbleBurst(event.clientX, event.clientY, 9);
    }, { passive: true });

    // Touch interactions are separate from mouse pointer events. This makes
    // the same bubble trail work with a finger on Android and iPhone.
    document.addEventListener("touchstart", function (event) {
      if (!event.touches || !event.touches.length) return;
      const touch = event.touches[0];
      lastPoint = { x: touch.clientX, y: touch.clientY };
      lastTouchTime = Date.now();
      emitBubbleBurst(touch.clientX, touch.clientY, 8);
    }, { passive: true });

    document.addEventListener("touchmove", function (event) {
      if (!event.touches || !event.touches.length) return;
      const now = Date.now();
      if (now - lastTouchTime < 90) return;
      lastTouchTime = now;
      const touch = event.touches[0];
      lastPoint = { x: touch.clientX, y: touch.clientY };
      emitBubbleBurst(touch.clientX, touch.clientY, 5);
    }, { passive: true });

    // Scrolling also releases a small cluster near the current interaction
    // point. Throttling avoids excessive DOM work on long pages.
    window.addEventListener("scroll", function () {
      const now = Date.now();
      if (now - lastScrollTime < 165) return;
      lastScrollTime = now;
      const x = lastPoint && lastPoint.x ? lastPoint.x : window.innerWidth * 0.5;
      const y = lastPoint && lastPoint.y ? lastPoint.y : window.innerHeight * 0.52;
      emitBubbleBurst(x, y, 4);
    }, { passive: true });

    // Clean up pointer history after the user stops moving the mouse.
    window.addEventListener("pointerout", function (event) {
      if (event.relatedTarget === null && event.pointerType !== "touch") {
        previousPointer = null;
        lastPointerSpeed = 0;
      }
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
