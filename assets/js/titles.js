/* Silly Suds Press: per-title retail configuration.
 *
 * Edit this file when a book becomes available or must be switched off.
 * Note (Dec 7 2026): live buttons are also written into the page HTML for crawlers. When a title changes,
 * update the HTML placeholders too, or the script will correct them only for visitors who run JavaScript.
 * Retail buttons stay disabled unless ALL of these are true for a title:
 *   1. status is "available"
 *   2. buyEnabled is true (explicit author authorization)
 *   3. associatesUrl is a full https:// Amazon Associates tracking link (amazon.com, amzn.to or link.amazon)
 * Kindle eBook buttons ([data-buy-ebook], added Dec 18 2026) also need ebookEnabled true and a valid ebookUrl;
 * if any check fails the eBook button is removed (no "coming soon" state).
 * When any title is enabled, the site-wide affiliate disclosure turns on automatically.
 * With JavaScript off, visitors see whatever the page HTML says (live links while all three titles are live).
 *
 * Proposed Associates tracking IDs (create in Associates Central before use):
 *   wobble: ssp-wobble-20   nunzio: ssp-nunzio-20   bundle: ssp-pair-20   social: ssp-social-20
 *   activities: none proposed yet (author decision)
 *   collection: ssp-collection-20 (approved Dec 2 2026 for the homepage Complete Collection buttons)
 */
window.SSP_TITLES = {
  wobble: {
    name: "WOBBLE: The Wibble-Wobble Song",
    status: "available",      // "coming-soon" | "available"  (ACTIVE Dec 6 2026, author authorized)
    amazonUrl: "https://www.amazon.com/dp/B0HTZS7NWX",              // ASIN from KDP "published" email Dec 5; verify on live page
    associatesUrl: "https://www.amazon.com/dp/B0HTZS7NWX?tag=ssp-wobble-20",  // Dec 7 2026: switched from short link https://link.amazon/B0bLfS5hs (author-approved) so the tag is in the URL on mobile and desktop. Earlier note: Author verified Dec 6 2026: opens the correct paperback with Associates attribution
    // alternate per-title link (ssp-wobble-20 created Dec 3): https://www.amazon.com/dp/B0HTZS7NWX?tag=ssp-wobble-20
    // ASIN B0HTZS7NWX · ISBN 9798982977304 · list $14.99 (prices are never shown on this site)
    buyEnabled: true,           // author authorized Dec 6 2026
    ebookUrl: "https://www.amazon.com/dp/B0HWFRWQ44?tag=ssp-wobble-20",  // Kindle eBook ASIN B0HWFRWQ44, live on KDP Bookshelf Dec 18 2026 ($4.99, KDP Select)
    ebookEnabled: true          // author authorized Dec 18 2026
  },
  nunzio: {
    name: "Nunzio's Purple Sweater",
    status: "available",      // RE-ACTIVATED Dec 7 2026: corrected edition republished (KDP email 4:54 PM ET), author authorized
    amazonUrl: "https://www.amazon.com/dp/B0HV11D3JB",              // ASIN from KDP "published" email Dec 5 (7:58 PM ET); verify on live page
    associatesUrl: "https://www.amazon.com/dp/B0HV11D3JB?tag=ssp-nunzio-20",  // Dec 7 2026: switched from short link https://link.amazon/B05sWRxLW (author-approved): mobile landing showed no tag. Earlier note: Author verified Dec 6 2026: opens the correct paperback with Associates attribution
    // alternate per-title link (ssp-nunzio-20 created Dec 3): https://www.amazon.com/dp/B0HV11D3JB?tag=ssp-nunzio-20
    // ASIN B0HV11D3JB · ISBN 9798982977311 · list $14.99 (prices are never shown on this site)
    buyEnabled: true,           // author re-authorized Dec 7 2026
    ebookUrl: "https://www.amazon.com/dp/B0HTSBKLY6?tag=ssp-nunzio-20",  // Kindle eBook ASIN B0HTSBKLY6, live on KDP Bookshelf Dec 18 2026 ($4.99, KDP Select)
    ebookEnabled: true          // author authorized Dec 18 2026
  },
  activities: {
    name: "The Wibble-Wobble Coloring & Activity Book",
    status: "available",      // ACTIVE Dec 7 2026, author authorized
    amazonUrl: "https://www.amazon.com/dp/B0HV4RRQ34",              // ASIN from KDP "published" email Dec 7 (9:40 AM ET)
    associatesUrl: "https://www.amazon.com/dp/B0HV4RRQ34?tag=ssp-activity-20",  // per-title tracking ID ssp-activity-20 (created Dec 3)
    // ASIN B0HV4RRQ34 · ISBN 9798982977328 · list $10.99 (prices are never shown on this site)
    buyEnabled: true            // author authorized Dec 7 2026
  }
};

