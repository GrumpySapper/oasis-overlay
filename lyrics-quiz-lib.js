// Oasis Radio · Lyrics Quiz – shared game logic (browser + Node).
// The same file runs on the overlay (lyrics-quiz.html), Grumpy's control page (lyrics-quiz-control.html)
// and Bob's server (copied there as lyrics-quiz-lib.js), so all three agree on questions, accepted answers and scoring.
// Separate from the Movie/TV quiz: own routes /api/lyricsquiz/*, own SSE event type "lyricsquiz", own state file.
// Part 1 (Q1-15): name the song & artist – the song title OR the artist counts.
// Part 2 (Q16-30): finish the lyric – the missing words count.
// 30-question rock & metal set for Tuesday Night Takeover (Dec 2026).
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
    { n: 1, part: 1, prompt: "Load up on guns, bring your friends, it's fun to lose and to pretend...",
      song: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991,
      answer: 'Smells Like Teen Spirit — Nirvana (1991)',
      accept: ['smells like teen spirit', 'nirvana', 'teen spirit'] },
    { n: 2, part: 1, prompt: 'Living easy, living free, season ticket on a one-way ride...',
      song: 'Highway to Hell', artist: 'AC/DC', year: 1979,
      answer: 'Highway to Hell — AC/DC (1979)',
      accept: ['highway to hell', 'acdc', 'ac dc', 'highway hell'] },
    { n: 3, part: 1, prompt: "Shot through the heart, and you're to blame...",
      song: 'You Give Love a Bad Name', artist: 'Bon Jovi', year: 1986,
      answer: 'You Give Love a Bad Name — Bon Jovi (1986)',
      accept: ['you give love a bad name', 'bon jovi', 'bonjovi', 'give love a bad name', 'bad name'] },
    { n: 4, part: 1, prompt: "Exit light, enter night, take my hand, we're off to never-never land...",
      song: 'Enter Sandman', artist: 'Metallica', year: 1991,
      answer: 'Enter Sandman — Metallica (1991)',
      accept: ['enter sandman', 'metallica', 'sandman'] },
    { n: 5, part: 1, prompt: "I don't know where I'm going, but I sure know where I've been...",
      song: 'Here I Go Again', artist: 'Whitesnake', year: 1987,
      answer: 'Here I Go Again — Whitesnake (1987)',
      accept: ['here i go again', 'whitesnake', 'white snake'] },
    { n: 6, part: 1, prompt: "Buddy, you're a boy, make a big noise, playing in the street...",
      song: 'We Will Rock You', artist: 'Queen', year: 1977,
      answer: 'We Will Rock You — Queen (1977)',
      accept: ['we will rock you', 'queen', 'rock you'] },
    { n: 7, part: 1, prompt: 'We all came out to Montreux, on the Lake Geneva shoreline...',
      song: 'Smoke on the Water', artist: 'Deep Purple', year: 1972,
      answer: 'Smoke on the Water — Deep Purple (1972)',
      accept: ['smoke on the water', 'deep purple', 'smoke on water'] },
    { n: 8, part: 1, prompt: 'Rising up, back on the street, did my time, took my chances...',
      song: 'Eye of the Tiger', artist: 'Survivor', year: 1982,
      answer: 'Eye of the Tiger — Survivor (1982)',
      accept: ['eye of the tiger', 'survivor', 'eye of tiger'] },
    { n: 9, part: 1, prompt: "We've got the right to choose, and there ain't no way we'll lose it...",
      song: "We're Not Gonna Take It", artist: 'Twisted Sister', year: 1984,
      answer: "We're Not Gonna Take It — Twisted Sister (1984)",
      accept: ['were not gonna take it', 'we are not gonna take it', 'not gonna take it', 'twisted sister', 'not going to take it'] },
    { n: 10, part: 1, prompt: 'White man came across the sea, he brought us pain and misery...',
      song: 'Run to the Hills', artist: 'Iron Maiden', year: 1982,
      answer: 'Run to the Hills — Iron Maiden (1982)',
      accept: ['run to the hills', 'iron maiden', 'run to hills'] },
    { n: 11, part: 1, prompt: 'I see a red door and I want it painted black...',
      song: 'Paint It Black', artist: 'The Rolling Stones', year: 1966,
      answer: 'Paint It Black — The Rolling Stones (1966)',
      accept: ['paint it black', 'rolling stones', 'stones', 'paint it'] },
    { n: 12, part: 1, prompt: 'We got everything you want, honey, we know the names...',
      song: 'Welcome to the Jungle', artist: "Guns N' Roses", year: 1987,
      answer: "Welcome to the Jungle — Guns N' Roses (1987)",
      accept: ['welcome to the jungle', 'guns n roses', 'guns and roses', 'gnr', 'guns roses', 'welcome to jungle'] },
    { n: 13, part: 1, prompt: 'I was caught in the middle of a railroad track...',
      song: 'Thunderstruck', artist: 'AC/DC', year: 1990,
      answer: 'Thunderstruck — AC/DC (1990)',
      accept: ['thunderstruck', 'thunder struck', 'acdc', 'ac dc'] },
    { n: 14, part: 1, prompt: 'On a dark desert highway, cool wind in my hair...',
      song: 'Hotel California', artist: 'Eagles', year: 1976,
      answer: 'Hotel California — Eagles (1976)',
      accept: ['hotel california', 'eagles', 'the eagles'] },
    { n: 15, part: 1, prompt: "There's a lady who's sure all that glitters is gold...",
      song: 'Stairway to Heaven', artist: 'Led Zeppelin', year: 1971,
      answer: 'Stairway to Heaven — Led Zeppelin (1971)',
      accept: ['stairway to heaven', 'led zeppelin', 'zeppelin', 'stairway'] },

    { n: 16, part: 2, prompt: "We don't need no ______",
      song: 'Another Brick in the Wall, Part 2', artist: 'Pink Floyd', year: 1979, missing: 'education',
      answer: '...education (Pink Floyd — Another Brick in the Wall, 1979)',
      accept: ['education', 'no education'] },
    { n: 17, part: 2, prompt: "Finished with my woman 'cause she couldn't help me with ______",
      song: 'Paranoid', artist: 'Black Sabbath', year: 1970, missing: 'my mind',
      answer: '...my mind (Black Sabbath — Paranoid, 1970)',
      accept: ['my mind', 'mind'] },
    { n: 18, part: 2, prompt: "Get your motor runnin', head out on the ______",
      song: 'Born to Be Wild', artist: 'Steppenwolf', year: 1968, missing: 'highway',
      answer: '...highway (Steppenwolf — Born to Be Wild, 1968)',
      accept: ['highway', 'the highway', 'high way'] },
    { n: 19, part: 2, prompt: 'Might as well ______',
      song: 'Jump', artist: 'Van Halen', year: 1984, missing: 'jump',
      answer: '...jump (Van Halen — Jump, 1984)',
      accept: ['jump'] },
    { n: 20, part: 2, prompt: 'Pour some sugar on ______',
      song: 'Pour Some Sugar on Me', artist: 'Def Leppard', year: 1987, missing: 'me',
      answer: '...me (Def Leppard — Pour Some Sugar on Me, 1987)',
      accept: ['me'] },
    { n: 21, part: 2, prompt: "It's the final ______",
      song: 'The Final Countdown', artist: 'Europe', year: 1986, missing: 'countdown',
      answer: '...countdown (Europe — The Final Countdown, 1986)',
      accept: ['countdown', 'count down', 'final countdown'] },
    { n: 22, part: 2, prompt: 'I wanna rock and roll all night and ______',
      song: 'Rock and Roll All Nite', artist: 'Kiss', year: 1975, missing: 'party every day',
      answer: '...party every day (Kiss — Rock and Roll All Nite, 1975)',
      accept: ['party every day', 'party everyday', 'party every dayy'] },
    { n: 23, part: 2, prompt: "Crazy, but that's how it ______",
      song: 'Crazy Train', artist: 'Ozzy Osbourne', year: 1980, missing: 'goes',
      answer: '...goes (Ozzy Osbourne — Crazy Train, 1980)',
      accept: ['goes', 'how it goes'] },
    { n: 24, part: 2, prompt: 'Breaking the ______',
      song: 'Breaking the Law', artist: 'Judas Priest', year: 1980, missing: 'law',
      answer: '...law (Judas Priest — Breaking the Law, 1980)',
      accept: ['law', 'the law'] },
    { n: 25, part: 2, prompt: "I don't share your greed, the only card I need is the ______",
      song: 'Ace of Spades', artist: 'Motörhead', year: 1980, missing: 'ace of spades',
      answer: '...ace of spades (Motörhead — Ace of Spades, 1980)',
      accept: ['ace of spades', 'ace spades'] },
    { n: 26, part: 2, prompt: "Back in black, I hit the sack, I've been too long, I'm ______",
      song: 'Back in Black', artist: 'AC/DC', year: 1980, missing: 'glad to be back',
      answer: '...glad to be back (AC/DC — Back in Black, 1980)',
      accept: ['glad to be back', 'glad to beback'] },
    { n: 27, part: 2, prompt: 'We are the champions, my ______',
      song: 'We Are the Champions', artist: 'Queen', year: 1977, missing: 'friends',
      answer: '...friends (Queen — We Are the Champions, 1977)',
      accept: ['friends', 'my friends', 'friend'] },
    { n: 28, part: 2, prompt: "It's only teenage ______",
      song: "Baba O'Riley", artist: 'The Who', year: 1971, missing: 'wasteland',
      answer: "...wasteland (The Who — Baba O'Riley, 1971)",
      accept: ['wasteland', 'waste land', 'teenage wasteland'] },
    { n: 29, part: 2, prompt: 'Hello, is there anybody ______?',
      song: 'Comfortably Numb', artist: 'Pink Floyd', year: 1979, missing: 'in there',
      answer: '...in there (Pink Floyd — Comfortably Numb, 1979)',
      accept: ['in there', 'inthere'] },
    { n: 30, part: 2, prompt: 'More than a ______',
      song: 'More Than a Feeling', artist: 'Boston', year: 1976, missing: 'feeling',
      answer: '...feeling (Boston — More Than a Feeling, 1976)',
      accept: ['feeling', 'a feeling'] }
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
