/* One language for the whole site: English, Japanese or Spanish.
   The first visit follows the language the phone or the computer is set to. Not the country: somebody from Japan who lives
   in America gets Japanese, and a traveler in Tokyo keeps English. Any other language gets English.
   Pressing a language anywhere is kept (adLang, only in this browser), and every page follows it.

     <script src="lang.js"></script>          before the page's own script, without defer
     AdLang.get()                             "en", "ja" or "es"
     AdLang.set("ja")                         when somebody presses a language
     AdLang.buttons(box, then)                the three buttons; then("ja") is called after a press
     AdLang.font("DotGothic16", 400, words)   Japanese letters, only the ones in "words"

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
  function get() { return saved() || device(); }
  /* EN, 日本語, ES in "box". The page draws them: button, and button[aria-pressed="true"] */
  function buttons(box, then) {
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Language");
    LANGS.forEach(function (k, i) {
      var b = document.createElement("button");
      b.type = "button"; b.lang = k; b.textContent = ["EN", "日本語", "ES"][i];
      b.setAttribute("aria-pressed", String(k === get()));
      b.addEventListener("click", function () {
        set(k);
        [].forEach.call(box.children, function (c) { c.setAttribute("aria-pressed", String(c.lang === k)); });
        then(k);
      });
      box.appendChild(b);
    });
  }
  /* The typefaces of the site have no Japanese letters. Google cuts out just the ones we ask for: a few KB, and only for pages that speak Japanese */
  function font(family, weight, words) {
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + family.replace(/ /g, "+") + (weight === 400 ? "" : ":wght@" + weight) +
      "&display=swap&text=" + encodeURIComponent(Array.from(new Set(words)).sort().join(""));
    document.head.appendChild(l);
  }
  return {
    langs: LANGS,
    buttons: buttons,
    font: font,
    get: get,
    set: set,
    /* the games used to keep a language each. English was only what they started with, so it does not count as chosen */
    before: function (k) { if (k && k !== "en" && !saved()) set(k); }
  };
})();
