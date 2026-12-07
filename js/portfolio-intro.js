/* Short branded opening sequence for the portfolio home page. */
(function () {
  "use strict";
  var screen = document.getElementById("portfolio-opening-screen");
  if (!screen) return;
  var reducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    screen.hidden = true;
    document.body.classList.add("portfolio-opening-revealed");
    document.documentElement.classList.remove("portfolio-opening-pending");
    return;
  }
  var skipButton = document.getElementById("portfolio-opening-skip");
  var finished = false;
  var removeTimer;
  var countdownTimer;
  var secondsLeft = 3;
  var timeLabel = document.getElementById("portfolio-opening-time");
  screen.hidden = false;
  document.documentElement.classList.add("portfolio-opening-active");
  if (timeLabel) timeLabel.textContent = "3s left";
  countdownTimer = window.setInterval(function () {
    secondsLeft -= 1;
    if (secondsLeft > 0 && timeLabel) timeLabel.textContent = secondsLeft + "s left";
    if (secondsLeft <= 0) window.clearInterval(countdownTimer);
  }, 1000);
  function finishOpening() {
    if (finished) return;
    finished = true;
    window.clearTimeout(removeTimer);
    window.clearInterval(countdownTimer);
    screen.classList.add("is-exiting");
    document.body.classList.add("portfolio-opening-revealed");
    // Release the first-paint lock so the original homepage becomes visible under the fade.
    document.documentElement.classList.remove("portfolio-opening-pending");
    removeTimer = window.setTimeout(function () {
      document.documentElement.classList.remove("portfolio-opening-active");
      if (screen && screen.parentNode) screen.parentNode.removeChild(screen);
    }, 300);
  }
  if (skipButton) skipButton.addEventListener("click", finishOpening);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") finishOpening();
  }, { once: true });
  window.setTimeout(finishOpening, 3000);
})();
