// Oasis Radio · Movie Theme Tunes Quiz (Saturday Live and Dangerous, Boxing Day 26 Dec 2026) – shared game logic. Same engine as the Kids TV / Christmas Movie quizzes; the answer ("film" field) is the MOVIE. (browser + Node).
// The same file runs on the overlay, the control page and Bob's server (copied there as xmas-quiz-lib.js),
// so all three agree on questions, accepted answers and scoring.
// Question n = track n of the Movie theme tunes running order (same order).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisXmasQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisMovieQuizState_v1';
  const CHANNEL = 'oasis-movie-quiz';
  const POINTS = [3, 2, 1];   // 1st, 2nd, 3rd correct; everyone after gets LATE
  const LATE = 1;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;

  const TRACKS = [
    {
      "n": 1,
      "videoId": "E65k9uQe7fo",
      "song": "The Magnificent Seven (Main Theme)",
      "artist": "Elmer Bernstein",
      "film": "The Magnificent Seven",
      "year": 1960,
      "fact": ""
    },
    {
      "n": 2,
      "videoId": "4zVF_6HW5d0",
      "song": "Moon River",
      "artist": "Audrey Hepburn",
      "film": "Breakfast at Tiffany's",
      "year": 1961,
      "fact": ""
    },
    {
      "n": 3,
      "videoId": "byBIkIuukGQ",
      "song": "The James Bond Theme",
      "artist": "Monty Norman",
      "film": "Dr. No",
      "year": 1962,
      "fact": ""
    },
    {
      "n": 4,
      "videoId": "8oijoSHopG8",
      "song": "The Pink Panther Theme",
      "artist": "Henry Mancini",
      "film": "The Pink Panther",
      "year": 1963,
      "fact": ""
    },
    {
      "n": 5,
      "videoId": "XOl73VQOS9M",
      "song": "The Good, the Bad and the Ugly (Main Theme)",
      "artist": "Ennio Morricone",
      "film": "The Good, the Bad and the Ugly",
      "year": 1966,
      "fact": ""
    },
    {
      "n": 6,
      "videoId": "_C2vqI9FVwg",
      "song": "Mrs. Robinson",
      "artist": "Simon & Garfunkel",
      "film": "The Graduate",
      "year": 1967,
      "fact": ""
    },
    {
      "n": 7,
      "videoId": "Flb01Ni3p3M",
      "song": "Love Theme from The Godfather",
      "artist": "Nino Rota",
      "film": "The Godfather",
      "year": 1972,
      "fact": ""
    },
    {
      "n": 8,
      "videoId": "vsFGcPujqKE",
      "song": "The Entertainer",
      "artist": "Marvin Hamlisch",
      "film": "The Sting",
      "year": 1973,
      "fact": ""
    },
    {
      "n": 9,
      "videoId": "oYCPkMKp7f0",
      "song": "Jaws: Title Theme",
      "artist": "John Williams",
      "film": "Jaws",
      "year": 1975,
      "fact": ""
    },
    {
      "n": 10,
      "videoId": "AxWejrVYcCg",
      "song": "Gonna Fly Now (Theme from Rocky)",
      "artist": "Bill Conti",
      "film": "Rocky",
      "year": 1976,
      "fact": ""
    },
    {
      "n": 11,
      "videoId": "e9lapdvLSGw",
      "song": "Main Title (Star Wars)",
      "artist": "John Williams",
      "film": "Star Wars",
      "year": 1977,
      "fact": ""
    },
    {
      "n": 12,
      "videoId": "W_dDNNEdIJg",
      "song": "Stayin' Alive",
      "artist": "Bee Gees",
      "film": "Saturday Night Fever",
      "year": 1977,
      "fact": ""
    },
    {
      "n": 13,
      "videoId": "QmHhIDUrdVA",
      "song": "Prelude and Main Title March",
      "artist": "John Williams",
      "film": "Superman",
      "year": 1978,
      "fact": ""
    },
    {
      "n": 14,
      "videoId": "r78QV5Cwiq0",
      "song": "Chariots of Fire",
      "artist": "Vangelis",
      "film": "Chariots of Fire",
      "year": 1981,
      "fact": ""
    },
    {
      "n": 15,
      "videoId": "e-uGPuWmOt8",
      "song": "Raiders March",
      "artist": "John Williams",
      "film": "Raiders of the Lost Ark",
      "year": 1981,
      "fact": ""
    },
    {
      "n": 16,
      "videoId": "wSe5c8iT3Ik",
      "song": "Flying Theme",
      "artist": "John Williams",
      "film": "E.T. the Extra-Terrestrial",
      "year": 1982,
      "fact": ""
    },
    {
      "n": 17,
      "videoId": "L2cstHtZ4gQ",
      "song": "Axel F",
      "artist": "Harold Faltermeyer",
      "film": "Beverly Hills Cop",
      "year": 1984,
      "fact": ""
    },
    {
      "n": 18,
      "videoId": "Uvck7ItXwdc",
      "song": "Ghostbusters",
      "artist": "Ray Parker Jr.",
      "film": "Ghostbusters",
      "year": 1984,
      "fact": ""
    },
    {
      "n": 19,
      "videoId": "cgBvhmxun5M",
      "song": "Back to the Future (Main Theme)",
      "artist": "Alan Silvestri",
      "film": "Back to the Future",
      "year": 1985,
      "fact": ""
    },
    {
      "n": 20,
      "videoId": "iNJLFWlfep4",
      "song": "Top Gun Anthem",
      "artist": "Harold Faltermeyer & Steve Stevens",
      "film": "Top Gun",
      "year": 1986,
      "fact": ""
    },
    {
      "n": 21,
      "videoId": "6eyCDj1s4NI",
      "song": "(I've Had) The Time of My Life",
      "artist": "Bill Medley & Jennifer Warnes",
      "film": "Dirty Dancing",
      "year": 1987,
      "fact": ""
    },
    {
      "n": 22,
      "videoId": "YoaU3kRFvLg",
      "song": "The Batman Theme",
      "artist": "Danny Elfman",
      "film": "Batman",
      "year": 1989,
      "fact": ""
    },
    {
      "n": 23,
      "videoId": "lDlU08RU7Tk",
      "song": "Theme from Jurassic Park",
      "artist": "John Williams",
      "film": "Jurassic Park",
      "year": 1993,
      "fact": ""
    },
    {
      "n": 24,
      "videoId": "XuQoLC3iDj4",
      "song": "Circle of Life",
      "artist": "Carmen Twillie & Lebo M.",
      "film": "The Lion King",
      "year": 1994,
      "fact": ""
    },
    {
      "n": 25,
      "videoId": "jtkcM7lerFM",
      "song": "Misirlou",
      "artist": "Dick Dale & His Del-Tones",
      "film": "Pulp Fiction",
      "year": 1994,
      "fact": ""
    },
    {
      "n": 26,
      "videoId": "fzMXRGroHGk",
      "song": "Men in Black",
      "artist": "Will Smith",
      "film": "Men in Black",
      "year": 1997,
      "fact": ""
    },
    {
      "n": 27,
      "videoId": "Siz-xBfIqpg",
      "song": "My Heart Will Go On",
      "artist": "Celine Dion",
      "film": "Titanic",
      "year": 1997,
      "fact": ""
    },
    {
      "n": 28,
      "videoId": "ghxzLw2wRis",
      "song": "Now We Are Free",
      "artist": "Lisa Gerrard & Hans Zimmer",
      "film": "Gladiator",
      "year": 2000,
      "fact": ""
    },
    {
      "n": 29,
      "videoId": "wtHra9tFISY",
      "song": "Hedwig's Theme",
      "artist": "John Williams",
      "film": "Harry Potter and the Philosopher's Stone",
      "year": 2001,
      "fact": ""
    },
    {
      "n": 30,
      "videoId": "BuYf0taXoNw",
      "song": "He's a Pirate",
      "artist": "Klaus Badelt",
      "film": "Pirates of the Caribbean",
      "year": 2003,
      "fact": ""
    }
  ]

  // Accepted answers per TV show (normalised by norm(); "the" is dropped, so "The Bill" = "bill").
  // Accepted answers per TV show (normalised by norm(); "the" is dropped, so "The Bill" = "bill").
  const FILM_ALIASES = {
    "The Magnificent Seven": [
      "magnificent seven",
      "magnificent 7",
      "mag 7",
      "the magnificent seven 1960"
    ],
    "Breakfast at Tiffany's": [
      "breakfast at tiffanys",
      "breakfast at tiffany",
      "breakfast at tiffany's",
      "moon river",
      "tiffanys",
      "breakfast tiffanys"
    ],
    "Dr. No": [
      "dr no",
      "doctor no",
      "james bond",
      "bond",
      "007",
      "james bond dr no",
      "dr no james bond",
      "james bond theme"
    ],
    "The Pink Panther": [
      "pink panther",
      "the pink panther theme"
    ],
    "The Good, the Bad and the Ugly": [
      "good bad and ugly",
      "good the bad and the ugly",
      "good bad ugly",
      "the good bad and ugly",
      "good bad and the ugly",
      "il buono il brutto il cattivo"
    ],
    "The Graduate": [
      "graduate",
      "mrs robinson",
      "mrs robison"
    ],
    "The Godfather": [
      "godfather",
      "god father",
      "godfather 1",
      "godfather part 1",
      "godfather part one"
    ],
    "The Sting": [
      "sting",
      "the entertainer",
      "sting movie"
    ],
    "Jaws": [
      "jaws",
      "jaws 1",
      "jaws movie"
    ],
    "Rocky": [
      "rocky",
      "rocky 1",
      "rocky balboa",
      "gonna fly now",
      "rocky movie"
    ],
    "Star Wars": [
      "star wars",
      "starwars",
      "star wars a new hope",
      "a new hope",
      "star wars episode 4",
      "star wars iv"
    ],
    "Saturday Night Fever": [
      "saturday night fever",
      "stayin alive",
      "staying alive",
      "saturday night fever movie"
    ],
    "Superman": [
      "superman",
      "super man",
      "superman the movie",
      "superman 1",
      "superman 1978"
    ],
    "Chariots of Fire": [
      "chariots of fire",
      "chariot of fire",
      "chariots of fire movie"
    ],
    "Raiders of the Lost Ark": [
      "raiders of the lost ark",
      "raiders",
      "indiana jones",
      "indiana jones raiders of the lost ark",
      "indiana jones and the raiders of the lost ark",
      "indy",
      "raiders of lost ark"
    ],
    "E.T. the Extra-Terrestrial": [
      "et",
      "e t",
      "et the extra terrestrial",
      "et extra terrestrial",
      "extra terrestrial",
      "et phone home",
      "e.t"
    ],
    "Beverly Hills Cop": [
      "beverly hills cop",
      "beverly hills cop 1",
      "axel f",
      "beverly hills cops"
    ],
    "Ghostbusters": [
      "ghostbusters",
      "ghost busters",
      "ghostbuster",
      "ghost buster"
    ],
    "Back to the Future": [
      "back to the future",
      "back to future",
      "back 2 the future",
      "bttf"
    ],
    "Top Gun": [
      "top gun",
      "topgun",
      "top gun anthem"
    ],
    "Dirty Dancing": [
      "dirty dancing",
      "time of my life",
      "dirty dance"
    ],
    "Batman": [
      "batman",
      "bat man",
      "batman 1989",
      "batman movie"
    ],
    "Jurassic Park": [
      "jurassic park",
      "jurassic",
      "jurassic park 1"
    ],
    "The Lion King": [
      "lion king",
      "circle of life",
      "lion king 1"
    ],
    "Pulp Fiction": [
      "pulp fiction",
      "misirlou",
      "pulp"
    ],
    "Men in Black": [
      "men in black",
      "men in black 1",
      "mib",
      "meninblack"
    ],
    "Titanic": [
      "titanic",
      "my heart will go on",
      "titanic movie"
    ],
    "Gladiator": [
      "gladiator",
      "gladiators",
      "now we are free"
    ],
    "Harry Potter and the Philosopher's Stone": [
      "harry potter",
      "harry potter and the philosophers stone",
      "harry potter and the sorcerers stone",
      "harry potter philosophers stone",
      "harry potter sorcerers stone",
      "philosophers stone",
      "sorcerers stone",
      "hedwigs theme",
      "harry potter 1",
      "hp"
    ],
    "Pirates of the Caribbean": [
      "pirates of the caribbean",
      "pirates of the carribean",
      "pirates of caribbean",
      "pirates caribbean",
      "curse of the black pearl",
      "pirates of the caribbean curse of the black pearl",
      "hes a pirate",
      "jack sparrow",
      "pirates"
    ]
  }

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
