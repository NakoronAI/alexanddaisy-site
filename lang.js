/* One language for the whole site: English, Japanese or Spanish.
   The first visit follows the language the phone or the computer is set to. Not the country: somebody from Japan who lives
   in Georgia gets Japanese, and a traveler in Tokyo keeps English. Any other language gets English.
   Pressing a language anywhere is kept (adLang, only in this browser), and every page follows it.

     <script src="lang.js"></script>          before the page's own script, without defer
     AdLang.get()                             "en", "ja" or "es"
     AdLang.set("ja")                         when somebody presses a language

   A new language: one word in LANGS, and the words of every page. */
window.AdLang = (function () {
  "use strict";
  var LANGS = ["en", "ja", "es"], KEY = "adLang";
  function saved() { try { var k = localStorage.getItem(KEY); return LANGS.indexOf(k) >= 0 ? k : null; } catch (e) { return null; } }
  function device() {
    var a = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < a.length; i++) { var k = String(a[i]).toLowerCase().split("-")[0]; if (LANGS.indexOf(k) >= 0) return k; }
    return "en";
  }
  function set(k) { if (LANGS.indexOf(k) >= 0) try { localStorage.setItem(KEY, k); } catch (e) {} }
  return {
    langs: LANGS,
    get: function () { return saved() || device(); },
    set: set,
    /* the games used to keep a language each. English was only what they started with, so it does not count as chosen */
    before: function (k) { if (k && k !== "en" && !saved()) set(k); }
  };
})();
