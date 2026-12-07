/* Oasis Radio LIKE GOALS overlay module.
   Badge: "Next like goal: 150,000" + current likes + filling candy-cane bar. Every multiple of 50,000 => big celebration.
   Likes come from Bob: SSE event {type:'likes', total, roomId} on /events, plus /api/status {likes, roomId} polled as a fallback.
   URL params:  testlikes=49990  (fake counter, ignores Bob, never saved)   testrate=8 (likes per tick) testms=300 (tick ms)
                lgstep=50000   lgpos=tr|tl|br|bl   lgxmas=1|0   lgmute=1   bg=1 (dark preview background)   lgreset=1 (forget celebrated goals) */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var STEP = Math.max(1000, +q.get('lgstep') || 50000);
  var TEST = q.has('testlikes');
  var XMAS = q.has('lgxmas') ? q.get('lgxmas') !== '0' : (new Date().getMonth() === 11 || new Date().getMonth() === 0 && new Date().getDate() < 7);
  var MUTE = q.get('lgmute') === '1';
  var POS = /^(tl|tr|bl|br)$/.test(q.get('lgpos') || '') ? q.get('lgpos') : 'tr';
  var CELEB_MS = 8000;

  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function short(n) { if (n >= 1e6) { var m = n / 1e6; return (m === Math.floor(m) ? m : m.toFixed(2).replace(/0+$/, '')) + 'M'; } return Math.round(n / 1000) + 'K'; }

  /* ---------- styles + DOM ---------- */
  if (XMAS) { var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&display=swap'; document.head.appendChild(fl); }
  var FONT = XMAS ? "'Mountains of Christmas'," : '';
  var st = document.createElement('style');
  st.textContent = [
    '#lg-badge{position:fixed;z-index:9;pointer-events:none;width:min(25vw,360px);min-width:210px;padding:.9vh 1.1vw 1.1vh;border-radius:16px;color:#fff;font-family:Montserrat,"Segoe UI",Arial,sans-serif;',
    ' background:linear-gradient(135deg,rgba(40,0,80,.84),rgba(120,0,110,.8));box-shadow:0 0 0 2px #00f0ff,0 0 18px rgba(255,43,214,.75),0 6px 18px rgba(0,0,0,.5);',
    ' opacity:0;transform:translateY(-14px) scale(.94);transition:opacity .6s ease,transform .6s cubic-bezier(.2,1.3,.4,1)}',
    '#lg-badge.on{opacity:1;transform:none}',
    '#lg-badge.tr{top:2vh;right:1.6vw}#lg-badge.tl{top:2vh;left:1.6vw}#lg-badge.br{bottom:2vh;right:1.6vw}#lg-badge.bl{bottom:2vh;left:1.6vw}',
    '#lg-badge .lg-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}',
    '#lg-badge .lg-lbl{font-weight:800;font-size:min(1.55vh,1.2vw);letter-spacing:.16em;text-transform:uppercase;color:#ffe600;text-shadow:0 0 8px rgba(255,43,214,.9)}',
    '#lg-badge .lg-goal{font-family:Montserrat,sans-serif;font-weight:800;font-size:min(3.9vh,2.9vw);line-height:1;color:#fff;text-shadow:0 0 10px #ff2bd6,0 2px 3px rgba(0,0,0,.7)}',
    '#lg-badge .lg-bar{position:relative;margin-top:.7vh;height:min(2.6vh,2vw);min-height:13px;border-radius:99px;background:rgba(0,0,0,.55);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55);overflow:hidden}',
    '#lg-badge .lg-fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:99px;transition:width .9s ease;',
    ' background:linear-gradient(90deg,#ff2bd6,#ff8a00,#ffe600);box-shadow:0 0 12px rgba(255,138,0,.9)}',
    '#lg-badge.xmas .lg-fill{background:repeating-linear-gradient(-45deg,#ff1744 0 9px,#fff 9px 18px);background-size:25px 25px;animation:lgcane 1s linear infinite;box-shadow:0 0 12px rgba(255,23,68,.9)}',
    '@keyframes lgcane{to{background-position:25px 0}}',
    '#lg-badge .lg-sub{display:flex;justify-content:space-between;margin-top:.6vh;font-weight:700;font-size:min(1.7vh,1.3vw);color:#e9d8ff;text-shadow:0 1px 3px rgba(0,0,0,.8)}',
    '#lg-badge .lg-sub b{color:#fff}',
    '#lg-badge .lg-snow{position:absolute;left:10px;right:10px;top:-5px;height:9px;border-radius:9px;background:#fff;opacity:.92;display:none}',
    '#lg-badge.xmas .lg-snow{display:block}',
    '#lg-badge.flash{animation:lgflash .5s ease-in-out 6}',
    '@keyframes lgflash{50%{box-shadow:0 0 0 3px #ffe600,0 0 44px #ffe600,0 6px 18px rgba(0,0,0,.5)}}',
    '#lg-celeb{position:fixed;inset:0;z-index:19;display:none;pointer-events:none;align-items:center;justify-content:center;flex-direction:column;text-align:center;',
    ' background:radial-gradient(ellipse at center,rgba(60,0,70,.42),rgba(10,0,30,.22) 70%);opacity:0;transition:opacity .5s ease;font-family:Montserrat,"Segoe UI",Arial,sans-serif}',
    '#lg-celeb.on{display:flex}#lg-celeb.vis{opacity:1}',
    '#lg-celeb canvas{position:absolute;inset:0;width:100%;height:100%}',
    '#lg-celeb .lg-big{position:relative;font-family:Montserrat,sans-serif;font-weight:900;font-size:min(19vh,15vw);line-height:1;margin-top:-18vh;color:#fff;',
    ' background:linear-gradient(90deg,#ff2bd6,#ffe600,#00f0ff,#ff8a00,#ff2bd6);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;',
    ' filter:drop-shadow(0 0 16px rgba(255,43,214,.9)) drop-shadow(0 5px 8px rgba(0,0,0,.8));animation:lgshine 2.2s linear infinite,lgzoom .9s cubic-bezier(.2,1.7,.4,1) both}',
    '#lg-celeb .lg-line{position:relative;margin-top:1vh;font-family:' + FONT + 'Montserrat,sans-serif;font-weight:800;font-size:min(6vh,5vw);color:#fff;text-shadow:0 0 16px rgba(255,43,214,.95),0 3px 6px rgba(0,0,0,.85)}',
    '#lg-celeb .lg-nxt{position:relative;margin-top:.8vh;font-weight:800;font-size:min(3vh,2.4vw);color:#ffe600;letter-spacing:.08em;text-shadow:0 0 10px rgba(0,0,0,.9)}',
    '@keyframes lgshine{to{background-position:300% center}}',
    '@keyframes lgzoom{0%{transform:scale(.2);opacity:0}100%{transform:none;opacity:1}}'
  ].join('\n');
  document.head.appendChild(st);

  function mk() {
    if (q.get('bg') === '1') document.body.classList.add('preview');
    var b = document.createElement('div'); b.id = 'lg-badge'; b.className = POS + (XMAS ? ' xmas' : '');
    b.innerHTML = '<div class="lg-snow"></div><div class="lg-top"><span class="lg-lbl">' + (XMAS ? '🎄 ' : '❤️ ') + 'Next like goal</span><span class="lg-goal">0</span></div>' +
      '<div class="lg-bar"><div class="lg-fill"></div></div><div class="lg-sub"><span><b class="lg-cur">0</b> likes</span><span class="lg-togo"></span></div>';
    document.body.appendChild(b);
    var c = document.createElement('div'); c.id = 'lg-celeb';
    c.innerHTML = '<canvas></canvas><div class="lg-big"></div><div class="lg-line">Thank you chat! ❤️🎉</div><div class="lg-nxt"></div>';
    document.body.appendChild(c);
    return { b: b, c: c };
  }

  var el, total = null, roomKey = null, lastCeleb = null, celebrating = false, pending = [], shownTotal = null, started = false;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function dayKey() { return new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 10); }   // UAE day
  function key() { return 'oasisLikeGoal:' + (roomKey || dayKey()); }

  function render(n) {
    shownTotal = n;
    var base = Math.floor(n / STEP) * STEP, next = base + STEP;
    el.b.querySelector('.lg-goal').textContent = fmt(next);
    el.b.querySelector('.lg-cur').textContent = fmt(n);
    el.b.querySelector('.lg-togo').textContent = fmt(next - n) + ' to go';
    el.b.querySelector('.lg-fill').style.width = Math.max(2, Math.min(100, (n - base) / STEP * 100)).toFixed(2) + '%';
    el.b.classList.add('on');
  }

  /* ---------- sound (tiny synth fanfare; muted with lgmute=1) ---------- */
  var actx = null;
  function fanfare() {
    if (MUTE) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime + .02, notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), s = t + i * .13;
        o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.08, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + (i === notes.length - 1 ? .9 : .2));
        o.connect(g); g.connect(actx.destination); o.start(s); o.stop(s + 1);
      });
    } catch (e) {}
  }

  /* ---------- fireworks + confetti on a canvas ---------- */
  function show(goal, nextGoal) {
    celebrating = true;
    var c = el.c, cv = c.querySelector('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, x = cv.getContext('2d');
    c.querySelector('.lg-big').textContent = short(goal) + ' LIKES!';
    c.querySelector('.lg-nxt').textContent = 'Next goal: ' + fmt(nextGoal);
    c.classList.add('on'); requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('vis'); }); });
    el.b.classList.add('flash'); fanfare();
    var COLS = ['#ff2bd6', '#00f0ff', '#ffe600', '#39ff14', '#ff8a00', XMAS ? '#ff1744' : '#ffffff', XMAS ? '#ffffff' : '#7c4dff'];
    var P = [], C = [], t0 = performance.now(), lastBurst = 0, raf;
    function burst() {
      var cx = (.12 + Math.random() * .76) * W, cy = (.1 + Math.random() * .5) * H, col = COLS[Math.floor(Math.random() * COLS.length)], n = 46;
      for (var i = 0; i < n; i++) { var a = i / n * 6.283 + Math.random() * .2, v = (3 + Math.random() * 4.5) * dpr; P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, col: Math.random() < .25 ? '#fff' : col }); }
    }
    function conf(n) { for (var i = 0; i < n; i++) C.push({ x: Math.random() * W, y: -20 * dpr, vx: (Math.random() - .5) * 2 * dpr, vy: (2 + Math.random() * 4) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .3, w: (6 + Math.random() * 6) * dpr, h: (10 + Math.random() * 8) * dpr, col: COLS[Math.floor(Math.random() * COLS.length)] }); }
    function frame(now) {
      var el_ = now - t0; x.clearRect(0, 0, W, H);
      if (el_ < CELEB_MS - 2200) { if (now - lastBurst > 380) { lastBurst = now; burst(); if (Math.random() < .5) burst(); } if (Math.random() < .5) conf(3); }
      P = P.filter(function (p) { return p.l > 0; });
      P.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .07 * dpr; p.vx *= .985; p.l -= .014; x.globalAlpha = Math.max(0, p.l); x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, 2.6 * dpr, 0, 6.283); x.fill(); });
      C = C.filter(function (p) { return p.y < H + 30; });
      C.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.r += p.vr; x.globalAlpha = .95; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); });
      x.globalAlpha = 1;
      if (el_ < CELEB_MS) raf = requestAnimationFrame(frame); else done();
    }
    function done() {
      cancelAnimationFrame(raf); c.classList.remove('vis');
      setTimeout(function () { c.classList.remove('on'); x.clearRect(0, 0, W, H); el.b.classList.remove('flash'); celebrating = false; if (shownTotal != null && total != null) render(total); drain(); }, 600);
    }
    conf(60); raf = requestAnimationFrame(frame);
    // bar: fill to 100% on the goal just hit, then roll over to the next goal
    var base = goal - STEP; el.b.querySelector('.lg-goal').textContent = fmt(goal); el.b.querySelector('.lg-cur').textContent = fmt(goal);
    el.b.querySelector('.lg-togo').textContent = 'GOAL HIT! 🎉'; el.b.querySelector('.lg-fill').style.width = '100%';
  }
  function drain() { if (!celebrating && pending.length) { var g = pending.shift(); show(g, g + STEP); } }

  /* ---------- feed handling ---------- */
  function onTotal(n, room) {
    n = Math.floor(+n); if (!(n >= 0)) return;
    if (!TEST && room && String(room) !== roomKey) { roomKey = String(room); lastCeleb = null; started = false; }   // new Live: re-baseline
    if (!started) {
      started = true;
      var s = TEST ? null : lsGet(key());
      lastCeleb = s == null ? null : +s;
      var g0 = Math.floor(n / STEP);
      if (lastCeleb == null) { lastCeleb = g0; if (!TEST) lsSet(key(), String(g0)); }   // first sight of this Live: just baseline, never celebrate a goal we didn't watch
    }
    if (total != null && n < total && !TEST) { /* count never goes down within a Live; ignore glitches */ if (total - n < STEP) return; }
    total = n;
    var g = Math.floor(n / STEP);
    if (g > lastCeleb) {
      // celebrate the highest goal crossed (skip intermediates if several arrive at once)
      lastCeleb = g; if (!TEST) lsSet(key(), String(g));
      pending.push(g * STEP);
    }
    if (!celebrating) { if (pending.length) drain(); else render(n); }
  }

  function startFeeds() {
    if (TEST) {
      var cur = +q.get('testlikes') || 49950, rate = Math.max(1, +q.get('testrate') || 8), ms = Math.max(80, +q.get('testms') || 300);
      onTotal(cur);
      setInterval(function () { cur += Math.ceil(Math.random() * rate); onTotal(cur); }, ms);
      return;
    }
    if (window.OasisBus && OasisBus.boxStream) OasisBus.boxStream(q.get('channel') === 'test' ? '/events?channel=test' : '/events', function (d) { if (d && d.type === 'likes' && d.total != null) onTotal(d.total, d.roomId); });
    function poll() {
      var api = window.OasisBus && OasisBus.api ? OasisBus.api : function (p) { return fetch('https://bob.oasisradio.live' + p, { cache: 'no-store' }).then(function (r) { return r.json(); }); };
      api('/api/status').then(function (s) { if (s && s.likes != null && s.live !== false) onTotal(s.likes, s.roomId); }).catch(function () {});
    }
    poll(); setInterval(poll, 15000);
  }

  function init() {
    if (q.get('lgreset') === '1') { try { Object.keys(localStorage).filter(function (k) { return k.indexOf('oasisLikeGoal:') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} }
    el = mk(); startFeeds();
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
