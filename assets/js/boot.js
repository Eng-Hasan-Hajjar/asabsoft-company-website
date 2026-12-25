(function () {
  "use strict";
  try {
    var q = new URLSearchParams(location.search).get("lang");
    var l = q === "en" || q === "ar" ? q : localStorage.getItem("asab-lang");
    if (l === "en") {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
    } else {
      document.documentElement.lang = "ar";
      document.documentElement.dir = "rtl";
    }
    var t = localStorage.getItem("asab-theme");
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
  } catch (e) {}
})();
