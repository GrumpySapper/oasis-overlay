// Oasis Radio · TV Show Theme Tunes Quiz (TNT 22 Dec 2026) – shared game logic. Same engine as the Christmas Movie Music Quiz; the answer ("film" field) is the TV SHOW. (browser + Node).
// The same file runs on the overlay, the control page and Bob's server (copied there as xmas-quiz-lib.js),
// so all three agree on questions, accepted answers and scoring.
// Question n = track n of the TV theme tunes playlist (same order).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisXmasQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisTvThemeQuizState_v1';
  const CHANNEL = 'oasis-tv-theme-quiz';
  const POINTS = [3, 2, 1];   // 1st, 2nd, 3rd correct; everyone after gets LATE
  const LATE = 1;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;

  const TRACKS = [
      {
          "n": 1,
          "song": "Theme from Only Fools and Horses",
          "artist": "TMC TV Tunez",
          "film": "Only Fools and Horses",
          "year": 1981,
          "fact": ""
      },
      {
          "n": 2,
          "song": "Somewhere In Mexico / Original Theme (From The A-Team)",
          "artist": "Mike Post & Pete Carpenter",
          "film": "The A-Team",
          "year": 1983,
          "fact": ""
      },
      {
          "n": 3,
          "song": "Coronation Street (Theme)",
          "artist": "Eric Spear",
          "film": "Coronation Street",
          "year": 1960,
          "fact": ""
      },
      {
          "n": 4,
          "song": "I'll Be There for You (Theme from Friends)",
          "artist": "The Rembrandts",
          "film": "Friends",
          "year": 1994,
          "fact": ""
      },
      {
          "n": 5,
          "song": "Doctor Who Opening Credits",
          "artist": "Ron Grainer",
          "film": "Doctor Who",
          "year": 1963,
          "fact": ""
      },
      {
          "n": 6,
          "song": "On The Buses",
          "artist": "Release",
          "film": "On the Buses",
          "year": 1969,
          "fact": ""
      },
      {
          "n": 7,
          "song": "Miami Vice Theme",
          "artist": "Jan Hammer",
          "film": "Miami Vice",
          "year": 1984,
          "fact": ""
      },
      {
          "n": 8,
          "song": "EastEnders Theme (1985 Recording)",
          "artist": "Simon May",
          "film": "EastEnders",
          "year": 1985,
          "fact": ""
      },
      {
          "n": 9,
          "song": "Theme from Cheers (Where Everybody Knows Your Name)",
          "artist": "Gary Portnoy",
          "film": "Cheers",
          "year": 1982,
          "fact": ""
      },
      {
          "n": 10,
          "song": "Main Title (from Knight Rider)",
          "artist": "Stu Phillips",
          "film": "Knight Rider",
          "year": 1982,
          "fact": ""
      },
      {
          "n": 11,
          "song": "Old Ned (Theme from Steptoe and Son)",
          "artist": "Ron Grainer",
          "film": "Steptoe and Son",
          "year": 1962,
          "fact": ""
      },
      {
          "n": 12,
          "song": "Dallas (Theme)",
          "artist": "TV Themes",
          "film": "Dallas",
          "year": 1978,
          "fact": ""
      },
      {
          "n": 13,
          "song": "Blackadder Went Forth",
          "artist": "Howard Goodall",
          "film": "Blackadder",
          "year": 1983,
          "fact": ""
      },
      {
          "n": 14,
          "song": "I Could Be so Good for You",
          "artist": "Dennis Waterman",
          "film": "Minder",
          "year": 1979,
          "fact": ""
      },
      {
          "n": 15,
          "song": "George & Mildred (Theme from George & Mildred)",
          "artist": "Johnny Hawksworth",
          "film": "George and Mildred",
          "year": 1976,
          "fact": ""
      },
      {
          "n": 16,
          "song": "Hawaii Five-O",
          "artist": "The Ventures",
          "film": "Hawaii Five-O",
          "year": 1968,
          "fact": ""
      },
      {
          "n": 17,
          "song": "The Neighbours Theme",
          "artist": "Barry Crocker",
          "film": "Neighbours",
          "year": 1985,
          "fact": ""
      },
      {
          "n": 18,
          "song": "Porridge - The Main Title Theme",
          "artist": "TV Themes",
          "film": "Porridge",
          "year": 1974,
          "fact": ""
      },
      {
          "n": 19,
          "song": "Theme From The X Files",
          "artist": "Mark Snow",
          "film": "The X-Files",
          "year": 1993,
          "fact": ""
      },
      {
          "n": 20,
          "song": "Fawlty Towers (Theme)",
          "artist": "Release",
          "film": "Fawlty Towers",
          "year": 1975,
          "fact": ""
      },
      {
          "n": 21,
          "song": "Theme from Magnum, P.I.",
          "artist": "Mike Post",
          "film": "Magnum, P.I.",
          "year": 1980,
          "fact": ""
      },
      {
          "n": 22,
          "song": "Red Dwarf (Theme)",
          "artist": "Mark Lambert",
          "film": "Red Dwarf",
          "year": 1988,
          "fact": ""
      },
      {
          "n": 23,
          "song": "Up To Date (Theme from Man About The House)",
          "artist": "Johnny Hawksworth",
          "film": "Man About the House",
          "year": 1973,
          "fact": ""
      },
      {
          "n": 24,
          "song": "The Professionals (Theme)",
          "artist": "Laurie Johnson",
          "film": "The Professionals",
          "year": 1977,
          "fact": ""
      },
      {
          "n": 25,
          "song": "Thank You for Being a Friend (From The Golden Girls)",
          "artist": "Andrew Gold",
          "film": "The Golden Girls",
          "year": 1985,
          "fact": ""
      },
      {
          "n": 26,
          "song": "Twin Peaks Theme (Instrumental)",
          "artist": "Angelo Badalamenti",
          "film": "Twin Peaks",
          "year": 1990,
          "fact": ""
      },
      {
          "n": 27,
          "song": "Who Do You Think You Are Kidding Mr Hitler? (From Dad's Army)",
          "artist": "Bud Flanagan",
          "film": "Dad's Army",
          "year": 1968,
          "fact": ""
      },
      {
          "n": 28,
          "song": "Theme to the Bill",
          "artist": "Andy Pask",
          "film": "The Bill",
          "year": 1984,
          "fact": ""
      },
      {
          "n": 29,
          "song": "Yo Home to Bel-Air (Extended Version)",
          "artist": "DJ Jazzy Jeff & The Fresh Prince",
          "film": "The Fresh Prince of Bel-Air",
          "year": 1990,
          "fact": ""
      },
      {
          "n": 30,
          "song": "Theme from Hill Street Blues",
          "artist": "Mike Post",
          "film": "Hill Street Blues",
          "year": 1981,
          "fact": ""
      },
      {
          "n": 31,
          "song": "Theme (From Allo 'Allo!)",
          "artist": "London Music Works",
          "film": "'Allo 'Allo!",
          "year": 1982,
          "fact": ""
      },
      {
          "n": 32,
          "song": "Theme (From Dynasty)",
          "artist": "City of Prague Philharmonic Orchestra",
          "film": "Dynasty",
          "year": 1981,
          "fact": ""
      },
      {
          "n": 33,
          "song": "The Rag Trade (Theme)",
          "artist": "Joan Brown",
          "film": "The Rag Trade",
          "year": 1961,
          "fact": ""
      },
      {
          "n": 34,
          "song": "Starsky and Hutch (TV Series Theme)",
          "artist": "Andrew Davidson",
          "film": "Starsky & Hutch",
          "year": 1975,
          "fact": ""
      },
      {
          "n": 35,
          "song": "Tv Theme Mind Your Language",
          "artist": "tvtestcard",
          "film": "Mind Your Language",
          "year": 1977,
          "fact": ""
      },
      {
          "n": 36,
          "song": "Inspector Morse Theme (Full Version)",
          "artist": "Barrington Pheloung",
          "film": "Inspector Morse",
          "year": 1987,
          "fact": ""
      },
      {
          "n": 37,
          "song": "Theme from Baywatch",
          "artist": "The Soundtrack Specials",
          "film": "Baywatch",
          "year": 1989,
          "fact": ""
      },
      {
          "n": 38,
          "song": "On the Inside",
          "artist": "Lynne Hamilton",
          "film": "Prisoner: Cell Block H",
          "year": 1979,
          "fact": ""
      },
      {
          "n": 39,
          "song": "Some Mothers Do 'ave 'em Theme",
          "artist": "TV Theme Tune Factory",
          "film": "Some Mothers Do 'Ave 'Em",
          "year": 1973,
          "fact": ""
      },
      {
          "n": 40,
          "song": "Theme from Airwolf",
          "artist": "Airwolf",
          "film": "Airwolf",
          "year": 1984,
          "fact": ""
      }
  ];

  // Accepted answers per TV show (normalised by norm(); "the" is dropped, so "The Bill" = "bill").
  // Accepted answers per TV show (normalised by norm(); "the" is dropped, so "The Bill" = "bill").
  const FILM_ALIASES = {
      "Only Fools and Horses": [
          "only fools and horses",
          "only fools",
          "only fools & horses",
          "fools and horses",
          "only fools horses",
          "only fool and horses"
      ],
      "The A-Team": [
          "a team",
          "ateam",
          "a-team"
      ],
      "Coronation Street": [
          "coronation street",
          "corrie",
          "coronation st",
          "corry",
          "coronationstreet"
      ],
      "Friends": [
          "friends",
          "friend",
          "ill be there for you"
      ],
      "Doctor Who": [
          "doctor who",
          "dr who",
          "doctorwho"
      ],
      "On the Buses": [
          "on the buses",
          "on the bus",
          "on buses",
          "buses"
      ],
      "Miami Vice": [
          "miami vice",
          "miami vices"
      ],
      "EastEnders": [
          "eastenders",
          "eastenders",
          "east enders",
          "eastender",
          "east ender"
      ],
      "Cheers": [
          "cheers",
          "where everybody knows your name"
      ],
      "Knight Rider": [
          "knight rider",
          "knightrider",
          "night rider"
      ],
      "Steptoe and Son": [
          "steptoe and son",
          "steptoe & son",
          "steptoe",
          "steptoes",
          "steptoe son"
      ],
      "Dallas": [
          "dallas"
      ],
      "Blackadder": [
          "blackadder",
          "black adder",
          "blackadder goes forth"
      ],
      "Minder": [
          "minder",
          "i could be so good for you"
      ],
      "George and Mildred": [
          "george and mildred",
          "george n mildred",
          "george & mildred",
          "george mildred"
      ],
      "Hawaii Five-O": [
          "hawaii five o",
          "hawaii 5 o",
          "hawaii 5-0",
          "hawaii 50",
          "hawaii five 0",
          "hawaii five oh",
          "hawaii five-o",
          "hawaii5o",
          "hawaii five"
      ],
      "Neighbours": [
          "neighbours",
          "neighbors",
          "neighbour"
      ],
      "Porridge": [
          "porridge"
      ],
      "The X-Files": [
          "x files",
          "xfiles",
          "x file",
          "x file",
          "x-files"
      ],
      "Fawlty Towers": [
          "fawlty towers",
          "fawlty",
          "faulty towers",
          "faulty",
          "fortytowers",
          "fawlty tower"
      ],
      "Magnum, P.I.": [
          "magnum pi",
          "magnum",
          "magnum p i",
          "magnum pie",
          "magnum p.i"
      ],
      "Red Dwarf": [
          "red dwarf",
          "reddwarf",
          "red dwarfs"
      ],
      "Man About the House": [
          "man about the house",
          "man about house",
          "man about the houses"
      ],
      "The Professionals": [
          "professionals",
          "professional",
          "the professionals ci5",
          "ci5"
      ],
      "The Golden Girls": [
          "golden girls",
          "golden girl",
          "thank you for being a friend"
      ],
      "Twin Peaks": [
          "twin peaks",
          "twinpeaks",
          "twin peak"
      ],
      "Dad's Army": [
          "dads army",
          "dad's army",
          "dad army",
          "who do you think you are kidding mr hitler"
      ],
      "The Bill": [
          "bill",
          "the bill"
      ],
      "The Fresh Prince of Bel-Air": [
          "fresh prince of bel air",
          "fresh prince",
          "bel air",
          "belair",
          "fresh prince of belair",
          "yo home to bel air"
      ],
      "Hill Street Blues": [
          "hill street blues",
          "hill street",
          "hillstreet blues"
      ],
      "'Allo 'Allo!": [
          "allo allo",
          "allo allo!",
          "alloallo",
          "hello hello",
          "allo"
      ],
      "Dynasty": [
          "dynasty",
          "dynasty"
      ],
      "The Rag Trade": [
          "rag trade",
          "the rag trade",
          "ragtrade"
      ],
      "Starsky & Hutch": [
          "starsky and hutch",
          "starsky hutch",
          "starsky",
          "starsky & hutch",
          "starksy and hutch"
      ],
      "Mind Your Language": [
          "mind your language",
          "mind your langauge",
          "mind ya language"
      ],
      "Inspector Morse": [
          "inspector morse",
          "morse",
          "inspector morris"
      ],
      "Baywatch": [
          "baywatch",
          "bay watch"
      ],
      "Prisoner: Cell Block H": [
          "prisoner cell block h",
          "prisoner",
          "cell block h",
          "prisoner cell block",
          "on the inside",
          "prisoner in cell block h"
      ],
      "Some Mothers Do 'Ave 'Em": [
          "some mothers do ave em",
          "some mothers do have em",
          "some mothers",
          "some mothers do have them",
          "some mothers do ave them",
          "frank spencer"
      ],
      "Airwolf": [
          "airwolf",
          "air wolf"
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
