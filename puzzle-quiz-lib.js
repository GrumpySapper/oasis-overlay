// Oasis Radio · Puzzle Quiz – shared game logic (browser + Node).
// The same file runs on the overlay (puzzle-quiz.html), Grumpy's control page (puzzle-quiz-control.html)
// and Bob's server (copied there as puzzle-quiz-lib.js), so all three agree on puzzles, accepted answers and scoring.
// Separate from the Lyrics Quiz and Name That Tune: own routes /api/puzzlequiz/*, own SSE event type "puzzlequiz", own state file.
// Part 1 "BAND ANAGRAMS": a band or artist name with its letters muddled into a phrase.
// Part 2 "CRYPTIC CLUES": the band, artist or song title described in plain words (Grumpy's style: 'regal lady' = Queen).
// 30-puzzle set (15 anagrams + 15 cryptic clues) for Saturday Live and Dangerous, 2 Jan 2027.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisPuzzleQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisPuzzleQuizState_v1';
  const CHANNEL = 'oasis-puzzle-quiz';
  const POINTS = [3, 2, 1];   // 1st, 2nd, 3rd correct; everyone after gets LATE
  const LATE = 1;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;
  const PART_LABEL = { 1: 'BAND ANAGRAMS', 2: 'CRYPTIC CLUES' };
  const KIND_LABEL = { soundalike: 'SOUND-ALIKE · SAY IT OUT LOUD!', anagram: 'ANAGRAM · MUDDLE THE LETTERS!', cryptic: 'CRYPTIC CLUE · NAME THE BAND!', song: 'CRYPTIC CLUE · NAME THE SONG!' };

  const QUESTIONS = [
    { n: 1, part: 1, kind: "anagram", prompt: "Pincer",
      answer: "Prince", artist: "Prince",
      accept: ["prince","princes","the prince"] },
    { n: 2, part: 1, kind: "anagram", prompt: "Cute Her",
      answer: "The Cure", artist: "The Cure",
      accept: ["the cure","cure"] },
    { n: 3, part: 1, kind: "anagram", prompt: "A Mad Ant",
      answer: "Adam Ant", artist: "Adam Ant",
      accept: ["adam ant","adam and the ants","adam and ants","adam ants","adam & the ants"] },
    { n: 4, part: 1, kind: "anagram", prompt: "See Sign",
      answer: "Genesis", artist: "Genesis",
      accept: ["genesis"] },
    { n: 5, part: 1, kind: "anagram", prompt: "June Roy",
      answer: "Journey", artist: "Journey",
      accept: ["journey","journy","jurney"] },
    { n: 6, part: 1, kind: "anagram", prompt: "Train Tuner",
      answer: "Tina Turner", artist: "Tina Turner",
      accept: ["tina turner","tina turna","tina"] },
    { n: 7, part: 1, kind: "anagram", prompt: "A Banana Ram",
      answer: "Bananarama", artist: "Bananarama",
      accept: ["bananarama","banana rama","bananaramma"] },
    { n: 8, part: 1, kind: "anagram", prompt: "Epic Laundry",
      answer: "Cyndi Lauper", artist: "Cyndi Lauper",
      accept: ["cyndi lauper","cindy lauper","sindy lauper","cyndi laupa","lauper"] },
    { n: 9, part: 1, kind: "anagram", prompt: "Sword Treat",
      answer: "Rod Stewart", artist: "Rod Stewart",
      accept: ["rod stewart","rod stuart","rod steward","rod stewert"] },
    { n: 10, part: 1, kind: "anagram", prompt: "Market Won",
      answer: "Men at Work", artist: "Men at Work",
      accept: ["men at work","men atwork","menatwork"] },
    { n: 11, part: 1, kind: "anagram", prompt: "Fine Roger",
      answer: "Foreigner", artist: "Foreigner",
      accept: ["foreigner","foriegner","the foreigner","foreigners"] },
    { n: 12, part: 1, kind: "anagram", prompt: "Shake Tub",
      answer: "Kate Bush", artist: "Kate Bush",
      accept: ["kate bush","kate busch"] },
    { n: 13, part: 1, kind: "anagram", prompt: "Taxes",
      answer: "Texas", artist: "Texas",
      accept: ["texas"] },
    { n: 14, part: 1, kind: "anagram", prompt: "Mike Wild",
      answer: "Kim Wilde", artist: "Kim Wilde",
      accept: ["kim wilde","kim wild"] },
    { n: 15, part: 1, kind: "anagram", prompt: "Randy Samba",
      answer: "Bryan Adams", artist: "Bryan Adams",
      accept: ["bryan adams","brian adams","bryan adam"] },
    { n: 16, part: 2, kind: "cryptic", prompt: "Spring, summer, autumn and winter",
      answer: "The Four Seasons", artist: "The Four Seasons",
      accept: ["the four seasons","four seasons","4 seasons","the 4 seasons"] },
    { n: 17, part: 2, kind: "cryptic", prompt: "Naval officers",
      answer: "The Commodores", artist: "The Commodores",
      accept: ["the commodores","commodores","commodors","comadores"] },
    { n: 18, part: 2, kind: "cryptic", prompt: "The windy city",
      answer: "Chicago", artist: "Chicago",
      accept: ["chicago"] },
    { n: 19, part: 2, kind: "cryptic", prompt: "Land of the rising sun",
      answer: "Japan", artist: "Japan",
      accept: ["japan"] },
    { n: 20, part: 2, kind: "cryptic", prompt: "A home with far too many people in it",
      answer: "Crowded House", artist: "Crowded House",
      accept: ["crowded house","crowded houses"] },
    { n: 21, part: 2, kind: "cryptic", prompt: "Out of focus",
      answer: "Blur", artist: "Blur",
      accept: ["blur"] },
    { n: 22, part: 2, kind: "cryptic", prompt: "A peck on the cheek",
      answer: "Kiss", artist: "Kiss",
      accept: ["kiss"] },
    { n: 23, part: 2, kind: "cryptic", prompt: "The old dole card",
      answer: "UB40", artist: "UB40",
      accept: ["ub40","ub 40","u b 40","ub-40"] },
    { n: 24, part: 2, kind: "cryptic", prompt: "Bracelets",
      answer: "The Bangles", artist: "The Bangles",
      accept: ["the bangles","bangles"] },
    { n: 25, part: 2, kind: "song", prompt: "The day before today",
      answer: "Yesterday", artist: "The Beatles",
      accept: ["yesterday"] },
    { n: 26, part: 2, kind: "song", prompt: "A famous battle in Belgium",
      answer: "Waterloo", artist: "ABBA",
      accept: ["waterloo","water loo"] },
    { n: 27, part: 2, kind: "song", prompt: "We've won the trophy",
      answer: "We Are the Champions", artist: "Queen",
      accept: ["we are the champions","we are champions","we r the champions"] },
    { n: 28, part: 2, kind: "song", prompt: "A marvellous evening",
      answer: "Wonderful Tonight", artist: "Eric Clapton",
      accept: ["wonderful tonight","wonderful night","wonderfull tonight"] },
    { n: 29, part: 2, kind: "song", prompt: "A romance of the day before a weekend",
      answer: "Friday I'm in Love", artist: "The Cure",
      accept: ["friday im in love","friday i'm in love","friday i am in love","friday in love"] },
    { n: 30, part: 2, kind: "song", prompt: "Picture it in your head",
      answer: "Imagine", artist: "John Lennon",
      accept: ["imagine","imagine john lennon"] }
  ];

  function norm(s) {
    let t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    t = t.replace(/&/g, ' and ').replace(/['\u2019\u2018\u0060]/g, '').replace(/\(([^)]*)\)/g, ' $1 ');
    t = t.replace(/[^a-z0-9]+/g, ' ');
    t = t.replace(/\b(19|20)\d\d\b/g, ' ');
    return t.split(' ').filter(function (w) { return w && w !== 'the'; }).join(' ');
  }
  function squash(s) { return norm(s).replace(/ /g, ''); }

  const ALIASES = QUESTIONS.map(function (q) {
    return Array.from(new Set(q.accept.concat([q.answer]).map(norm).filter(Boolean)));
  });
  function aliasesFor(n) { return (ALIASES[n - 1] || []).slice(); }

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
  const PREFIX = /^(is it|its|it is|i think its|i think it is|i think|i reckon its|i reckon|maybe|answer|song|the song is|artist|guess|could it be|must be|surely|thats|that is|ooh|oh)\s+/;
  const SUFFIX = /\s+(maybe|lol|innit|surely|i think|song)$/;

  // Does a chat message answer this puzzle? Same rules as the Lyrics Quiz.
  function matches(q, text) {
    if (!q) return false;
    const raw = String(text == null ? '' : text);
    if (!raw.trim() || raw.length > 160) return false;
    const msg = norm(raw);
    if (!msg) return false;
    const mine = aliasesFor(q.n);
    let stripped = msg;
    for (let k = 0; k < 3; k++) stripped = stripped.replace(PREFIX, '').replace(SUFFIX, '');
    const sq = squash(stripped);
    for (const al of mine) {
      if (msg === al || stripped === al) return true;
      const asq = al.replace(/ /g, '');
      if (sq === asq) return true;
      const tl = tol(asq);
      if (tl && lev(sq, asq) <= tl) return true;
    }
    const words = msg.split(' ').length;
    const padded = ' ' + msg + ' ';
    for (const al of mine) {
      if (al.replace(/ /g, '').length < 4) continue;
      if (padded.indexOf(' ' + al + ' ') >= 0 && words <= al.split(' ').length + 6) return true;
    }
    const msq = squash(msg);
    for (const al of mine) {
      const asq = al.replace(/ /g, '');
      if (asq.length >= 6 && msq.indexOf(asq) >= 0 && msq.length <= asq.length + 14) return true;
    }
    return false;
  }

  function emptyState() {
    return { v: 1, phase: 'idle', n: 0, total: QUESTIONS.length, rounds: {}, scores: {}, seq: 0, openedAt: 0, revealedAt: 0, updatedAt: 0 };
  }
  function question(n) { return QUESTIONS[n - 1] || null; }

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

  function apply(prev, action, now) {
    now = now || Date.now();
    const st = clone(prev || emptyState());
    st.total = QUESTIONS.length;
    const a = action || {};
    switch (a.type) {
      case 'start': return { ok: true, state: bump(openQ(st, 1, now), now) };
      case 'next': {
        const n = st.n >= 1 ? st.n + 1 : 1;
        if (n > QUESTIONS.length) return { ok: false, reason: 'That was the last puzzle – show the leaderboard or end the quiz', state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'prev': {
        if (st.n <= 1) return { ok: false, reason: 'Already on puzzle 1', state: prev };
        return { ok: true, state: bump(openQ(st, st.n - 1, now), now) };
      }
      case 'jump': {
        const n = parseInt(a.n, 10);
        if (!(n >= 1 && n <= QUESTIONS.length)) return { ok: false, reason: 'Pick a puzzle from 1 to ' + QUESTIONS.length, state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'reveal': {
        if (!(st.n >= 1)) return { ok: false, reason: 'No puzzle on screen yet', state: prev };
        st.phase = 'revealed'; st.revealedAt = now;
        return { ok: true, state: bump(st, now) };
      }
      case 'leaderboard': st.phase = 'leaderboard'; return { ok: true, state: bump(st, now) };
      case 'end': st.phase = 'ended'; return { ok: true, state: bump(st, now) };
      case 'idle': st.phase = 'idle'; return { ok: true, state: bump(st, now) };
      case 'reset-scores': {
        const fresh = emptyState(); fresh.seq = st.seq; return { ok: true, state: bump(fresh, now) };
      }
      case 'chat': {
        if (st.phase !== 'open') return { ok: true, accepted: false, reason: 'closed', state: prev };
        const name = String(a.name || a.user || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
        const user = String(a.user || a.name || '').toLowerCase().trim().slice(0, 60);
        if (!user || EXCLUDE.test(user)) return { ok: true, accepted: false, reason: 'excluded', state: prev };
        const list = st.rounds[st.n] || (st.rounds[st.n] = []);
        if (list.some(function (r) { return r.u === user; })) return { ok: true, accepted: false, reason: 'already', state: prev };
        if (!matches(question(st.n), a.text)) return { ok: true, accepted: false, reason: 'wrong', state: prev };
        const pts = list.length < POINTS.length ? POINTS[list.length] : LATE;
        list.push({ u: user, name: name || user, pts: pts, t: now });
        const sc = st.scores[user] || (st.scores[user] = { name: name || user, pts: 0, hits: 0, at: 0 });
        sc.name = name || sc.name; sc.pts += pts; sc.hits += 1; sc.at = now;
        return { ok: true, accepted: true, correct: true, pts: pts, rank: list.length, state: bump(st, now) };
      }
      default: return { ok: false, reason: 'unknown action', state: prev };
    }
  }

  // What screens may see.
  // HIDDEN UNTIL REVEAL: the public view (full=false, what the live overlay gets) carries ONLY the puzzle text,
  // round number, badge and puzzle kind while the puzzle is not revealed. The answer and accepted words are added
  // only when phase === 'revealed'. full=true (host with the game key) always sees the answer.
  function pub(st, full) {
    st = st || emptyState();
    const q = question(st.n);
    const show = st.phase === 'revealed' || !!full;
    const o = {
      phase: st.phase, n: st.n, total: QUESTIONS.length, seq: st.seq, updatedAt: st.updatedAt, openedAt: st.openedAt,
      part: q ? q.part : 0,
      partLabel: q ? PART_LABEL[q.part] : '',
      kind: q ? q.kind : '',
      kindLabel: q ? KIND_LABEL[q.kind] : '',
      prompt: q ? q.prompt : '',
      correct: ((st.rounds || {})[st.n] || []).map(function (r) { return { name: r.name, pts: r.pts }; }),
      leaderboard: leaderboard(st, 10).map(function (r) { return { name: r.name, pts: r.pts, hits: r.hits }; }),
      players: Object.keys(st.scores || {}).length
    };
    if (q && show) { o.answerText = q.answer; o.artist = q.artist; }
    if (full && q) o.answer = { text: q.answer, artist: q.artist, accepts: q.accept.slice() };
    return o;
  }

  return { STORE: STORE, CHANNEL: CHANNEL, POINTS: POINTS, LATE: LATE, QUESTIONS: QUESTIONS, PART_LABEL: PART_LABEL, KIND_LABEL: KIND_LABEL,
    norm: norm, matches: matches, aliasesFor: aliasesFor, emptyState: emptyState, apply: apply, pub: pub, leaderboard: leaderboard,
    question: question };
});
