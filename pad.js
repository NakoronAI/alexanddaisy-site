/* A game controller for the games of the site (Xbox, PlayStation, Switch and most others), through the browser's Gamepad API.
   Without a controller nothing is read and nothing changes. A browser shows a controller to the page only after one of
   its buttons is pressed: that first press only says hello (AdPad.change), it never starts or picks anything.

     <script src="pad.js"></script>      before the game's own script, without defer
     AdPad.change = on => { ... }        a controller came (true) or went (false)
     every frame:   if (AdPad.read()) { ... }        false: no controller, or the player is in another window
       .x .y                             where to fly, -1 to 1 for the cross, up to 1.25 for the stick pushed all the way
       .go                               "left" "right" "up" "down" or "": one step in a menu, again and again while held
       .yes .no .start .act              just pressed: A, B, START, any button but START
       .any                              something is being touched
     AdPad.a                             what the A button is called on this controller: "A", or "×"
     AdPad.walk(list, from, "left")      the button of a menu that lies that way, or null
     AdPad.shake(90)                     a short shake, only if the controller was used a moment ago */
window.AdPad = (function () {
  "use strict";
  var DEAD = .2, FULL = 1.25, count = 0, was = {}, still = {}, dir = "", again = 0, pressedAt = -1e9, keyAt = -1e9, usedAt = -1e9, now = function () { return performance.now(); };
  var P = { on: false, a: "A", x: 0, y: 0, go: "", yes: false, no: false, start: false, act: false, any: false, change: null, read: read, walk: walk, shake: shake };
  function pads() {
    var all = []; try { all = [].filter.call(navigator.getGamepads(), function (p) { return p && p.connected !== false; }); } catch (e) {}
    var good = all.filter(function (p) { return p.mapping === "standard"; }); return good.length ? good : all;          /* other things that call themselves controllers wait behind the real ones */
  }
  function down(p, i) { var b = p.buttons[i]; return !!b && (b.pressed || b.value > .5); }
  /* an axis of an unknown controller may rest anywhere. It counts after it has been seen at rest */
  function rested(p, i, ok) { var k = p.index + ":" + i; if (p.mapping === "standard") return true; if (ok) still[k] = true; return !!still[k]; }
  function look(p) {
    var s = { x: 0, y: 0, bx: 0, by: 0 }, nintendo = /057e|nintendo|joy-con|pro controller/i.test(p.id), std = p.mapping === "standard";
    s.yes = down(p, nintendo ? 1 : 0); s.no = down(p, nintendo ? 0 : 1); s.start = down(p, 9); s.act = false; for (var i = 0; i < 8; i++) if (down(p, i)) s.act = true;
    if (std) { s.bx = down(p, 15) - down(p, 14); s.by = down(p, 13) - down(p, 12); }
    else if (p.axes.length > 9) { var h = p.axes[9]; if (rested(p, 9, h > 1.05) && h <= 1.05) { h = Math.round((h + 1) * 3.5) * Math.PI / 4; s.bx = Math.round(Math.sin(h)); s.by = -Math.round(Math.cos(h)); } }
    var x = p.axes[0] || 0, y = p.axes[1] || 0; if (!rested(p, 0, Math.abs(x) < .3)) x = 0; if (!rested(p, 1, Math.abs(y) < .3)) y = 0;
    var m = Math.min(1, Math.hypot(x, y)); if (m > DEAD) { var v = Math.pow((m - DEAD) / (1 - DEAD), 1.35) * FULL / Math.hypot(x, y); s.x = x * v; s.y = y * v; }     /* a little push is slow, for the narrow gaps */
    s.m = m; s.name = /054c|dualshock|dualsense|playstation/i.test(p.id) ? "\u00d7" : "A"; return s;
  }
  function read() {
    P.x = P.y = 0; P.go = ""; P.yes = P.no = P.start = P.act = P.any = false; if (!count) return false;
    var t = now(), here = document.hasFocus(), want = "", list = pads(), edge = false;
    list.forEach(function (p) {
      var s = look(p), o = was[p.index]; was[p.index] = s; if (!o || !here) return;                 /* what is already held when it comes does not count */
      ["yes", "no", "start", "act"].forEach(function (k) { if (s[k] && !o[k]) { edge = true; P[k] = true; } });
      if (s.bx || s.by) { P.x = s.bx; P.y = s.by; } else if (s.m > DEAD && !P.x && !P.y) { P.x = s.x; P.y = s.y; }
      if (s.bx || s.by || s.m > .55) { var X = s.bx || s.by ? s.bx : s.x, Y = s.bx || s.by ? s.by : s.y; want = Math.abs(X) > Math.abs(Y) ? (X < 0 ? "left" : "right") : (Y < 0 ? "up" : "down"); }
      if (s.bx || s.by || s.m > DEAD || s.act || s.start) { P.any = true; if (P.a !== s.name) { P.a = s.name; if (P.change) P.change(true); } }
    });
    if (!here) { dir = ""; return false; }
    if (want !== dir) { dir = want; again = t + 380; P.go = want; } else if (want && t > again) { again = t + 120; P.go = want; }
    if (P.any) usedAt = t;
    if (edge) { if (t - keyAt < 60) P.yes = P.no = P.start = P.act = false; else pressedAt = t; }
    return true;
  }
  /* some computers turn the buttons into keys as well (Steam does). The same press must not count twice */
  addEventListener("keydown", function (e) { if (!P.on || !e.isTrusted || !/^(Enter|Escape| |Arrow\w+)$/.test(e.key)) return; if (now() - pressedAt < 120) { e.preventDefault(); e.stopImmediatePropagation(); } else keyAt = now(); }, true);
  function set() { var n = pads().length, on = n > 0; count = n; if (on !== P.on) { P.on = on; if (on) P.a = look(pads()[0]).name; if (P.change) P.change(on); } }
  addEventListener("gamepadconnected", function (e) { delete was[e.gamepad.index]; set(); });
  addEventListener("gamepaddisconnected", function (e) { var i = e.gamepad.index; delete was[i]; for (var k in still) if (k.split(":")[0] === String(i)) delete still[k]; set(); });
  function walk(list, from, way) {
    var box = function (e) { var r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }; };
    var f = box(from), side = way === "left" || way === "right", sign = way === "left" || way === "up" ? -1 : 1, best = null, score = 1e9, far = null, most = 0;
    list.forEach(function (e) {
      if (e === from) return; var q = box(e), d = side ? q.x - f.x : q.y - f.y, gap = side ? Math.max(0, q.t - f.b, f.t - q.b) : Math.max(0, q.l - f.r, f.l - q.r), off = side ? Math.abs(q.y - f.y) : Math.abs(q.x - f.x);
      if (side && Math.min(q.b, f.b) - Math.max(q.t, f.t) < 2) return;                                /* left and right stay in their row */
      if (!side && Math.min(q.b, f.b) - Math.max(q.t, f.t) > 2) return; d *= sign;
      if (d > 1) { var s = d + gap * 2 + off * .3; if (s < score) { score = s; best = e; } } else if (side && -d > most) { most = -d; far = e; }
    });
    return best || far;                                                                               /* at the end of a row: round to its other end */
  }
  function shake(ms, strong) {
    if (now() - usedAt > 1500) return;
    pads().forEach(function (p) { var v = p.vibrationActuator; if (v && v.playEffect) try { var q = v.playEffect("dual-rumble", { duration: ms, strongMagnitude: strong || .5, weakMagnitude: .6 }); if (q && q.catch) q.catch(function () {}); } catch (e) {} });
  }
  return P;
})();
