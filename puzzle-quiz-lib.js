// Oasis Radio · Puzzle Quiz – shared game logic (browser + Node).
// The same file runs on the overlay (puzzle-quiz.html), Grumpy's control page (puzzle-quiz-control.html)
// and Bob's server (copied there as puzzle-quiz-lib.js), so all three agree on puzzles, accepted answers and scoring.
// Separate from the Lyrics Quiz and Name That Tune: own routes /api/puzzlequiz/*, own SSE event type "puzzlequiz", own state file.
// Rounds 1-5  "SAY WHAT?!": a song or artist written as a SOUND-ALIKE or an ANAGRAM.
// Rounds 6-10 "CRYPTIC CLUES": the band or artist name described in plain words (Grumpy's style: 'regal lady' = Queen).
// 10-round practice set for Featured Album Wednesday, 30 Dec 2026; later the Thursday Ladies Night game.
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
  const PART_LABEL = { 1: 'BAND ANAGRAMS', 2: 'CRYPTIC BANDS', 3: 'CRYPTIC SONGS' };
  const KIND_LABEL = { soundalike: 'SOUND-ALIKE · SAY IT OUT LOUD!', anagram: 'ANAGRAM · MUDDLE THE LETTERS!', cryptic: 'CRYPTIC CLUE · NAME THE BAND!', song: 'CRYPTIC CLUE · NAME THE SONG!' };

  const QUESTIONS = [
    { n: 1, part: 1, kind: 'anagram', prompt: "Stairs Tried",
      answer: "Dire Straits", artist: "Dire Straits",
      accept: ["dire straits", "dire straights", "dire strait"] },
    { n: 2, part: 1, kind: 'anagram', prompt: "Epic Hotel",
      answer: "The Police", artist: "The Police",
      accept: ["the police", "police"] },
    { n: 3, part: 1, kind: 'anagram', prompt: "Main Ironed",
      answer: "Iron Maiden", artist: "Iron Maiden",
      accept: ["iron maiden", "iron maidan"] },
    { n: 4, part: 1, kind: 'anagram', prompt: "Doormat Eh",
      answer: "Motorhead", artist: "Motorhead",
      accept: ["motorhead", "mot\u00f6rhead", "motor head"] },
    { n: 5, part: 1, kind: 'anagram', prompt: "Earth",
      answer: "Heart", artist: "Heart",
      accept: ["heart"] },
    { n: 6, part: 1, kind: 'anagram', prompt: "Deals",
      answer: "Slade", artist: "Slade",
      accept: ["slade"] },
    { n: 7, part: 1, kind: 'anagram', prompt: "Pests",
      answer: "Steps", artist: "Steps",
      accept: ["steps"] },
    { n: 8, part: 1, kind: 'anagram', prompt: "Sure Era",
      answer: "Erasure", artist: "Erasure",
      accept: ["erasure", "erasur"] },
    { n: 9, part: 1, kind: 'anagram', prompt: "Bloody Muse",
      answer: "Moody Blues", artist: "Moody Blues",
      accept: ["moody blues", "the moody blues", "moody blue"] },
    { n: 10, part: 1, kind: 'anagram', prompt: "Dimples Mins",
      answer: "Simple Minds", artist: "Simple Minds",
      accept: ["simple minds", "simple mind"] },
    { n: 11, part: 2, kind: 'cryptic', prompt: "Regal lady",
      answer: "Queen", artist: "Queen",
      accept: ["queen"] },
    { n: 12, part: 2, kind: 'cryptic', prompt: "Big band moves around at night",
      answer: "OMD", artist: "OMD",
      accept: ["omd", "orchestral manoeuvres in the dark", "orchestral maneuvers in the dark", "orchestral manoeuvres", "orchestral maneuvers"] },
    { n: 13, part: 2, kind: 'cryptic', prompt: "Yorkshireman says hello",
      answer: "ELO", artist: "ELO",
      accept: ["elo", "electric light orchestra", "e l o"] },
    { n: 14, part: 2, kind: 'cryptic', prompt: "Fruit served with turkey",
      answer: "The Cranberries", artist: "The Cranberries",
      accept: ["the cranberries", "cranberries", "cranberrys"] },
    { n: 15, part: 2, kind: 'cryptic', prompt: "A dark shade of violet",
      answer: "Deep Purple", artist: "Deep Purple",
      accept: ["deep purple"] },
    { n: 16, part: 2, kind: 'cryptic', prompt: "Tiny side of the heads",
      answer: "Small Faces", artist: "Small Faces",
      accept: ["small faces", "the small faces", "small face"] },
    { n: 17, part: 2, kind: 'cryptic', prompt: "Buckles in a rope",
      answer: "The Kinks", artist: "The Kinks",
      accept: ["the kinks", "kinks"] },
    { n: 18, part: 2, kind: 'cryptic', prompt: "Insects on stage, but spelt wrong",
      answer: "The Beatles", artist: "The Beatles",
      accept: ["the beatles", "beatles", "the beetles", "beetles"] },
    { n: 19, part: 3, kind: 'song', prompt: "A violet downpour",
      answer: "Purple Rain", artist: "Prince",
      accept: ["purple rain"] },
    { n: 20, part: 3, kind: 'song', prompt: "Climbing up to the afterlife",
      answer: "Stairway to Heaven", artist: "Led Zeppelin",
      accept: ["stairway to heaven", "stairway 2 heaven"] },
    { n: 21, part: 3, kind: 'song', prompt: "A big cat's peepers",
      answer: "Eye of the Tiger", artist: "Survivor",
      accept: ["eye of the tiger", "eye of a tiger"] },
    { n: 22, part: 3, kind: 'song', prompt: "Fumes drifting over the lake",
      answer: "Smoke on the Water", artist: "Deep Purple",
      accept: ["smoke on the water", "smoke on water"] },
    { n: 23, part: 3, kind: 'song', prompt: "A dim palette of blanc",
      answer: "A Whiter Shade of Pale", artist: "Procol Harum",
      accept: ["a whiter shade of pale", "whiter shade of pale", "a whiter shade"] },
    { n: 24, part: 3, kind: 'song', prompt: "Somewhere to stay in the Golden State",
      answer: "Hotel California", artist: "Eagles",
      accept: ["hotel california"] }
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
