// Oasis Radio · Kids TV Theme Tunes Quiz (FAW 23 Dec 2026) – shared game logic. Same engine as the Christmas Movie Music Quiz; the answer ("film" field) is the TV SHOW. (browser + Node).
// The same file runs on the overlay, the control page and Bob's server (copied there as xmas-quiz-lib.js),
// so all three agree on questions, accepted answers and scoring.
// Question n = track n of the Kids TV theme tunes playlist (same order).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisXmasQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisKidsTvQuizState_v1';
  const CHANNEL = 'oasis-kids-tv-quiz';
  const POINTS = [3, 2, 1];   // 1st, 2nd, 3rd correct; everyone after gets LATE
  const LATE = 1;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;

  const TRACKS = [
      {
          "n": 1,
          "videoId": "zUw0l8Tirnk",
          "song": "Opening (Bagpuss)",
          "artist": "Sandra Kerr & John Faulkner",
          "film": "Bagpuss",
          "year": 1974,
          "fact": ""
      },
      {
          "n": 2,
          "videoId": "5w7aGviFmMk",
          "song": "Postman Pat Opening Titles",
          "artist": "Postman Pat",
          "film": "Postman Pat",
          "year": 1981,
          "fact": ""
      },
      {
          "n": 3,
          "videoId": "siRn4EufZbE",
          "song": "Danger Mouse Full TV Theme Song",
          "artist": "TV Themes",
          "film": "Danger Mouse",
          "year": 1981,
          "fact": ""
      },
      {
          "n": 4,
          "videoId": "PygyTGup9kw",
          "song": "Fireman Sam Theme Song",
          "artist": "Fireman Sam",
          "film": "Fireman Sam",
          "year": 1987,
          "fact": ""
      },
      {
          "n": 5,
          "videoId": "_ol6hJJBscs",
          "song": "Thomas Theme",
          "artist": "Thomas & Friends",
          "film": "Thomas the Tank Engine",
          "year": 1984,
          "fact": ""
      },
      {
          "n": 6,
          "videoId": "XWQMMPFtoG4",
          "song": "The Wombling Song",
          "artist": "The Wombles",
          "film": "The Wombles",
          "year": 1973,
          "fact": ""
      },
      {
          "n": 7,
          "videoId": "776rvGHfzuM",
          "song": "Scooby Doo (original 1969 intro)",
          "artist": "Hanna-Barbera",
          "film": "Scooby-Doo",
          "year": 1969,
          "fact": ""
      },
      {
          "n": 8,
          "videoId": "2s13X66BFd8",
          "song": "The Flintstones Theme Song",
          "artist": "Hoyt Curtin",
          "film": "The Flintstones",
          "year": 1960,
          "fact": ""
      },
      {
          "n": 9,
          "videoId": "6fvhLrBrPQI",
          "song": "Top Cat: Opening Theme",
          "artist": "Hoyt Curtin",
          "film": "Top Cat",
          "year": 1961,
          "fact": ""
      },
      {
          "n": 10,
          "videoId": "-uU6KzAbSTg",
          "song": "Wacky Races (intro) 1968",
          "artist": "Hoyt Curtin",
          "film": "Wacky Races",
          "year": 1968,
          "fact": ""
      },
      {
          "n": 11,
          "videoId": "SWzbYqWajOY",
          "song": "Hong Kong Phooey (intro) 1974",
          "artist": "Hoyt Curtin",
          "film": "Hong Kong Phooey",
          "year": 1974,
          "fact": ""
      },
      {
          "n": 12,
          "videoId": "7YVc5Rgyv6s",
          "song": "The Tra La La Song (One Banana, Two Banana)",
          "artist": "The Banana Splits",
          "film": "The Banana Splits",
          "year": 1968,
          "fact": ""
      },
      {
          "n": 13,
          "videoId": "ttOBsLFy4f0",
          "song": "Teenage Mutant Ninja Turtles Theme",
          "artist": "The Ninja Turtles",
          "film": "Teenage Mutant Ninja Turtles",
          "year": 1987,
          "fact": ""
      },
      {
          "n": 14,
          "videoId": "PBikw3CBRFw",
          "song": "ThunderCats Intro (TV)",
          "artist": "Bernard Hoffer",
          "film": "ThunderCats",
          "year": 1985,
          "fact": ""
      },
      {
          "n": 15,
          "videoId": "7yeA7a0uS3A",
          "song": "He-Man: Opening Theme",
          "artist": "Haim Saban & Shuki Levy",
          "film": "He-Man and the Masters of the Universe",
          "year": 1983,
          "fact": ""
      },
      {
          "n": 16,
          "videoId": "T3ABB-xymBc",
          "song": "Inspector Gadget Theme",
          "artist": "Shuki Levy",
          "film": "Inspector Gadget",
          "year": 1983,
          "fact": ""
      },
      {
          "n": 17,
          "videoId": "PBrlZ5J02eY",
          "song": "Count Duckula (Main Theme)",
          "artist": "Mike Harding",
          "film": "Count Duckula",
          "year": 1988,
          "fact": ""
      },
      {
          "n": 18,
          "videoId": "-9dbAQJIu1o",
          "song": "The Trap Door Opening Theme",
          "artist": "Mike Harding",
          "film": "The Trap Door",
          "year": 1984,
          "fact": ""
      },
      {
          "n": 19,
          "videoId": "NuXMzttAQlE",
          "song": "Magic Roundabout",
          "artist": "Alain Legrand",
          "film": "The Magic Roundabout",
          "year": 1965,
          "fact": ""
      },
      {
          "n": 20,
          "videoId": "gu0o6u1VmGE",
          "song": "Button Moon",
          "artist": "SenorTingle",
          "film": "Button Moon",
          "year": 1980,
          "fact": ""
      },
      {
          "n": 21,
          "videoId": "CMx_i0AZzhk",
          "song": "Rainbow (Original Opening Theme)",
          "artist": "Rainbow",
          "film": "Rainbow",
          "year": 1972,
          "fact": ""
      },
      {
          "n": 22,
          "videoId": "BFtNbTZjDbs",
          "song": "Mr Benn Theme Tune",
          "artist": "Duncan Lamont",
          "film": "Mr Benn",
          "year": 1971,
          "fact": ""
      },
      {
          "n": 23,
          "videoId": "qJEr1nbElUs",
          "song": "Grange Hill",
          "artist": "Alan Hawkshaw",
          "film": "Grange Hill",
          "year": 1978,
          "fact": ""
      },
      {
          "n": 24,
          "videoId": "XTHwLzJGOw8",
          "song": "Blue Peter - Original Theme Tune",
          "artist": "Blue Peter",
          "film": "Blue Peter",
          "year": 1958,
          "fact": ""
      },
      {
          "n": 25,
          "videoId": "SM_K7qLvshI",
          "song": "Fraggle Rock Theme",
          "artist": "Fraggle Rock",
          "film": "Fraggle Rock",
          "year": 1983,
          "fact": ""
      },
      {
          "n": 26,
          "videoId": "27vGo-TVp3Q",
          "song": "The Muppet Show Theme",
          "artist": "The Muppets",
          "film": "The Muppet Show",
          "year": 1976,
          "fact": ""
      },
      {
          "n": 27,
          "videoId": "OikZk3BU82w",
          "song": "DuckTales Theme",
          "artist": "The Disney Afternoon Studio Chorus",
          "film": "DuckTales",
          "year": 1987,
          "fact": ""
      },
      {
          "n": 28,
          "videoId": "UXi4HVLWUzQ",
          "song": "Captain Pugwash Theme Tune",
          "artist": "Trumpet Hornpipe",
          "film": "Captain Pugwash",
          "year": 1957,
          "fact": ""
      },
      {
          "n": 29,
          "videoId": "ouLJ-dP1Wps",
          "song": "SuperTed intro theme",
          "artist": "Geraint Jarman & Micky Gee",
          "film": "SuperTed",
          "year": 1982,
          "fact": ""
      },
      {
          "n": 30,
          "videoId": "gOUqRr1Ak2w",
          "song": "Rentaghost Full Theme",
          "artist": "Ronnie Hazlehurst",
          "film": "Rentaghost",
          "year": 1976,
          "fact": ""
      }
  ];

  // Accepted answers per TV show (normalised by norm(); "the" is dropped, so "The Bill" = "bill").
  // Accepted answers per TV show (normalised by norm(); "the" is dropped, so "The Bill" = "bill").
  const FILM_ALIASES = {
      "Bagpuss": [
          "bagpuss",
          "bag pus",
          "bagpuss cat",
          "bagpuss and emily",
          "bagpuss cat"
      ],
      "Postman Pat": [
          "postman pat",
          "postmanpat",
          "post man pat",
          "postman pat and his black and white cat",
          "postman pat and jess"
      ],
      "Danger Mouse": [
          "danger mouse",
          "dangermouse",
          "danger mouse and penfold"
      ],
      "Fireman Sam": [
          "fireman sam",
          "firemansam",
          "fire man sam",
          "firemen sam"
      ],
      "Thomas the Tank Engine": [
          "thomas the tank engine",
          "thomas",
          "thomas tank engine",
          "thomas and friends",
          "thomas the tank",
          "thomas & friends",
          "thomasthetankengine",
          "tank engine thomas"
      ],
      "The Wombles": [
          "wombles",
          "womble",
          "wombling song",
          "wombles of wimbledon",
          "the wombles of wimbledon common"
      ],
      "Scooby-Doo": [
          "scooby doo",
          "scooby",
          "scoobydoo",
          "scooby-doo",
          "scooby doo where are you",
          "scooby do"
      ],
      "The Flintstones": [
          "flintstones",
          "flintstone",
          "flinstones",
          "flinstone",
          "flint stones"
      ],
      "Top Cat": [
          "top cat",
          "topcat",
          "top cats"
      ],
      "Wacky Races": [
          "wacky races",
          "wackyraces",
          "wacky race",
          "dastardly and mutley",
          "dick dastardly"
      ],
      "Hong Kong Phooey": [
          "hong kong phooey",
          "hong kong fooey",
          "hong kong phooie",
          "hongkong phooey",
          "hong kong phooey number one super guy",
          "phooey"
      ],
      "The Banana Splits": [
          "banana splits",
          "banana split",
          "bananasplits",
          "tra la la song",
          "one banana two banana"
      ],
      "Teenage Mutant Ninja Turtles": [
          "teenage mutant ninja turtles",
          "tmnt",
          "turtles",
          "ninja turtles",
          "teenage mutant hero turtles",
          "teenage mutant ninja turtle",
          "mutant ninja turtles",
          "hero turtles",
          "ninja turtle"
      ],
      "ThunderCats": [
          "thundercats",
          "thunder cats",
          "thundercat",
          "thunder cat",
          "lion o",
          "liono"
      ],
      "He-Man and the Masters of the Universe": [
          "he man",
          "heman",
          "he-man",
          "masters of the universe",
          "he man and the masters of the universe",
          "he man masters of the universe",
          "he man and masters of the universe",
          "he-man and the masters of the universe"
      ],
      "Inspector Gadget": [
          "inspector gadget",
          "gadget",
          "inspector gadgets",
          "inspecter gadget",
          "inspector gadjet"
      ],
      "Count Duckula": [
          "count duckula",
          "duckula",
          "count duckular",
          "duckyla",
          "count duckyla"
      ],
      "The Trap Door": [
          "trap door",
          "trapdoor",
          "trap doors"
      ],
      "The Magic Roundabout": [
          "magic roundabout",
          "magicroundabout",
          "dougal",
          "the magic roundabout"
      ],
      "Button Moon": [
          "button moon",
          "buttonmoon",
          "mr spoon"
      ],
      "Rainbow": [
          "rainbow",
          "zippy",
          "zippy and bungle",
          "bungle",
          "rainbow zippy"
      ],
      "Mr Benn": [
          "mr benn",
          "mr ben",
          "mister benn",
          "mister ben",
          "mrbenn"
      ],
      "Grange Hill": [
          "grange hill",
          "grangehill"
      ],
      "Blue Peter": [
          "blue peter",
          "bluepeter"
      ],
      "Fraggle Rock": [
          "fraggle rock",
          "fraggles",
          "fraggle",
          "fragglerock"
      ],
      "The Muppet Show": [
          "muppet show",
          "muppets",
          "muppet",
          "the muppets"
      ],
      "DuckTales": [
          "ducktales",
          "duck tales",
          "ducktale",
          "duck tale"
      ],
      "Captain Pugwash": [
          "captain pugwash",
          "pugwash",
          "capt pugwash"
      ],
      "SuperTed": [
          "superted",
          "super ted",
          "superted and spotty",
          "super tedd"
      ],
      "Rentaghost": [
          "rentaghost",
          "rent a ghost",
          "renta ghost",
          "rent-a-ghost"
      ]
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
  const PREFIX = /^(is it|its|it is|i think its|i think it is|i think|i reckon its|i reckon|maybe|answer|film|movie|guess|could it be|must be|surely|show|tv show|programme|program|theme|theme tune|series|tv)\s+/;
  const SUFFIX = /\s+(maybe|lol|innit|surely|film|movie|show|tv show|programme|program|theme|theme tune|series|tv)$/;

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
