/* The stamps of the Fun Room, for every game. In a game's page:

     <script src="stamps.js" defer></script>
     if (window.AdStamps) AdStamps.give("pop", { ac: audioContext });      once, when the game is finished

   The first time, a paper card comes down and gets its stamp (4.6 seconds, nothing to press, the game goes on under it).
   After that nothing happens any more. give() says true when it was the first time. "ac" is for the sound; leave it out for silence.

   A new game: one entry in GAMES here ("ink" is the colour of its stamp), one picture images/stamps/<id>.webp (480 x 480, one ink), one call in the game.

   What is kept: which games are stamped, and on which day. Nothing else, and only in this browser.
   Safari throws away what a page has written when nobody came by for seven days of use. A cookie from the site itself stays,
   so keep() sends the same short line to /keep, and /keep hands it back as a cookie (functions/keep.js). The site stores nothing. */
(function () {
  "use strict";
  var GAMES = [
    { id: "vs",      name: "DAISY VS. MR. T",        href: "daisy-dont.html",   ink: "#7c2f62",
      names: ["DAISY VS. MR. T", "デイジー対おじさん", "DAISY VS. EL SR. T"],
      how: ["Win all 10 levels", "10面まで全部勝つ", "Gana los 10 niveles"],
      done: function () { return json("ad.returnToSender.trial.1").globe === true; } },
    { id: "pop",     name: "FRIEND POP",             href: "friend-pop.html",   ink: "#c33a2d",
      how: ["Clear level 5", "レベル5をクリアする", "Completa el nivel 5"],
      done: function () { var b = json("adPopTop10"); return Array.isArray(b) && b.some(function (e) { return e && e.lv > 5; }); } },
    { id: "lumo",    name: "LUMO VS. THE UPDATE",    href: "lumo-update.html",  ink: "#2d4487",
      names: ["LUMO VS. THE UPDATE", "ルモ対アップデート", "LUMO VS. LA ACTUALIZACIÓN"],
      how: ["Fly until morning", "朝まで飛ぶ", "Vuela hasta la mañana"],
      done: function () { return ("|" + (get("adUpdateWords") || "") + "|").indexOf("|THEN|") >= 0; } },
    { id: "river",   name: "WHAT THE RIVER BROUGHT", href: "river.html",        ink: "#1f6c62",
      names: ["WHAT THE RIVER BROUGHT", "川が運んできたもの", "LO QUE TRAJO EL RÍO"],
      how: ["Look into every window", "全部の窓をのぞく", "Mira por todas las ventanas"],
      done: function () { return !!json("adRiver.v2").attic; } },
    { id: "buttons", name: "LUMO'S BUTTONS",         href: "buttons.html",      ink: "#a86419",
      names: ["LUMO'S BUTTONS", "ルモのボタン", "LOS BOTONES DE LUMO"],
      how: ["Remember 12 lights", "光を12個、覚える", "Recuerda 12 luces"],
      done: function () { return !!json("adButtons.v1").clay; } }
  ];
  var FULL = 5, KEY = "adStamps.v1", COOKIE = "adStamps", V = "?v=1";
  var here = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");
  var LINE = /^[a-z0-9-]{1,16}\.\d{1,6}$/;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function json(k) { try { return JSON.parse(get(k)) || {}; } catch (e) { return {}; } }
  function pic(n) { return here + "images/stamps/" + n + ".webp" + V; }
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }

  /* ---------- the list: "pop.20812_lumo.20815", in the order they were pressed ---------- */
  function read(s) {
    return (s || "").split("_").filter(function (x) { return LINE.test(x); }).map(function (x) { var p = x.split("."); return { id: p[0], day: +p[1] }; });
  }
  function cookie() { var m = ("; " + document.cookie).split("; " + COOKIE + "=")[1]; return m ? m.split(";")[0] : ""; }
  var list = [];
  function load() {
    var a = read(get(KEY)), seen = {}, out = [];
    a.forEach(function (x) { if (!seen[x.id]) { seen[x.id] = x; out.push(x); } });
    read(cookie()).forEach(function (x) { if (!seen[x.id]) { seen[x.id] = x; out.push(x); } });       /* came back after a while: the cookie still knows */
    if (out.length > a.length) out.sort(function (p, q) { return p.day - q.day; });
    list = out; return out;
  }
  function line() { return list.map(function (x) { return x.id + "." + x.day; }).join("_"); }
  function save() { put(KEY, line()); }
  function keep() {
    if (!list.length || !window.fetch || location.protocol === "file:") return;
    try { fetch(here + "keep", { method: "POST", body: line(), credentials: "same-origin", keepalive: true }).catch(function () {}); } catch (e) {}
  }
  load();
  if (list.length) {
    if (get(KEY) !== line()) save();
    var once = "adStampsKept"; try { if (!sessionStorage.getItem(once)) { sessionStorage.setItem(once, "1"); keep(); } } catch (e) {}
  }

  function has(id) { return list.some(function (x) { return x.id === id; }); }
  function game(id) { return GAMES.filter(function (g) { return g.id === id; })[0]; }
  function add(id) {
    load(); if (has(id) || !game(id)) return false;
    list.push({ id: id, day: today() }); save(); keep(); return true;
  }
  /* finished before there were stamps, or in a game that does not tell us */
  function owed() { load(); return GAMES.filter(function (g) { var d = false; try { d = g.done && g.done(); } catch (e) {} return d && !has(g.id); }).map(function (g) { return g.id; }); }

  /* ---------- pon! ---------- */
  function pon(ac, at) {
    if (!ac || ac.state !== "running" || get("adPopMute") === "1") return;
    try {
      var t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain(), n = ac.createBuffer(1, ac.sampleRate * 0.09, ac.sampleRate), d = n.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), h = ac.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(74, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      s.buffer = n; f.type = "lowpass"; f.frequency.value = 1500; h.gain.value = 0.28;
      o.connect(g); g.connect(ac.destination); s.connect(f); f.connect(h); h.connect(ac.destination); o.start(t); o.stop(t + 0.26); s.start(t);
    } catch (e) {}
  }
  function lean(id) { var n = 0; for (var i = 0; i < id.length; i++) n = n * 31 + id.charCodeAt(i) & 65535; return (n % 15) - 7; }   /* every stamp sits a little crooked, always the same way */

  /* ---------- the card that comes down in a game ---------- */
  var CSS = ":host{all:initial}*{box-sizing:border-box}" +
    ".c{position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 12px);width:312px;height:136px;margin-left:-156px;border-radius:9px;background:#f4e8cd var(--paper);background-size:192px;box-shadow:0 1px 0 #fff8e6 inset,0 10px 26px rgba(8,6,20,.55),0 2px 5px rgba(8,6,20,.4);transform:translateY(-190px) rotate(-1.4deg);animation:in .5s cubic-bezier(.2,1.25,.4,1) forwards,hit .22s .95s,out .4s 4.2s cubic-bezier(.6,0,.9,.4) forwards}" +
    ".s{position:absolute;left:17px;top:16px;width:104px;height:104px;border-radius:50%;border:2px dashed rgba(74,47,34,.38)}" +
    ".m{position:absolute;left:8px;top:7px;width:122px;height:122px;opacity:0;animation:on .01s .98s forwards}" +
    ".t{position:absolute;left:31px;top:-46px;width:76px;opacity:0;transform:translateY(-120px) rotate(-9deg);animation:tool 1.1s .55s forwards}" +
    ".h{position:absolute;left:142px;top:24px;width:154px}" +
    ".d{position:absolute;left:143px;top:62px;display:flex;gap:7px}.d i{width:24px;height:24px;border-radius:50%;border:2px dashed rgba(74,47,34,.38);position:relative}" +
    ".d i.on:after{content:'';position:absolute;inset:-1px;border-radius:47% 53% 50% 50%/52% 48% 55% 45%;background:var(--ink)}.d i.new:after{transform:scale(0);animation:dot .3s 1.5s cubic-bezier(.2,1.6,.4,1) forwards}" +
    ".n{position:absolute;left:143px;top:97px;font:600 15px/1.2 Georgia,'Times New Roman','Hiragino Mincho ProN','Yu Mincho',serif;color:#4a2f22;letter-spacing:.02em}" +
    ".n.o{opacity:0;animation:on .2s 1.7s forwards}" +
    "@keyframes in{to{transform:translateY(0) rotate(-1.4deg)}}@keyframes out{to{transform:translateY(-190px) rotate(2deg)}}" +
    "@keyframes hit{0%{transform:translateY(0) rotate(-1.4deg)}35%{transform:translateY(5px) rotate(-.4deg)}100%{transform:translateY(0) rotate(-1.4deg)}}@keyframes on{to{opacity:1}}@keyframes dot{to{transform:scale(1)}}" +
    "@keyframes tool{0%{opacity:0;transform:translateY(-120px) rotate(-9deg)}12%{opacity:1}36%,52%{opacity:1;transform:translateY(0) rotate(0)}82%{opacity:1}100%{opacity:0;transform:translate(26px,-120px) rotate(10deg)}}" +
    "@media (prefers-reduced-motion:reduce){.c{transform:rotate(-1.4deg);opacity:0;animation:on .3s forwards,off .4s 4.2s forwards}.m,.d i.new:after,.n.o{opacity:1;transform:none;animation:none}.t{display:none}@keyframes off{to{opacity:0}}}";
  var OPEN = { en: "A door is open.", ja: "扉が開いた。", es: "Se abrió una puerta." };
  var queue = [], busy = false;
  function show(id, o) {
    queue.push([id, o || {}, list.map(function (x) { return x.id; }).indexOf(id)]); if (!busy) next();
  }
  function next() {
    var q = queue.shift(); if (!q) { busy = false; return; } busy = true;
    var id = q[0], o = q[1], at = q[2] < 0 ? list.length - 1 : q[2], n = at % FULL, host = document.createElement("div"), root, g = game(id), full = n === FULL - 1, lang = (o.lang || document.documentElement.lang || "en").slice(0, 2);
    host.setAttribute("role", "status"); host.setAttribute("aria-label", "Stamp: " + g.name + ". " + (n + 1) + " of " + FULL + ".");
    host.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;pointer-events:none";
    root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var dots = ""; for (var i = 0; i < FULL; i++) { var was = i <= n && list[at - n + i], w = was && game(was.id); dots += "<i class='" + (i < n ? "on" : i === n ? "on new" : "") + "'" + (w ? " style='--ink:" + w.ink + "'" : "") + "></i>"; }
    root.innerHTML = "<style>" + CSS + "</style><div class=c style=\"--paper:url('" + pic("paper") + "')\"><div class=s></div><img class=m alt='' src='" + pic(id) + "' style='transform:rotate(" + lean(id) + "deg)'><img class=h alt='' src='" + pic("title") + "'><div class=d>" + dots + "</div>" +
      (full ? "<div class='n o'>" + (OPEN[lang] || OPEN.en) + "</div>" : "<div class=n>" + (n + 1) + " / " + FULL + "</div>") + "<img class=t alt='' src='" + pic("tool") + "'></div>";
    var pics = [].slice.call(root.querySelectorAll("img")), left = pics.length, gone = false, card = root.querySelector(".c"); card.style.animationPlayState = "paused";
    function go() {                                                       /* everything is loaded: now it starts */
      if (gone) return; gone = true; document.body.appendChild(host); card.style.animationPlayState = "";
      pon(o.ac, 0.93); setTimeout(function () { host.remove(); next(); }, 4700);
    }
    pics.forEach(function (p) { if (p.complete) left--; else p.onload = p.onerror = function () { if (!--left) go(); }; }); if (!left) go(); setTimeout(go, 1500);
  }

  function give(id, o) { if (!add(id)) return false; if (!o || !o.quiet) show(id, o); return true; }

  window.AdStamps = {
    games: GAMES, full: FULL, give: give, has: has, owed: owed, show: show, pon: pon, lean: lean, pic: pic,
    list: function () { return load().slice(); },
    count: function () { return load().length; }
  };
})();
