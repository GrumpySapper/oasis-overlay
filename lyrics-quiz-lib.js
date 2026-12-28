// Oasis Radio · Lyrics Quiz – shared game logic (browser + Node).
// The same file runs on the overlay (lyrics-quiz.html), Grumpy's control page (lyrics-quiz-control.html)
// and Bob's server (copied there as lyrics-quiz-lib.js), so all three agree on questions, accepted answers and scoring.
// Separate from the Movie/TV quiz: own routes /api/lyricsquiz/*, own SSE event type "lyricsquiz", own state file.
// Part 1 (Q1-5): name the song & artist – the song title OR the artist counts.
// Part 2 (Q6-10): finish the lyric – the missing words count.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisLyricsQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisLyricsQuizState_v1';
  const CHANNEL = 'oasis-lyrics-quiz';
  const POINTS = [3, 2, 1];   // 1st, 2nd, 3rd correct; everyone after gets LATE
  const LATE = 1;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;
  const PART_LABEL = { 1: 'PART 1 · NAME THE SONG & ARTIST', 2: 'PART 2 · FINISH THE LYRIC' };

  const QUESTIONS = [
    { n: 1, part: 1, prompt: "Just a small town girl, livin' in a lonely world...",
      song: "Don't Stop Believin'", artist: 'Journey', year: 1981,
      answer: "Don't Stop Believin' — Journey (1981)",
      accept: ['dont stop believin', 'dont stop believing', 'journey', 'dont stop', 'believin', 'believing'] },
    { n: 2, part: 1, prompt: 'I see a little silhouetto of a man, Scaramouche, Scaramouche, will you do the Fandango?',
      song: 'Bohemian Rhapsody', artist: 'Queen', year: 1975,
      answer: 'Bohemian Rhapsody — Queen (1975)',
      accept: ['bohemian rhapsody', 'queen', 'bohemian', 'rhapsody'] },
    { n: 3, part: 1, prompt: "Take my hand, we'll make it, I swear...",
      song: "Livin' on a Prayer", artist: 'Bon Jovi', year: 1986,
      answer: "Livin' on a Prayer — Bon Jovi (1986)",
      accept: ['livin on a prayer', 'living on a prayer', 'bon jovi', 'bonjovi', 'livin on prayer', 'living on prayer'] },
    { n: 4, part: 1, prompt: "She's got a smile that it seems to me reminds me of childhood memories...",
      song: "Sweet Child o' Mine", artist: "Guns N' Roses", year: 1987,
      answer: "Sweet Child o' Mine — Guns N' Roses (1987)",
      accept: ['sweet child o mine', 'sweet child of mine', 'guns n roses', 'guns and roses', 'gnr', 'sweet child', 'guns roses'] },
    { n: 5, part: 1, prompt: 'I bless the rains down in Africa...',
      song: 'Africa', artist: 'Toto', year: 1982,
      answer: 'Africa — Toto (1982)',
      accept: ['africa', 'toto'] },
    { n: 6, part: 2, prompt: 'Never gonna give you up, never gonna ______',
      song: 'Never Gonna Give You Up', artist: 'Rick Astley', year: 1987, missing: 'let you down',
      answer: '...let you down (Rick Astley, 1987)',
      accept: ['let you down', 'letyoudown', 'let u down', 'let ya down'] },
    { n: 7, part: 2, prompt: 'You can dance, you can jive, having the time of ______',
      song: 'Dancing Queen', artist: 'ABBA', year: 1976, missing: 'your life',
      answer: '...your life (ABBA — Dancing Queen, 1976)',
      accept: ['your life', 'ur life', 'youre life', 'your lifes'] },
    { n: 8, part: 2, prompt: 'Sweet dreams are made of this, who am I to ______',
      song: 'Sweet Dreams (Are Made of This)', artist: 'Eurythmics', year: 1983, missing: 'disagree',
      answer: '...disagree (Eurythmics, 1983)',
      accept: ['disagree', 'dis agree'] },
    { n: 9, part: 2, prompt: "It's fun to stay at the ______",
      song: 'Y.M.C.A.', artist: 'Village People', year: 1978, missing: 'Y.M.C.A.',
      answer: '...Y.M.C.A. (Village People, 1978)',
      accept: ['ymca', 'y m c a', 'why em see ay', 'ym ca'] },
    { n: 10, part: 2, prompt: 'Oh, I wanna dance with somebody, I wanna feel the ______',
      song: 'I Wanna Dance with Somebody', artist: 'Whitney Houston', year: 1987, missing: 'heat with somebody',
      answer: '...heat with somebody (Whitney Houston, 1987)',
      accept: ['heat with somebody', 'heat', 'the heat', 'heat with some body'] }
  ];

  function norm(s) {
    let t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    t = t.replace(/&/g, ' and ').replace(/['\u2019\u2018\u0060]/g, '').replace(/\(([^)]*)\)/g, ' $1 ');
    t = t.replace(/[^a-z0-9]+/g, ' ');
    t = t.replace(/\b(19|20)\d\d\b/g, ' ');
    return t.split(' ').filter(function (w) { return w && w !== 'the'; }).join(' ');
  }
  // Letters run together ("y m c a" -> "ymca", "bon jovi" -> "bonjovi") so spacing never matters.
  function squash(s) { return norm(s).replace(/ /g, ''); }

  const ALIASES = QUESTIONS.map(function (q) {
    return Array.from(new Set(q.accept.concat(q.part === 1 ? [q.song, q.artist] : [q.missing]).map(norm).filter(Boolean)));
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

  // Does a chat message answer this question?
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
    // 1) exact, run-together, or a small typo, on the whole message
    for (const al of mine) {
      if (msg === al || stripped === al) return true;
      const asq = al.replace(/ /g, '');
      if (sq === asq) return true;
      const tl = tol(asq);
      if (tl && lev(sq, asq) <= tl) return true;
    }
    // 2) the answer said inside a short sentence ("is it journey?", "let you down!")
    const words = msg.split(' ').length;
    const padded = ' ' + msg + ' ';
    for (const al of mine) {
      if (al.replace(/ /g, '').length < 4) continue;   // tiny answers must be the whole message
      if (padded.indexOf(' ' + al + ' ') >= 0 && words <= al.split(' ').length + 6) return true;
    }
    // 3) run-together answer inside a short message ("its letyoudown")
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

  // Host actions + chat. Returns { ok, state, ... }; never mutates the input.
  function apply(prev, action, now) {
    now = now || Date.now();
    const st = clone(prev || emptyState());
    st.total = QUESTIONS.length;
    const a = action || {};
    switch (a.type) {
      case 'start': return { ok: true, state: bump(openQ(st, 1, now), now) };
      case 'next': {
        const n = st.n >= 1 ? st.n + 1 : 1;
        if (n > QUESTIONS.length) return { ok: false, reason: 'That was the last question – show the leaderboard or end the quiz', state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'prev': {
        if (st.n <= 1) return { ok: false, reason: 'Already on question 1', state: prev };
        return { ok: true, state: bump(openQ(st, st.n - 1, now), now) };
      }
      case 'jump': {
        const n = parseInt(a.n, 10);
        if (!(n >= 1 && n <= QUESTIONS.length)) return { ok: false, reason: 'Pick a question from 1 to ' + QUESTIONS.length, state: prev };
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
  // HIDDEN UNTIL REVEAL: the public view (full=false, what the live overlay gets) carries ONLY the lyric prompt,
  // question number and round type while the question is not revealed. Song, artist, year, answer and accepted
  // keywords are added only when phase === 'revealed'. full=true (host with the game key) always sees the answer.
  function pub(st, full) {
    st = st || emptyState();
    const q = question(st.n);
    const show = st.phase === 'revealed' || !!full;
    const o = {
      phase: st.phase, n: st.n, total: QUESTIONS.length, seq: st.seq, updatedAt: st.updatedAt, openedAt: st.openedAt,
      part: q ? q.part : 0,
      partLabel: q ? PART_LABEL[q.part] : '',
      prompt: q ? q.prompt : '',
      correct: ((st.rounds || {})[st.n] || []).map(function (r) { return { name: r.name, pts: r.pts }; }),
      leaderboard: leaderboard(st, 10).map(function (r) { return { name: r.name, pts: r.pts, hits: r.hits }; }),
      players: Object.keys(st.scores || {}).length
    };
    if (q && show) {
      o.song = q.song; o.artist = q.artist; o.year = q.year; o.answerText = q.answer;
      if (q.missing) o.missing = q.missing;
    }
    if (full && q) o.answer = { text: q.answer, song: q.song, artist: q.artist, year: q.year, missing: q.missing || '', accepts: q.accept.slice() };
    return o;
  }

  return { STORE: STORE, CHANNEL: CHANNEL, POINTS: POINTS, LATE: LATE, QUESTIONS: QUESTIONS, TRACKS: QUESTIONS, PART_LABEL: PART_LABEL,
    norm: norm, matches: matches, aliasesFor: aliasesFor, emptyState: emptyState, apply: apply, pub: pub, leaderboard: leaderboard,
    question: question, track: question };
});
