/* Tap-to-enlarge for sample pages. Uses the native <dialog> element: Esc, the close button
 * or a tap outside the page closes it, and focus returns to the page that was opened. */
(function () {
  var d = document.getElementById("lightbox");
  if (!d || typeof d.showModal !== "function") return; // very old browsers: images just stay inline
  var img = d.querySelector("img"), opener = null;
  document.querySelectorAll("button.zoom").forEach(function (b) {
    b.addEventListener("click", function () {
      var src = b.getAttribute("data-full"), inner = b.querySelector("img");
      img.src = src;
      img.alt = inner ? inner.alt : "";
      opener = b;
      d.showModal();
    });
  });
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  d.addEventListener("close", function () { img.src = ""; if (opener) opener.focus(); });
})();
