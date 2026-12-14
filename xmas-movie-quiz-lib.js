// Oasis Radio · Christmas Movie Music Quiz – shared game logic (browser + Node).
// The same file runs on the overlay, the control page and Bob's server (copied there as xmas-quiz-lib.js),
// so all three agree on questions, accepted answers and scoring.
// Question n = track n of Bill's playlist https://music.youtube.com/playlist?list=PLTBdqIeToK9M (same order).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisXmasQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisXmasQuizState_v1';
  const CHANNEL = 'oasis-xmas-movie-quiz';
  const POINTS = [3, 2, 1];   // 1st, 2nd, 3rd correct; everyone after gets LATE
  const LATE = 1;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;

  const TRACKS = [
    {"n":1,"song":"Christmas Is All Around","artist":"Billy Mack","film":"Love Actually","year":2003,"fact":"Sung in the film by Bill Nighy as ageing rock star Billy Mack; it reworks the Troggs' \"Love Is All Around\"."},
    {"n":2,"song":"Walking in the Air","artist":"Peter Auty","film":"The Snowman","year":1982,"fact":"Sung in the 1982 film by choirboy Peter Auty; Aled Jones had the hit single version in 1985."},
    {"n":3,"song":"Somewhere in My Memory","artist":"John Williams","film":"Home Alone","year":1990,"fact":"Composed by John Williams, with lyrics by Leslie Bricusse."},
    {"n":4,"song":"Baby, It's Cold Outside","artist":"Zooey Deschanel & Leon Redbone","film":"Elf","year":2003,"fact":""},
    {"n":5,"song":"Rudolph the Red-Nosed Reindeer","artist":"Burl Ives","film":"Rudolph the Red-Nosed Reindeer","year":1964,"fact":"Burl Ives narrates the Rankin/Bass special as Sam the Snowman."},
    {"n":6,"song":"The Polar Express","artist":"Tom Hanks","film":"The Polar Express","year":2004,"fact":""},
    {"n":7,"song":"You're a Mean One, Mr. Grinch","artist":"Thurl Ravenscroft","film":"How the Grinch Stole Christmas!","year":1966,"fact":""},
    {"n":8,"song":"This Is Halloween","artist":"The Citizens of Halloween","film":"The Nightmare Before Christmas","year":1993,"fact":""},
    {"n":9,"song":"Christmas Time Is Here","artist":"Vince Guaraldi Trio","film":"A Charlie Brown Christmas","year":1965,"fact":""},
    {"n":10,"song":"Have Yourself a Merry Little Christmas","artist":"Judy Garland","film":"Meet Me in St. Louis","year":1944,"fact":"Introduced by Judy Garland in the 1944 film."},
    {"n":11,"song":"Christmas in Hollis","artist":"Run-D.M.C.","film":"Die Hard","year":1988,"fact":""},
    {"n":12,"song":"It Feels Like Christmas","artist":"The Ghost of Christmas Present","film":"The Muppet Christmas Carol","year":1992,"fact":""},
    {"n":13,"song":"Frosty the Snowman","artist":"Jimmy Durante","film":"Frosty the Snowman","year":1969,"fact":"Jimmy Durante narrates the 1969 TV special."},
    {"n":14,"song":"All I Want for Christmas Is You","artist":"Mariah Carey","film":"Love Actually","year":2003,"fact":"Heard as the Prime Minister (Hugh Grant) dances through Downing Street."},
    {"n":15,"song":"Sisters","artist":"Rosemary Clooney","film":"White Christmas","year":1954,"fact":""},
    {"n":16,"song":"Christmas Wrapping","artist":"The Waitresses","film":"Elf","year":2003,"fact":""},
    {"n":17,"song":"Put a Little Love in Your Heart","artist":"Al Green & Annie Lennox","film":"Scrooged","year":1988,"fact":""},
    {"n":18,"song":"Where Are You Christmas?","artist":"Faith Hill","film":"How the Grinch Stole Christmas","year":2000,"fact":""},
    {"n":19,"song":"A Holly Jolly Christmas","artist":"Burl Ives","film":"Rudolph the Red-Nosed Reindeer","year":1964,"fact":""},
    {"n":20,"song":"Hot Chocolate","artist":"Tom Hanks","film":"The Polar Express","year":2004,"fact":""},
    {"n":21,"song":"Christmas (Baby Please Come Home)","artist":"Darlene Love","film":"Gremlins","year":1984,"fact":"Darlene Love's 1963 Phil Spector classic is on the soundtrack of Joe Dante's festive creature comedy."},
    {"n":22,"song":"Linus and Lucy","artist":"Vince Guaraldi Trio","film":"A Charlie Brown Christmas","year":1965,"fact":""},
    {"n":23,"song":"All Alone on Christmas","artist":"Darlene Love","film":"Home Alone 2: Lost in New York","year":1992,"fact":"Written by Steven Van Zandt for Home Alone 2, with members of Bruce Springsteen's E Street Band playing on it."},
    {"n":24,"song":"Mele Kalikimaka (Merry Christmas)","artist":"Bing Crosby & The Andrews Sisters","film":"National Lampoon's Christmas Vacation","year":1989,"fact":"It plays while Clark Griswold daydreams about the swimming pool he'll build with his Christmas bonus."},
    {"n":25,"song":"One More Sleep 'til Christmas","artist":"Kermit the Frog","film":"The Muppet Christmas Carol","year":1992,"fact":""},
    {"n":26,"song":"Happy Holiday","artist":"Bing Crosby","film":"Holiday Inn","year":1942,"fact":"\"White Christmas\" was first introduced in Holiday Inn (1942)."},
    {"n":27,"song":"Last Christmas","artist":"Wham!","film":"Last Christmas","year":2019,"fact":""},
    {"n":28,"song":"Let It Snow! Let It Snow! Let It Snow!","artist":"Vaughn Monroe","film":"Die Hard","year":1988,"fact":"The Vaughn Monroe recording plays over the end credits."},
    {"n":29,"song":"Invisible","artist":"Zara Larsson","film":"Klaus","year":2019,"fact":""},
    {"n":30,"song":"Sparkle & Shine","artist":"Nativity! Cast","film":"Nativity!","year":2009,"fact":""}
  ];

  // Accepted answers per film (normalised by norm(); "the"/"a" are dropped, so "The Grinch" = "grinch").
  const FILM_ALIASES = {
    'Love Actually': ['love actually'],
    'The Snowman': ['the snowman', 'snowman', 'snow man'],
    'Home Alone': ['home alone'],
    'Elf': ['elf'],
    'Rudolph the Red-Nosed Reindeer': ['rudolph the red nosed reindeer', 'rudolph the red nose reindeer', 'rudolph', 'rudolf', 'rudolf the red nosed reindeer'],
    'The Polar Express': ['the polar express', 'polar express'],
    'How the Grinch Stole Christmas!': ['how the grinch stole christmas', 'grinch', 'the grinch'],
    'How the Grinch Stole Christmas': ['how the grinch stole christmas', 'grinch', 'the grinch'],
    'The Nightmare Before Christmas': ['the nightmare before christmas', 'nightmare before christmas', 'a nightmare before christmas'],
    'A Charlie Brown Christmas': ['a charlie brown christmas', 'charlie brown christmas', 'charlie brown'],
    'Meet Me in St. Louis': ['meet me in st louis', 'meet me in saint louis'],
    'Die Hard': ['die hard'],
    'The Muppet Christmas Carol': ['the muppet christmas carol', 'muppet christmas carol', 'muppets christmas carol', 'the muppets christmas carol'],
    'Frosty the Snowman': ['frosty the snowman', 'frosty'],
    'White Christmas': ['white christmas'],
    'Scrooged': ['scrooged'],
    'Holiday Inn': ['holiday inn'],
    'Last Christmas': ['last christmas'],
    'Klaus': ['klaus'],
    'Nativity!': ['nativity'],
    'Gremlins': ['gremlins', 'gremlin'],
    'Home Alone 2: Lost in New York': ['home alone 2', 'home alone two', 'home alone 2 lost in new york', 'home alone lost in new york', 'home alone ii'],
    "National Lampoon's Christmas Vacation": ['national lampoons christmas vacation', 'christmas vacation', 'national lampoon christmas vacation', 'lampoons christmas vacation', 'griswold christmas', 'griswolds christmas vacation']
  };

  function norm(s) {
    let t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    t = t.replace(/&/g, ' and ').replace(/['\u2019\u2018\u0060]/g, '').replace(/\(([^)]*)\)/g, ' $1 ');
    t = t.replace(/[^a-z0-9]+/g, ' ');
    t = t.replace(/\b(19|20)\d\d\b/g, ' ');
    t = t.replace(/\bxmas\b/g, 'christmas').replace(/\bsaint\b/g, 'st');
    return t.split(' ').filter(function (w) { return w && w !== 'the' && w !== 'a'; }).join(' ');
  }

  // All films with their normalised aliases (computed once).
  const ALIASES = {};
  Object.keys(FILM_ALIASES).forEach(function (f) {
    ALIASES[f] = Array.from(new Set(FILM_ALIASES[f].concat([f]).map(norm).filter(Boolean)));
  });
  function aliasesFor(film) { return ALIASES[film] || [norm(film)]; }

  function lev(a, b) {
    if (a === b) return 0; if (!a.length) return b.length; if (!b.length) return a.length;
    let prev = []; for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function tol(alias) { return alias.length >= 12 ? 2 : alias.length >= 6 ? 1 : 0; }
  const PREFIX = /^(is it|its|it is|i think its|i think it is|i think|i reckon its|i reckon|maybe|answer|film|movie|guess|could it be|must be|surely)\s+/;
  const SUFFIX = /\s+(maybe|lol|innit|surely|film|movie)$/;

  // Does a chat message name this track's film?
  function matches(track, text) {
    if (!track) return false;
    const raw = String(text == null ? '' : text);
    if (!raw.trim() || raw.length > 120) return false;
    const msg = norm(raw);
    if (!msg) return false;
    const mine = aliasesFor(track.film);
    let stripped = msg;
    for (let k = 0; k < 3; k++) stripped = stripped.replace(PREFIX, '').replace(SUFFIX, '');
    // 1) exact, or a small typo, on the whole message
    for (const al of mine) {
      if (msg === al || stripped === al) return true;
      const tl = tol(al);
      if (tl && (lev(stripped, al) <= tl)) {
        // make sure the typo isn't really another film ("frosty snowman" vs "snowman")
        if (!betterOther(track.film, stripped, lev(stripped, al))) return true;
      }
    }
    // 2) the film said inside a short sentence: the longest film name found must be this track's film
    const words = msg.split(' ').length;
    const padded = ' ' + msg + ' ';
    let best = null;
    Object.keys(ALIASES).forEach(function (f) {
      ALIASES[f].forEach(function (al) {
        if (padded.indexOf(' ' + al + ' ') >= 0 && words <= al.split(' ').length + 5) {
          if (!best || al.length > best.al.length) best = { f: f, al: al };
        }
      });
    });
    if (best && aliasesFor(best.f).some(function (x) { return mine.indexOf(x) >= 0; }) && sameFilm(best.f, track.film)) return true;
    return false;
  }
  function sameFilm(a, b) { return a === b || (/grinch/i.test(a) && /grinch/i.test(b)); }
  function betterOther(film, s, d) {
    return Object.keys(ALIASES).some(function (f) {
      if (sameFilm(f, film)) return false;
      return ALIASES[f].some(function (al) { return lev(s, al) < d; });
    });
  }

  function emptyState() {
    return { v: 1, phase: 'idle', n: 0, total: TRACKS.length, rounds: {}, scores: {}, seq: 0, openedAt: 0, revealedAt: 0, updatedAt: 0 };
  }
  function track(n) { return TRACKS[n - 1] || null; }

  function leaderboard(st, max) {
    const arr = Object.keys(st.scores || {}).map(function (u) { const s = st.scores[u]; return { user: u, name: s.name, pts: s.pts, hits: s.hits, at: s.at || 0 }; });
    arr.sort(function (a, b) { return b.pts - a.pts || b.hits - a.hits || a.at - b.at; });
    return max ? arr.slice(0, max) : arr;
  }

  function clone(st) { return JSON.parse(JSON.stringify(st)); }
  function bump(st, now) { st.seq = (st.seq || 0) + 1; st.updatedAt = now; return st; }

  function openQ(st, n, now) {
    st.n = n; st.phase = 'open'; st.openedAt = now; st.revealedAt = 0;
    if (!st.rounds[n]) st.rounds[n] = [];
    return st;
  }

  // Host actions + chat. Returns { ok, state, ... }; never mutates the input.
  function apply(prev, action, now) {
    now = now || Date.now();
    const st = clone(prev || emptyState());
    st.total = TRACKS.length;
    const a = action || {};
    switch (a.type) {
      case 'start': return { ok: true, state: bump(openQ(st, 1, now), now) };
      case 'next': {
        const n = st.n >= 1 ? st.n + 1 : 1;
        if (n > TRACKS.length) return { ok: false, reason: 'That was the last song – show the leaderboard or end the quiz', state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'prev': {
        if (st.n <= 1) return { ok: false, reason: 'Already on song 1', state: prev };
        return { ok: true, state: bump(openQ(st, st.n - 1, now), now) };
      }
      case 'jump': {
        const n = parseInt(a.n, 10);
        if (!(n >= 1 && n <= TRACKS.length)) return { ok: false, reason: 'Pick a song from 1 to ' + TRACKS.length, state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'reveal': {
        if (!(st.n >= 1)) return { ok: false, reason: 'No question on screen yet', state: prev };
        st.phase = 'revealed'; st.revealedAt = now;
        return { ok: true, state: bump(st, now) };
      }
      case 'leaderboard': st.phase = 'leaderboard'; return { ok: true, state: bump(st, now) };
      case 'end': st.phase = 'ended'; return { ok: true, state: bump(st, now) };
      case 'idle': st.phase = 'idle'; return { ok: true, state: bump(st, now) };
      case 'reset-scores': {   // ONLY this quiz's scores and answer lists
        const fresh = emptyState(); fresh.seq = st.seq; return { ok: true, state: bump(fresh, now) };
      }
      case 'chat': {
        if (st.phase !== 'open') return { ok: true, accepted: false, reason: 'closed', state: prev };
        const name = String(a.name || a.user || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
        const user = String(a.user || a.name || '').toLowerCase().trim().slice(0, 60);
        if (!user || EXCLUDE.test(user)) return { ok: true, accepted: false, reason: 'excluded', state: prev };
        const list = st.rounds[st.n] || (st.rounds[st.n] = []);
        if (list.some(function (r) { return r.u === user; })) return { ok: true, accepted: false, reason: 'already', state: prev };
        if (!matches(track(st.n), a.text)) return { ok: true, accepted: false, reason: 'wrong', state: prev };
        const pts = list.length < POINTS.length ? POINTS[list.length] : LATE;
        list.push({ u: user, name: name || user, pts: pts, t: now });
        const sc = st.scores[user] || (st.scores[user] = { name: name || user, pts: 0, hits: 0, at: 0 });
        sc.name = name || sc.name; sc.pts += pts; sc.hits += 1; sc.at = now;
        return { ok: true, accepted: true, correct: true, pts: pts, rank: list.length, state: bump(st, now) };
      }
      default: return { ok: false, reason: 'unknown action', state: prev };
    }
  }

  // What screens may see. While a question is open the film is hidden unless full=true (host with the key).
  function pub(st, full) {
    st = st || emptyState();
    const t = track(st.n);
    const show = st.phase === 'revealed' || full;
    const o = {
      phase: st.phase, n: st.n, total: TRACKS.length, seq: st.seq, updatedAt: st.updatedAt, openedAt: st.openedAt,
      song: t ? t.song : '', artist: t ? t.artist : '',
      correct: ((st.rounds || {})[st.n] || []).map(function (r) { return { name: r.name, pts: r.pts }; }),
      leaderboard: leaderboard(st, 10).map(function (r) { return { name: r.name, pts: r.pts, hits: r.hits }; }),
      players: Object.keys(st.scores || {}).length
    };
    if (t && show) { o.film = t.film; o.year = t.year; o.fact = t.fact; }
    if (full && t) o.answer = { film: t.film, year: t.year, fact: t.fact, accepts: aliasesFor(t.film) };
    return o;
  }

  return { STORE: STORE, CHANNEL: CHANNEL, POINTS: POINTS, LATE: LATE, TRACKS: TRACKS, norm: norm, matches: matches, aliasesFor: aliasesFor,
    emptyState: emptyState, apply: apply, pub: pub, leaderboard: leaderboard, track: track };
});
