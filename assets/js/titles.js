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
 *   collection: ssp-collection-20 (approved Dec 2 2026 for the homepage Complete Collection buttons)
 *
 * Dec 6 2026 staging note (WOBBLE published on KDP Dec 5 2026, ASIN B0HTZS7NWX):
 *   Verified Associates StoreID on Rob's account: robertdomenic-20 (from Associates email, Nov 29 2026).
 *   The ssp-* tracking IDs above are NOT yet verified as created in Associates Central.
 *   To go live, after Rob authorizes and the listing shows as purchasable:
 *     1. associatesUrl = "https://www.amazon.com/dp/B0HTZS7NWX?tag=<verified tracking ID>"
 *     2. status = "available"
 *     3. buyEnabled = true
 *   The affiliate disclosure turns on automatically. Nunzio and Activities stay disabled.
 *   Launch plan (Rob, Dec 6 2026): site stays "coming soon" for WOBBLE until the single 3-book launch.
 *   Do not flip WOBBLE early; activate all three titles and the collection together on launch day.
 */
window.SSP_TITLES = {
  wobble: {
    name: "WOBBLE: The Wibble-Wobble Song",
    status: "coming-soon",      // "coming-soon" | "available"
    amazonUrl: "https://www.amazon.com/dp/B0HTZS7NWX", // plain Amazon product page, for reference only (published Dec 5 2026)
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

/* Complete Silly Suds Press Collection (homepage #collection).
 * Three INDIVIDUAL buttons, one per book. No bundle, set, discount or one-click purchase exists, so none is implied.
 * Collection buttons stay disabled unless ALL of these are true:
 *   1. buyEnabled below is true (explicit author authorization)
 *   2. EVERY title above is live (status "available", buyEnabled true, valid associatesUrl)
 *   3. each collectionUrls entry is a full https:// Amazon link with exactly one tag, tag=ssp-collection-20
 *      (enforced in code; any other or missing tag keeps all three collection buttons disabled)
 * Multi-item "add all to cart": INACTIVE. The legacy Add-to-Cart link failed a test on Dec 2 2026.
 * Revisit after publication only if a currently supported, Associates-compliant method is confirmed.
 * Never test through Silly Suds Press affiliate links and never place test orders.
 * Prices are never shown on this site (Associates price-display rule).
 */
window.SSP_COLLECTION = {
  trackingId: "ssp-collection-20",
  buyEnabled: false,
  collectionUrls: {
    wobble: "",      // e.g. https://www.amazon.com/dp/ASIN?tag=ssp-collection-20
    nunzio: "",
    activities: ""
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
  var C = window.SSP_COLLECTION || {}, urls = C.collectionUrls || {}, re = /^https:\/\/(www\.)?(amazon\.com|amzn\.to)\//;
  function tagged(u) {
    // Collection links must carry exactly the designated tracking ID, and only one tag (Associates single-tag rule).
    if (!re.test(u || "")) return false;
    var m = (u.split("?")[1] || "").split("#")[0].split("&").filter(function (p) { return p.indexOf("tag=") === 0; });
    return m.length === 1 && m[0] === "tag=" + C.trackingId;
  }
  var collectionLive = C.buyEnabled === true && C.trackingId === "ssp-collection-20" &&
    Object.keys(T).every(function (k) { return live(T[k]) && tagged(urls[k]); });
  if (collectionLive) document.querySelectorAll("[data-collection-buy]").forEach(function (el) {
    var k = el.getAttribute("data-collection-buy"), c = T[k];
    anyLive = true;
    var a = document.createElement("a");
    a.className = "btn primary";
    a.href = urls[k];
    a.rel = "sponsored noopener";
    a.target = "_blank";
    a.textContent = "Buy on Amazon";
    a.setAttribute("aria-label", "Buy " + c.name + " on Amazon (opens Amazon)");
    a.setAttribute("data-ssp-placement", "collection");
    a.setAttribute("data-ssp-title", k);
    el.replaceWith(a);
  });
  if (anyLive) document.querySelectorAll(".disclosure").forEach(function (d) { d.hidden = false; });
})();
