/* "Listen to the opening": plays the author-approved canon excerpt, unaltered, only when the visitor presses the button.
 * Never re-encode, trim or replace wobble-opening.wav without the author's approval.
 * SHA-256 3ba6ba012e7d5bd4831b7683f12f2339493ba1f3006a5489e3ac44012754cbaf */
(() => {
  "use strict";
  const button = document.querySelector("#opening-play");
  const audio = document.querySelector("#opening-audio");
  const message = document.querySelector("#opening-status");
  if (!button || !audio) return;
  const label = playing => { button.textContent = playing ? "Stop the Opening" : "Listen to the Opening"; };
  const stop = () => { audio.pause(); audio.currentTime = 0; label(false); };
  button.hidden = false;
  button.addEventListener("click", async () => {
    if (!audio.paused) { stop(); return; }
    message.textContent = "";
    audio.currentTime = 0;
    label(true);
    try { await audio.play(); }
    catch (error) {
      label(false);
      if (error.name !== "AbortError") message.textContent = "The opening could not play. Please try again.";
    }
  });
  audio.addEventListener("ended", () => label(false));
  audio.addEventListener("pause", () => label(false));
  // Playing any piano key updates the note display, so stop the opening then: one sound at a time.
  const note = document.querySelector("#note-status");
  if (note) new MutationObserver(() => { if (!audio.paused) stop(); }).observe(note, { childList: true, characterData: true, subtree: true });
})();
