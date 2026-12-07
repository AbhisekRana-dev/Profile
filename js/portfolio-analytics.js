/*
 * Google Analytics 4 integration.
 * Add your GA4 Measurement ID (format: G-XXXXXXXXXX) below after creating a GA4 web stream.
 * Analytics remains safely disabled until a real ID is configured; no fake visitor counts are shown.
 */
(function () {
  "use strict";
  var GA_MEASUREMENT_ID = ""; // Example: "G-ABC1234567"
  if (!/^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID, { send_page_view: true, anonymize_ip: true });
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_MEASUREMENT_ID);
  script.onerror = function () { console.warn("[Portfolio Analytics] Google Analytics could not load."); };
  document.head.appendChild(script);
})();
