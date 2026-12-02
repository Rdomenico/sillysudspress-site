/* Silly Suds Press: per-title retail configuration.
 *
 * This is the ONLY file to edit when a book becomes available.
 * Retail buttons stay disabled unless ALL of these are true for a title:
 *   1. status is "available"
 *   2. buyEnabled is true (explicit author authorization)
 *   3. associatesUrl is a full https:// Amazon Associates tracking link
 * When any title is enabled, the site-wide affiliate disclosure turns on automatically.
 * With JavaScript off, every button stays disabled (safe default).
 *
 * Proposed Associates tracking IDs (create in Associates Central before use):
 *   wobble: ssp-wobble-20   nunzio: ssp-nunzio-20   bundle: ssp-pair-20   social: ssp-social-20
 *   activities: none proposed yet (author decision)
 */
window.SSP_TITLES = {
  wobble: {
    name: "WOBBLE: The Wibble-Wobble Song",
    status: "coming-soon",      // "coming-soon" | "available"
    amazonUrl: "",              // plain Amazon product page, for reference only
    associatesUrl: "",          // tracking link actually used on the button
    buyEnabled: false           // author authorization switch
  },
  nunzio: {
    name: "Nunzio's Purple Sweater",
    status: "coming-soon",
    amazonUrl: "",
    associatesUrl: "",
    buyEnabled: false
  },
  activities: {
    name: "The Wibble-Wobble Coloring & Activity Book",
    status: "coming-soon",
    amazonUrl: "",
    associatesUrl: "",
    buyEnabled: false
  }
};

(function () {
  var T = window.SSP_TITLES, anyLive = false;
  function live(c) {
    return c && c.status === "available" && c.buyEnabled === true &&
      /^https:\/\/(www\.)?(amazon\.com|amzn\.to)\//.test(c.associatesUrl || "");
  }
  document.querySelectorAll("[data-buy]").forEach(function (el) {
    var c = T[el.getAttribute("data-buy")];
    if (!live(c)) return;
    anyLive = true;
    var a = document.createElement("a");
    a.className = "btn primary";
    a.href = c.associatesUrl;
    a.rel = "sponsored noopener";
    a.target = "_blank";
    a.textContent = "Buy on Amazon";
    a.setAttribute("aria-label", "Buy " + c.name + " on Amazon (opens Amazon)");
    el.replaceWith(a);
  });
  document.querySelectorAll("[data-status]").forEach(function (el) {
    if (live(T[el.getAttribute("data-status")])) el.textContent = "Available now";
  });
  if (anyLive) document.querySelectorAll(".disclosure").forEach(function (d) { d.hidden = false; });
})();
