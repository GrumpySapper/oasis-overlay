// Oasis Radio · 80s Name That Tune (3-clue intro quiz) – shared game logic (browser + Node/Bob).
// Clue 1 is shown, then Grumpy plays the first 2 seconds (worth 3 pts). Nobody right -> Clue 2 + 4 seconds (2 pts).
// Then Clue 3 + 10 seconds (1 pt). Everyone who gets it right on a clue stage earns that stage's points; once per tune.
// The same file runs on the overlay, the control page and Bob's server, so all three agree on tunes and scoring.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisNameThatTune = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STORE = 'oasisNameThatTuneState_v1';
  const CHANNEL = 'oasis-name-that-tune';
  const STAGE_PTS = { 1: 3, 2: 2, 3: 1 };
  const CLIP_SEC = { 1: 2, 2: 4, 3: 10 };
  const EXCLUDE = /^(oasisradiolive|oasisradiobot)$/i;

  const TRACKS = [
    { n: 1, song: 'Take On Me', artist: 'a-ha', year: 1985, videoId: 'MIgK3zOk0zg', startSec: 0,
      clues: ['A synth-pop smash from Norway, released in the middle of the decade.', 'The band\'s singer is famous for one of the highest falsetto notes in pop.', 'The video mixes live action with pencil sketches, and the singer reaches out of a comic strip. Three words, initials T.O.M.'],
      accepts: ['take on me', 'take on me a ha', 'take on me aha', 'takeonme'] },
    { n: 2, song: 'Billie Jean', artist: 'Michael Jackson', year: 1983, videoId: 'Kr4EQDVETuA', startSec: 0,
      clues: ['An early-80s pop classic with one of the most famous basslines ever recorded.', 'From the best-selling album of all time, by the King of Pop.', 'The singer insists the lady\'s baby is not his son. Two words, initials B.J.'],
      accepts: ['billie jean', 'billy jean', 'billie jean michael jackson', 'billiejean'] },
    { n: 3, song: 'Africa', artist: 'Toto', year: 1982, videoId: 'TP_eAvRXtpM', startSec: 0,
      clues: ['A soft-rock hit from 1982 with a gentle, rolling groove.', 'An American band named after Dorothy\'s dog in The Wizard of Oz.', 'The chorus blesses the rains down in a whole continent. One word.'],
      accepts: ['africa', 'africa toto'] },
    { n: 4, song: 'Eye of the Tiger', artist: 'Survivor', year: 1982, videoId: 'zoK_BifM_cA', startSec: 0,
      clues: ['A rock anthem from 1982, written for a boxing movie sequel.', 'A Chicago rock band, and the film starred Sylvester Stallone as Rocky.', 'It\'s the thrill of the fight, rising up to the challenge of a rival. Four words, initials E.O.T.T.'],
      accepts: ['eye of the tiger', 'eye of tiger', 'eye of the tiger survivor', 'rocky 3', 'rocky iii'] },
    { n: 5, song: 'Don\'t Stop Believin\'', artist: 'Journey', year: 1981, videoId: '1k8craCGpgs', startSec: 0,
      clues: ['An American rock song from 1981 that opens with a famous piano riff.', 'Steve Perry was the lead singer of this San Francisco band.', 'A small-town girl, livin\' in a lonely world, on a midnight train going anywhere. Three words.'],
      accepts: ['dont stop believin', 'dont stop believing', 'do not stop believing', 'do not stop believin', 'dont stop believin journey', 'dont stop believing journey'] },
    { n: 6, song: 'Sweet Dreams (Are Made of This)', artist: 'Eurythmics', year: 1983, videoId: 'mZxwGnOz7ZQ', startSec: 0,
      clues: ['A dark, pulsing synth-pop hit from 1983.', 'A British duo: Annie Lennox and Dave Stewart.', 'Some of them want to use you, some of them want to be used by you. Initials S.D.'],
      accepts: ['sweet dreams', 'sweet dreams are made of this', 'sweet dreams eurythmics', 'sweet dreams are made of these'] },
    { n: 7, song: 'Livin\' on a Prayer', artist: 'Bon Jovi', year: 1986, videoId: '62Ffr6Qf2tM', startSec: 0,
      clues: ['Mid-80s arena rock from New Jersey, with a talk-box guitar intro.', 'From the album Slippery When Wet.', 'Tommy works on the docks, Gina works the diner, and together they hold on. Four words.'],
      accepts: ['livin on a prayer', 'living on a prayer', 'livin on prayer', 'living on prayer', 'livin on a prayer bon jovi', 'living on a prayer bon jovi'] },
    { n: 8, song: 'Girls Just Want to Have Fun', artist: 'Cyndi Lauper', year: 1983, videoId: 'jRr5EasAq84', startSec: 0,
      clues: ['A bright, bouncy new-wave pop hit from 1983.', 'A New York singer known for her wild orange hair and unusual voice.', 'Some boys take a beautiful girl and hide her away from the rest of the world. Six words.'],
      accepts: ['girls just want to have fun', 'girls just wanna have fun', 'girls just want to have fun cyndi lauper', 'girls just wanna have fun cyndi lauper'] },
    { n: 9, song: 'Beat It', artist: 'Michael Jackson', year: 1983, videoId: 'kOn-HdEg6AQ', startSec: 0,
      clues: ['An early-80s pop-rock song with a heavy guitar riff and a street-gang video.', 'The King of Pop, with a guitar solo played by Eddie Van Halen.', 'The lyric tells you not to be macho, just walk away from the fight. Two words, initials B.I.'],
      accepts: ['beat it', 'beat it michael jackson'] },
    { n: 10, song: 'Sweet Child O\' Mine', artist: 'Guns N\' Roses', year: 1987, videoId: '1w7OgIMMRc4', startSec: 0,
      clues: ['Late-80s hard rock, opening with one of the most famous guitar riffs ever.', 'Slash on guitar and Axl Rose on vocals, from Los Angeles.', 'Axl sings to a girl whose eyes are of the bluest skies. Four words.'],
      accepts: ['sweet child o mine', 'sweet child of mine', 'sweet child oh mine', 'sweet child o mine guns n roses', 'sweet child of mine guns and roses', 'sweet child o mine guns and roses'] },
    { n: 11, song: 'The Final Countdown', artist: 'Europe', year: 1986, videoId: '4hj8M8XZpis', startSec: 0,
      clues: ['A 1986 rock song that opens with a synth fanfare heard at sports grounds everywhere.', 'A Swedish rock band, with singer Joey Tempest.', 'We\'re leaving together, but still it\'s farewell. Three words, initials T.F.C.'],
      accepts: ['final countdown', 'the final countdown', 'final countdown europe', 'the final countdown europe'] },
    { n: 12, song: 'Jump', artist: 'Van Halen', year: 1984, videoId: 'ggJI9dKBk48', startSec: 0,
      clues: ['A 1984 rock hit built on a bouncy synthesizer riff.', 'Eddie Van Halen\'s band, with David Lee Roth on vocals.', 'The chorus is a one-word instruction to leap up and go ahead. One word.'],
      accepts: ['jump', 'jump van halen'] },
    { n: 13, song: 'Every Breath You Take', artist: 'The Police', year: 1983, videoId: '6cucosmPj-A', startSec: 0,
      clues: ['A 1983 British hit with a haunting guitar figure, often mistaken for a love song.', 'Sting, Andy Summers and Stewart Copeland.', 'The singer promises to be watching you, every single breath and every move. Four words.'],
      accepts: ['every breath you take', 'every breath you take the police', 'every breath you take police'] },
    { n: 14, song: 'Come On Eileen', artist: 'Dexys Midnight Runners', year: 1982, videoId: 'cefdW5t30CI', startSec: 0,
      clues: ['A 1982 British hit with fiddles, starting slow and speeding up.', 'Kevin Rowland\'s band, famous for dungarees and headbands.', 'The singer begs a girl to come along, and the tempo races away. Three words.'],
      accepts: ['come on eileen', 'come on eilene', 'come on eileen dexys', 'come on eileen dexys midnight runners', 'come on eileen dexys midnight runners'] },
    { n: 15, song: 'Tainted Love', artist: 'Soft Cell', year: 1981, videoId: 'XZVpR3Pk-r8', startSec: 0,
      clues: ['A 1981 British synth-pop cover of an old Northern Soul song.', 'Marc Almond\'s electronic duo.', 'Sometimes it holds a lot of pain, and the singer has to run away. Two words, initials T.L.'],
      accepts: ['tainted love', 'tainted love soft cell'] },
    { n: 16, song: 'In the Air Tonight', artist: 'Phil Collins', year: 1981, videoId: 'cuHvKksNriE', startSec: 0,
      clues: ['A moody 1981 song that builds slowly over a drum machine.', 'The Genesis drummer\'s first solo hit.', 'Famous for one of the biggest drum fills in rock history. Four words.'],
      accepts: ['in the air tonight', 'in the air tonight phil collins', 'in air tonight'] },
    { n: 17, song: 'Running Up That Hill', artist: 'Kate Bush', year: 1985, videoId: 'HYwNM1t9ltI', startSec: 0,
      clues: ['A 1985 British art-pop song, given a huge new life by a Netflix series decades later.', 'From the album Hounds of Love.', 'The singer wants to make a deal with God and swap places with her lover. Four words.'],
      accepts: ['running up that hill', 'running up that hill a deal with god', 'running up that hill kate bush', 'running up hill'] },
    { n: 18, song: 'Don\'t You Want Me', artist: 'The Human League', year: 1981, videoId: 'eXXTWA82j18', startSec: 0,
      clues: ['A 1981 synth-pop hit told as an argument between a man and a woman.', 'A Sheffield band led by Phil Oakey.', 'The man reminds the woman that he picked her up and made her a star. Four words.'],
      accepts: ['dont you want me', 'do not you want me', 'dont you want me baby', 'dont you want me the human league', 'dont you want me human league'] },
    { n: 19, song: 'Down Under', artist: 'Men at Work', year: 1981, videoId: 'dbqfdC8xCRg', startSec: 0,
      clues: ['An early-80s new-wave hit with a cheeky flute riff.', 'Colin Hay\'s band from Melbourne.', 'Travelling in a fried-out Kombi, with a Vegemite sandwich. Two words.'],
      accepts: ['down under', 'down under men at work', 'land down under'] },
    { n: 20, song: 'Don\'t You (Forget About Me)', artist: 'Simple Minds', year: 1985, videoId: 'CdqoNKCCt7A', startSec: 0,
      clues: ['A 1985 song written for a classic American teen film.', 'Jim Kerr\'s Scottish band; the film is The Breakfast Club.', 'As the credits roll, the singer pleads not to be forgotten. Five words.'],
      accepts: ['dont you forget about me', 'dont you forget about me simple minds', 'do not you forget about me', 'forget about me'] },
    { n: 21, song: 'Another One Bites the Dust', artist: 'Queen', year: 1980, videoId: 'rY0WxgSXdEE', startSec: 0,
      clues: ['A 1980 rock song with a disco-style bassline, inspired by Chic.', 'Freddie Mercury and his legendary British band.', 'And another one gone, and another one gone. Five words.'],
      accepts: ['another one bites the dust', 'another one bites dust', 'another one bites the dust queen'] },
    { n: 22, song: 'Hungry Like the Wolf', artist: 'Duran Duran', year: 1982, videoId: 'A-H-0p5RKc8', startSec: 0,
      clues: ['A 1982 new-romantic hit that opens with jungle sounds and a howl.', 'Simon Le Bon\'s band from Birmingham.', 'In touch with the ground, on the hunt, like a wild animal. Four words.'],
      accepts: ['hungry like the wolf', 'hungry like wolf', 'hungry like the wolf duran duran'] },
    { n: 23, song: 'Everybody Wants to Rule the World', artist: 'Tears for Fears', year: 1985, videoId: 'i851svNezFw', startSec: 0,
      clues: ['A 1985 British pop song with a laid-back shuffle groove.', 'Roland Orzabal and Curt Smith.', 'Welcome to your life, there\'s no turning back. Six words.'],
      accepts: ['everybody wants to rule the world', 'everybody wants to rule the world tears for fears', 'everyone wants to rule the world'] },
    { n: 24, song: 'Money for Nothing', artist: 'Dire Straits', year: 1985, videoId: '2zXTaB_9JQg', startSec: 0,
      clues: ['A 1985 rock song whose video was one of the first computer-animated clips on MTV.', 'Mark Knopfler\'s British band, with a growling guitar intro.', 'The lyric jokes about getting chicks for free and easy cash for playing guitar. Three words.'],
      accepts: ['money for nothing', 'money for nothing dire straits'] },
    { n: 25, song: 'Karma Chameleon', artist: 'Culture Club', year: 1983, videoId: '-57Yd_abewQ', startSec: 0,
      clues: ['A colourful, bouncy British pop hit from 1983.', 'Boy George\'s band, from the album Colour by Numbers.', 'Loving would be easy if your colours were like my dreams, red gold and green. Two words.'],
      accepts: ['karma chameleon', 'karma chameleon culture club', 'karma cameleon'] },
    { n: 26, song: 'Wake Me Up Before You Go-Go', artist: 'Wham!', year: 1984, videoId: 'c5DGcQoBC9k', startSec: 0,
      clues: ['A 1984 British pop hit, with the band in Choose Life T-shirts.', 'George Michael and Andrew Ridgeley.', 'You take the grey skies out of his way, and he asks not to be left sleeping. Six words.'],
      accepts: ['wake me up before you go go', 'wake me up before you go-go', 'wake me up before you gogo', 'wake me up before you go go wham', 'wake me up before you go go wham!'] },
    { n: 27, song: 'Kids in America', artist: 'Kim Wilde', year: 1981, videoId: 'i5HDfxDW7Ck', startSec: 0,
      clues: ['A punchy British new-wave hit from 1981.', 'The daughter of 1960s singer Marty Wilde.', 'Looking out a dirty old window, outside the sun is shining. Three words.'],
      accepts: ['kids in america', 'kids in america kim wilde'] },
    { n: 28, song: 'Rebel Yell', artist: 'Billy Idol', year: 1983, videoId: 'ESIKf_wtLnM', startSec: 0,
      clues: ['A 1983 rock song with a sneering vocal and a howling cry.', 'A British punk-turned-rock star with spiky bleached hair.', 'More, more, more! The title is a famous battle cry. Two words, initials R.Y.'],
      accepts: ['rebel yell', 'rebel yell billy idol'] },
    { n: 29, song: 'Never Gonna Give You Up', artist: 'Rick Astley', year: 1987, videoId: '3BFTio5296w', startSec: 0,
      clues: ['A late-80s British dance-pop hit, later famous as an internet prank.', 'A red-haired singer from Newton-le-Willows, produced by Stock Aitken Waterman.', 'A promise to never let you down, run around or desert you. Five words.'],
      accepts: ['never gonna give you up', 'never going to give you up', 'never gonna give you up rick astley', 'rickroll', 'rick roll'] },
    { n: 30, song: 'I Wanna Dance with Somebody', artist: 'Whitney Houston', year: 1987, videoId: 'id2-K3daNRQ', startSec: 0,
      clues: ['A joyful late-80s dance-pop hit from one of the greatest voices of all time.', 'From her second album, simply titled Whitney.', 'She wants someone who loves her, to feel the heat with somebody. Five words.'],
      accepts: ['i wanna dance with somebody', 'i want to dance with somebody', 'i wanna dance with somebody who loves me', 'i wanna dance with somebody whitney houston', 'i want to dance with somebody who loves me', 'wanna dance with somebody'] }
  ];

  function norm(s) {
    let t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    t = t.replace(/&/g, ' and ').replace(/['\u2019\u2018\u0060]/g, '').replace(/\(([^)]*)\)/g, ' $1 ');
    t = t.replace(/[^a-z0-9]+/g, ' ');
    t = t.replace(/\b(19|20)\d\d\b/g, ' ');
    t = t.replace(/\bgonna\b/g, 'gonna').replace(/\blivin\b/g, 'livin').replace(/\bbelievin\b/g, 'believin');
    return t.split(' ').filter(function (w) { return w && w !== 'the' && w !== 'a'; }).join(' ');
  }

  const ALIASES = TRACKS.map(function (t) {
    return Array.from(new Set((t.accepts || []).concat([t.song]).map(norm).filter(Boolean)));
  });
  function aliasesFor(t) { const i = typeof t === 'number' ? t - 1 : TRACKS.indexOf(t); return ALIASES[i] || []; }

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
  function tol(alias) { return alias.length >= 14 ? 2 : alias.length >= 7 ? 1 : 0; }
  const PREFIX = /^(is it|its|it is|i think its|i think it is|i think|i reckon its|i reckon|maybe|answer|song|guess|could it be|must be|surely|thats|that is|ooh|oh)\s+/;
  const SUFFIX = /\s+(maybe|lol|innit|surely|song)$/;

  function matches(track, text) {
    if (!track) return false;
    const raw = String(text == null ? '' : text);
    if (!raw.trim() || raw.length > 120) return false;
    const msg = norm(raw);
    if (!msg) return false;
    const idx = track.n - 1;
    const mine = ALIASES[idx] || [];
    let stripped = msg;
    for (let k = 0; k < 3; k++) stripped = stripped.replace(PREFIX, '').replace(SUFFIX, '');
    // drop a trailing "by <artist>" so "africa by toto" still counts
    const art = norm(track.artist);
    if (art) { const re = new RegExp('\\s+by\\s+' + art.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'); stripped = stripped.replace(re, ''); }
    for (const al of mine) {
      if (msg === al || stripped === al) return true;
      const tl = tol(al);
      if (tl && lev(stripped, al) <= tl && !betterOther(idx, stripped, lev(stripped, al))) return true;
    }
    // song title said inside a short sentence: the longest title found must belong to this tune
    const words = msg.split(' ').length;
    const padded = ' ' + msg + ' ';
    let best = null;
    ALIASES.forEach(function (list, i) {
      list.forEach(function (al) {
        if (al.length <= 5) return; // tiny titles ("jump", "africa") must be the whole message
        if (padded.indexOf(' ' + al + ' ') >= 0 && words <= al.split(' ').length + 5) {
          if (!best || al.length > best.al.length) best = { i: i, al: al };
        }
      });
    });
    return !!(best && best.i === idx);
  }
  function betterOther(idx, s, d) {
    return ALIASES.some(function (list, i) { return i !== idx && list.some(function (al) { return lev(s, al) < d; }); });
  }

  function emptyState() {
    return { v: 1, phase: 'idle', n: 0, clueStage: 1, total: TRACKS.length, rounds: {}, scores: {}, seq: 0, openedAt: 0, revealedAt: 0, updatedAt: 0 };
  }
  function track(n) { return TRACKS[n - 1] || null; }
  function leaderboard(st, max) {
    const arr = Object.keys(st.scores || {}).map(function (u) { const s = st.scores[u]; return { user: u, name: s.name, pts: s.pts, hits: s.hits, at: s.at || 0 }; });
    arr.sort(function (a, b) { return b.pts - a.pts || b.hits - a.hits || a.at - b.at; });
    return max ? arr.slice(0, max) : arr;
  }
  function clone(st) { return JSON.parse(JSON.stringify(st)); }
  function bump(st, now) { st.seq = (st.seq || 0) + 1; st.updatedAt = now; return st; }
  function openTune(st, n, now) {
    st.n = n; st.phase = 'open'; st.clueStage = 1; st.openedAt = now; st.revealedAt = 0;
    if (!st.rounds[n]) st.rounds[n] = [];
    return st;
  }
  function stageOf(st) { const s = parseInt(st.clueStage, 10); return s === 2 || s === 3 ? s : 1; }

  function apply(prev, action, now) {
    now = now || Date.now();
    const st = clone(prev || emptyState());
    st.total = TRACKS.length;
    if (!st.rounds) st.rounds = {}; if (!st.scores) st.scores = {};
    const a = action || {};
    switch (a.type) {
      case 'start': return { ok: true, state: bump(openTune(st, 1, now), now) };
      case 'clue1': {
        if (st.phase === 'open' && st.n >= 1) { st.clueStage = 1; return { ok: true, state: bump(st, now) }; }
        return { ok: true, state: bump(openTune(st, st.n >= 1 ? st.n : 1, now), now) };
      }
      case 'clue2': case 'clue3': {
        const want = a.type === 'clue2' ? 2 : 3;
        if (!(st.n >= 1)) return { ok: false, reason: 'Press Start (Tune 1) first', state: prev };
        if (st.phase !== 'open') { st.phase = 'open'; if (!st.rounds[st.n]) st.rounds[st.n] = []; }
        st.clueStage = want;
        return { ok: true, state: bump(st, now) };
      }
      case 'next': {
        const n = st.n >= 1 ? st.n + 1 : 1;
        if (n > TRACKS.length) return { ok: false, reason: 'That was the last tune – show the leaderboard or end the quiz', state: prev };
        return { ok: true, state: bump(openTune(st, n, now), now) };
      }
      case 'prev': {
        if (st.n <= 1) return { ok: false, reason: 'Already on tune 1', state: prev };
        return { ok: true, state: bump(openTune(st, st.n - 1, now), now) };
      }
      case 'jump': {
        const n = parseInt(a.n, 10);
        if (!(n >= 1 && n <= TRACKS.length)) return { ok: false, reason: 'Pick a tune from 1 to ' + TRACKS.length, state: prev };
        return { ok: true, state: bump(openTune(st, n, now), now) };
      }
      case 'reveal': {
        if (!(st.n >= 1)) return { ok: false, reason: 'No tune on screen yet', state: prev };
        st.phase = 'revealed'; st.revealedAt = now;
        return { ok: true, state: bump(st, now) };
      }
      case 'leaderboard': st.phase = 'leaderboard'; return { ok: true, state: bump(st, now) };
      case 'end': st.phase = 'ended'; return { ok: true, state: bump(st, now) };
      case 'idle': st.phase = 'idle'; return { ok: true, state: bump(st, now) };
      case 'reset': case 'reset-scores': {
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
        const stage = stageOf(st);
        const pts = STAGE_PTS[stage];
        list.push({ u: user, name: name || user, pts: pts, stage: stage, t: now });
        const sc = st.scores[user] || (st.scores[user] = { name: name || user, pts: 0, hits: 0, at: 0 });
        sc.name = name || sc.name; sc.pts += pts; sc.hits += 1; sc.at = now;
        return { ok: true, accepted: true, correct: true, pts: pts, stage: stage, rank: list.length, state: bump(st, now) };
      }
      default: return { ok: false, reason: 'unknown action', state: prev };
    }
  }

  // What screens may see. Public (full=false): before Reveal, only the clues unlocked so far, and never
  // the song, artist, year, videoId, startSec or accepted answers.
  function pub(st, full) {
    st = st || emptyState();
    const t = track(st.n);
    const stage = stageOf(st);
    const o = {
      phase: st.phase, n: st.n, total: TRACKS.length, clueStage: stage, clipSec: CLIP_SEC[stage],
      seq: st.seq, updatedAt: st.updatedAt, openedAt: st.openedAt,
      correct: ((st.rounds || {})[st.n] || []).map(function (r) { return { name: r.name, pts: r.pts, stage: r.stage || 1 }; }),
      leaderboard: leaderboard(st, 10).map(function (r) { return { name: r.name, pts: r.pts, hits: r.hits }; }),
      players: Object.keys(st.scores || {}).length
    };
    if (t && (full || st.phase === 'revealed')) {
      o.clues = t.clues.slice();
      o.song = t.song; o.artist = t.artist; o.year = t.year;
    } else if (t && st.phase === 'open') {
      o.clues = t.clues.slice(0, stage);
    } else {
      o.clues = [];
    }
    if (full && t) {
      o.videoId = t.videoId; o.startSec = t.startSec || 0;
      o.answer = { song: t.song, artist: t.artist, year: t.year, clues: t.clues.slice(), accepts: aliasesFor(t), videoId: t.videoId, startSec: t.startSec || 0 };
    }
    return o;
  }

  return { STORE: STORE, CHANNEL: CHANNEL, STAGE_PTS: STAGE_PTS, CLIP_SEC: CLIP_SEC, TRACKS: TRACKS, norm: norm, matches: matches, aliasesFor: aliasesFor,
    emptyState: emptyState, apply: apply, pub: pub, leaderboard: leaderboard, track: track };
});
