/* Editorial homepage: progressive enhancement only. Content is fully
   visible with JavaScript disabled. */
(function () {
  try {
    var y = document.getElementById("il-year");
    if (y) y.textContent = String(new Date().getFullYear());
    // Close the mobile <details> menu after a link is chosen.
    document.querySelectorAll(".il-menu__sheet a").forEach(function (a) {
      a.addEventListener("click", function () {
        var d = a.closest("details");
        if (d) d.removeAttribute("open");
      });
    });
  } catch (e) {}
})();