/* Complete Silly Suds Press Collection (homepage #collection).
 * Three INDIVIDUAL buttons, one per book. No bundle, set, discount or one-click purchase exists, so none is implied.
 * Each collection button turns on as soon as its own title is live (changed Dec 6 2026 at author request).
 * The ssp-collection-20 URLs are used only when ALL of these are true (otherwise the title's verified Associates link is used):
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
    wobble: "https://www.amazon.com/dp/B0HTZS7NWX?tag=ssp-collection-20",      // STAGED; inactive until all three titles are live
    nunzio: "",
    activities: ""
  }
};

(function () {
  // Live buttons, "Available now" badges and the disclosure are written directly into each page's HTML
  // (Dec 7 2026) so search engines and AI crawlers that do not run scripts see the books as available.
  // This script remains the safety switch: it re-syncs every placeholder with the settings above, so turning
  // a title off here (status or buyEnabled) still disables its buttons and badge for every visitor.
  var T = window.SSP_TITLES, anyLive = false;
  function live(c) {
    return c && c.status === "available" && c.buyEnabled === true &&
      /^https:\/\/((www\.)?(amazon\.com|amzn\.to)|link\.amazon)\//.test(c.associatesUrl || "");
  }
  function disabled(attr, k) {
    var s = document.createElement("span");
    s.className = "btn disabled";
    s.setAttribute("aria-disabled", "true");
    s.setAttribute(attr, k);
    s.textContent = "Buy on Amazon (coming soon)";
    return s;
  }
  function liveLink(c, href) {
    var a = document.createElement("a");
    a.className = "btn primary";
    a.href = href;
    a.rel = "sponsored noopener";
    a.target = "_blank";
    a.textContent = "Buy on Amazon";
    a.setAttribute("aria-label", "Buy " + c.name + " on Amazon (opens Amazon)");
    return a;
  }
  document.querySelectorAll("[data-buy]").forEach(function (el) {
    var k = el.getAttribute("data-buy"), c = T[k];
    if (!live(c)) { el.replaceWith(disabled("data-buy", k)); return; }
    anyLive = true;
    var a = liveLink(c, c.associatesUrl);
    a.setAttribute("data-buy", k);
    el.replaceWith(a);
  });
  document.querySelectorAll("[data-buy-ebook]").forEach(function (el) {
    var k = el.getAttribute("data-buy-ebook"), c = T[k];
    if (!live(c) || c.ebookEnabled !== true ||
        !/^https:\/\/((www\.)?(amazon\.com|amzn\.to)|link\.amazon)\//.test(c.ebookUrl || "")) { el.remove(); return; }
    anyLive = true;
    var a = liveLink(c, c.ebookUrl);
    a.className = "btn ghost";
    a.textContent = "Kindle eBook";
    a.setAttribute("aria-label", "Buy the " + c.name + " Kindle eBook on Amazon (opens Amazon)");
    a.setAttribute("data-buy-ebook", k);
    el.replaceWith(a);
  });
  document.querySelectorAll("[data-status]").forEach(function (el) {
    var k = el.getAttribute("data-status");
    if (!Object.prototype.hasOwnProperty.call(T, k)) return; // not a book badge (e.g. Play Corner status)
    el.textContent = live(T[k]) ? "Available now" : "Coming soon";
  });
  var C = window.SSP_COLLECTION || {}, urls = C.collectionUrls || {}, re = /^https:\/\/((www\.)?(amazon\.com|amzn\.to)|link\.amazon)\//;
  function tagged(u) {
    // Collection links must carry exactly the designated tracking ID, and only one tag (Associates single-tag rule).
    if (!re.test(u || "")) return false;
    var m = (u.split("?")[1] || "").split("#")[0].split("&").filter(function (p) { return p.indexOf("tag=") === 0; });
    return m.length === 1 && m[0] === "tag=" + C.trackingId;
  }
  // Collection buttons activate per title (author request Dec 6 2026). A title uses its ssp-collection-20 URL only when
  // SSP_COLLECTION.buyEnabled is true and the URL passes the tag check; otherwise it uses the title's author-verified Associates link.
  var collectionTagOn = C.buyEnabled === true && C.trackingId === "ssp-collection-20";
  document.querySelectorAll("[data-collection-buy]").forEach(function (el) {
    var k = el.getAttribute("data-collection-buy"), c = T[k];
    if (!live(c)) { el.replaceWith(disabled("data-collection-buy", k)); return; }
    anyLive = true;
    var a = liveLink(c, (collectionTagOn && tagged(urls[k])) ? urls[k] : c.associatesUrl);
    a.setAttribute("data-ssp-placement", "collection");
    a.setAttribute("data-ssp-title", k);
    a.setAttribute("data-collection-buy", k);
    el.replaceWith(a);
  });
  // Disclosure shows whenever any Amazon link is live (it is pre-rendered visible while all three titles are live).
  var pageHasBuy = document.querySelector("[data-buy],[data-buy-ebook],[data-collection-buy]");
  if (pageHasBuy) document.querySelectorAll(".disclosure").forEach(function (d) { d.hidden = !anyLive; });
})();
