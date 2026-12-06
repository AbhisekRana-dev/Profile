(function () {
  "use strict";

  var form = document.getElementById("portfolio-contact-form");
  var toast = document.getElementById("contact-success-toast");
  if (!form || !toast) return;

  var title = toast.querySelector(".contact-toast-title");
  var message = toast.querySelector(".contact-toast-message");
  var copy = toast.querySelector(".contact-toast-copy");
  var icon = toast.querySelector(".contact-toast-icon i");
  var closeButton = toast.querySelector(".contact-toast-close");
  var submitButton = form.querySelector('button[type="submit"]');
  var toastTimer = null;
  var hideTimer = null;
  var submitting = false;

  function hideToast() {
    window.clearTimeout(toastTimer);
    toast.classList.remove("is-visible");
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(function () {
      if (!toast.classList.contains("is-visible")) toast.hidden = true;
    }, 260);
  }

  function buildMailto() {
    var name = form.elements.name ? form.elements.name.value.trim() : "";
    var email = form.elements.email ? form.elements.email.value.trim() : "";
    var topic = form.elements.visitor_subject ? form.elements.visitor_subject.value : "Portfolio enquiry";
    var text = form.elements.message ? form.elements.message.value.trim() : "";
    var subject = "Portfolio enquiry: " + topic;
    var body = "Name: " + name + "\nEmail: " + email + "\nTopic: " + topic + "\n\nMessage:\n" + text;
    return "mailto:rabhisek2030@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function showToast(isError, heading, detail, offerEmailFallback) {
    window.clearTimeout(toastTimer);
    window.clearTimeout(hideTimer);
    toast.classList.toggle("is-error", Boolean(isError));
    title.textContent = heading;
    message.textContent = detail;
    icon.className = isError ? "fas fa-exclamation" : "fas fa-check";

    var oldLink = copy.querySelector(".contact-toast-fallback-link");
    if (oldLink) oldLink.remove();

    if (offerEmailFallback) {
      var link = document.createElement("a");
      link.className = "contact-toast-fallback-link";
      link.href = buildMailto();
      link.textContent = "Open your email app instead";
      link.style.display = "inline-block";
      link.style.marginTop = "7px";
      link.style.fontWeight = "700";
      link.style.textDecoration = "underline";
      link.style.color = "#315edb";
      copy.appendChild(link);
    }

    toast.hidden = false;
    window.requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });
    toastTimer = window.setTimeout(hideToast, 9000);
  }

  closeButton.addEventListener("click", hideToast);

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (submitting || !form.reportValidity()) return;

    // FormSubmit silently ignores a filled honeypot field.
    var honeypot = form.querySelector('[name="_honey"]');
    if (honeypot && honeypot.value.trim()) return;

    submitting = true;
    var originalButton = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Sending...</span>';
    form.setAttribute("aria-busy", "true");

    var controller = new AbortController();
    var timeoutId = window.setTimeout(function () {
      controller.abort();
    }, 18000);

    try {
      var payload = new URLSearchParams();
      new FormData(form).forEach(function (value, key) {
        payload.set(key, String(value));
      });
      payload.set("_replyto", form.elements.email.value.trim());
      payload.set("_subject", "Portfolio enquiry: " + form.elements.visitor_subject.value);

      // URL-encoded form data avoids the JSON preflight request that some
      // mobile browsers, privacy filters or network gateways block.
      var response = await fetch("https://formsubmit.co/ajax/rabhisek2030@gmail.com", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: payload,
        signal: controller.signal
      });

      var result;
      try {
        result = await response.json();
      } catch (parseError) {
        throw new Error("The email service returned an unreadable response. Your message was not confirmed.");
      }

      var accepted = result && String(result.success).toLowerCase() === "true";
      if (!response.ok || !accepted) {
        var reason = result && (result.message || result.error);
        throw new Error(reason ? String(reason) : "The email service did not accept this message.");
      }

      form.reset();
      showToast(false, "Message sent successfully!", "Your message was accepted by the email service. Thank you for reaching out.", false);
    } catch (error) {
      console.error("Portfolio contact form submission failed:", error);
      var detail;
      if (error && error.name === "AbortError") {
        detail = "The request timed out. Your message was not confirmed. Please try again or use the email option below.";
      } else if (error && error.name === "TypeError") {
        detail = "Your browser could not connect to the email service. Your message was not sent through the form. Use the email option below.";
      } else {
        detail = error && error.message ? error.message : "The message could not be sent. Please use the email option below.";
      }
      showToast(true, "Message could not be sent", detail, true);
    } finally {
      window.clearTimeout(timeoutId);
      submitting = false;
      submitButton.disabled = false;
      submitButton.innerHTML = originalButton;
      form.removeAttribute("aria-busy");
    }
  });
})();