// Oasis Radio · Buzz Quiz (shared game logic + 40-question bank).
// Used by buzz-quiz.html (overlay), buzz-quiz-control.html (control), and buzz-quiz.js (Bob server).
// To rename the whole game (e.g. to "Chuck the Bomb"), change GAME_TITLE below — every screen uses it.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisBuzzQuiz = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const GAME_TITLE = 'What The Hell Is That Song?';
  const CHANNEL = 'oasis-buzz-quiz';
  const STORE = 'oasisBuzzQuizState';

  const ROUNDS = [
    {
      id: 1,
      name: 'Fastest Finger',
      short: 'Fastest Finger',
      emoji: '⚡',
      accent: '#00b4ff',
      desc: 'Quickest right answer wins up to 1,000 pts (+250 fastest bonus)!',
      startQ: 1,
      endQ: 10,
      timerSec: 20
    },
    {
      id: 2,
      name: 'Point Stealer',
      short: 'Point Stealer',
      emoji: '🏴‍☠️',
      accent: '#ff3fb4',
      desc: 'Fastest right answer nicks 500 pts off the leader!',
      startQ: 11,
      endQ: 20,
      timerSec: 20
    },
    {
      id: 3,
      name: 'Chuck the Bomb',
      short: 'Chuck the Bomb',
      emoji: '💣',
      accent: '#ff8c00',
      desc: 'Answer right to chuck the bomb — holder at BOOM loses 500 pts!',
      startQ: 21,
      endQ: 30,
      timerSec: 0,
      fuseMinSec: 15,
      fuseMaxSec: 28
    },
    {
      id: 4,
      name: 'Final Countdown',
      short: 'Final Countdown',
      emoji: '⏳',
      accent: '#ffe600',
      desc: 'Points drain from 1,000 to 0 — answer right to lock in what is left!',
      startQ: 31,
      endQ: 40,
      timerSec: 20
    },
    {
      id: 5,
      name: 'Demon Round',
      short: 'Demon Round',
      emoji: '😈',
      accent: '#ff3b1f',
      desc: 'Songs played BACKWARDS! Type the song title in chat — first correct wins 1,500 pts!',
      startQ: 41,
      endQ: 45,
      timerSec: 30,
      typed: true
    }
  ];

  const DEMON_PROMPT = 'Name this song played BACKWARDS 😈';
  const DEMON_PTS = 1500;
  const AUDIO_BASE = 'https://bob.oasisradio.live/demon/';

  // 40 multiple-choice questions (10 per round), 40+ UK audience, balanced A/B/C/D answers.
  const QUESTIONS = [
    // ---- ROUND 1: FASTEST FINGER (1-10) ----
    { n: 1, round: 1, q: "In Only Fools and Horses, what is the name of Del Boy and Rodney's local pub?", options: { A: "The Queen Vic", B: "The Nag's Head", C: "The Rovers Return", D: "The Winchester Club" }, answer: 'B', fact: "The Nag's Head in Peckham was run by landlord Mike Fisher." },
    { n: 2, round: 1, q: "Which British rock band released the classic 1975 album A Night at the Opera?", options: { A: "Pink Floyd", B: "Led Zeppelin", C: "Queen", D: "Deep Purple" }, answer: 'C', fact: "It featured Bohemian Rhapsody and topped the UK Albums Chart." },
    { n: 3, round: 1, q: "Which 1985 film features a time-travelling DeLorean DMC-12?", options: { A: "Back to the Future", B: "Ghostbusters", C: "The Terminator", D: "Blade Runner" }, answer: 'A', fact: "Doc Brown needed 1.21 gigawatts and 88 miles per hour!" },
    { n: 4, round: 1, q: "On classic UK kids' TV, which yellow bear puppet was operated by Matthew Corbett?", options: { A: "Basil Brush", B: "Gordon the Gopher", C: "Orville the Duck", D: "Sooty" }, answer: 'D', fact: "Matthew Corbett took over Sooty from his father Harry in 1976." },
    { n: 5, round: 1, q: "What is the capital city of Australia?", options: { A: "Sydney", B: "Melbourne", C: "Canberra", D: "Brisbane" }, answer: 'C', fact: "Canberra was chosen as a compromise between Sydney and Melbourne." },
    { n: 6, round: 1, q: "Which classic BBC sitcom was set in the fictional seaside town of Walmington-on-Sea?", options: { A: "Dad's Army", B: "Hi-de-Hi!", C: "Fawlty Towers", D: "Keeping Up Appearances" }, answer: 'A', fact: "Don't panic! Captain Mainwaring led the Walmington-on-Sea Home Guard." },
    { n: 7, round: 1, q: "Which British synth-pop duo had UK number ones with West End Girls and It's a Sin?", options: { A: "Erasure", B: "Pet Shop Boys", C: "Soft Cell", D: "Tears for Fears" }, answer: 'B', fact: "Neil Tennant and Chris Lowe scored four UK number one singles." },
    { n: 8, round: 1, q: "In Jaws (1975), what is the name of Quint's shark-hunting boat?", options: { A: "The Nautilus", B: "The Pequod", C: "The Black Pearl", D: "The Orca" }, answer: 'D', fact: "You're gonna need a bigger boat!" },
    { n: 9, round: 1, q: "Which chocolate bar was famously renamed Snickers in the UK in 1990?", options: { A: "Opal Fruits", B: "Marathon", C: "Spira", D: "Topic" }, answer: 'B', fact: "Marathon became Snickers in 1990; Opal Fruits became Starburst in 1998." },
    { n: 10, round: 1, q: "Who hosted the classic 1980s UK darts game show Bullseye?", options: { A: "Les Dennis", B: "Bob Monkhouse", C: "Jim Bowen", D: "Bruce Forsyth" }, answer: 'C', fact: "Super, smashing, great! Look at what you could have won!" },

    // ---- ROUND 2: POINT STEALER (11-20) ----
    { n: 11, round: 2, q: "Who played the lead role of Axel Foley in Beverly Hills Cop (1984)?", options: { A: "Eddie Murphy", B: "Richard Pryor", C: "Danny Glover", D: "Wesley Snipes" }, answer: 'A', fact: "Harold Faltermeyer's Axel F became one of the 80s' biggest synth themes." },
    { n: 12, round: 2, q: "Which 1979 ABBA hit begins 'Half past twelve, and I'm watching the late show in my flat all alone'?", options: { A: "Dancing Queen", B: "Mamma Mia", C: "Knowing Me, Knowing You", D: "Gimme! Gimme! Gimme!" }, answer: 'D', fact: "Madonna later sampled its famous riff for Hung Up in 2005." },
    { n: 13, round: 2, q: "On 1980s quiz show Blockbusters, what did contestants famously ask host Bob Holness?", options: { A: "Give us a clue, Bob!", B: "Can I have a P, please, Bob?", C: "Spin the wheel, Bob!", D: "Phone a friend, Bob!" }, answer: 'B', fact: "Bob Holness hosted Blockbusters on ITV from 1983 to 1993." },
    { n: 14, round: 2, q: "Which planet in our solar system is known as the Red Planet?", options: { A: "Venus", B: "Jupiter", C: "Mars", D: "Saturn" }, answer: 'C', fact: "Iron oxide dust on its surface gives Mars its rusty red colour." },
    { n: 15, round: 2, q: "Who had a massive 1984 UK number one single with Two Tribes?", options: { A: "Frankie Goes to Hollywood", B: "Duran Duran", C: "Spandau Ballet", D: "Ultravox" }, answer: 'A', fact: "It spent nine consecutive weeks at number one in the UK!" },
    { n: 16, round: 2, q: "In Fawlty Towers, what nationality is the hapless waiter Manuel?", options: { A: "Italian", B: "Greek", C: "Portuguese", D: "Spanish" }, answer: 'D', fact: "He's from Barcelona! Played brilliantly by Andrew Sachs." },
    { n: 17, round: 2, q: "Which iconic 1980s home computer was created by Sir Clive Sinclair?", options: { A: "Commodore 64", B: "ZX Spectrum", C: "BBC Micro", D: "Amstrad CPC" }, answer: 'B', fact: "Launched in 1982 with its famous rubber keys and cassette tapes!" },
    { n: 18, round: 2, q: "Which 1994 film stars John Travolta and Samuel L. Jackson as hitmen Vincent and Jules?", options: { A: "Goodfellas", B: "Reservoir Dogs", C: "Pulp Fiction", D: "Heat" }, answer: 'C', fact: "Directed by Quentin Tarantino, it won the Palme d'Or at Cannes." },
    { n: 19, round: 2, q: "How many players are on a standard rugby union team on the pitch at kick-off?", options: { A: "15", B: "13", C: "11", D: "17" }, answer: 'A', fact: "Rugby union has 15 players per side; rugby league has 13." },
    { n: 20, round: 2, q: "Which British comedy legend created Cupid Stunt and Sid Snot?", options: { A: "Benny Hill", B: "Les Dawson", C: "Dick Emery", D: "Kenny Everett" }, answer: 'D', fact: "All done in the best possible taste!" },

    // ---- ROUND 3: CHUCK THE BOMB (21-30) ----
    { n: 21, round: 3, q: "Which 1986 Tom Cruise film features Kenny Loggins' hit Danger Zone?", options: { A: "Cocktail", B: "Top Gun", C: "Days of Thunder", D: "Rain Man" }, answer: 'B', fact: "Tom Cruise starred as naval aviator Pete 'Maverick' Mitchell." },
    { n: 22, round: 3, q: "Which band released the 1995 Britpop classic (What's the Story) Morning Glory?", options: { A: "Pulp", B: "Suede", C: "Oasis", D: "The Verve" }, answer: 'C', fact: "One of the biggest-selling albums in UK chart history." },
    { n: 23, round: 3, q: "What is the chemical symbol for gold?", options: { A: "Au", B: "Ag", C: "Go", D: "Gd" }, answer: 'A', fact: "From the Latin word 'aurum'. Ag is silver!" },
    { n: 24, round: 3, q: "In The A-Team, which character famously refused to get on a plane?", options: { A: "Hannibal Smith", B: "Faceman Peck", C: "Howling Mad Murdock", D: "B.A. Baracus" }, answer: 'D', fact: "I ain't gettin' on no plane, fool! Played by Mr. T." },
    { n: 25, round: 3, q: "Which British singer released the 1984 UK number one album Alf, featuring Love Resurrection?", options: { A: "Annie Lennox", B: "Alison Moyet", C: "Siouxsie Sioux", D: "Toyah Willcox" }, answer: 'B', fact: "Alison Moyet went solo after Yazoo and topped the UK album chart." },
    { n: 26, round: 3, q: "Which classic board game features Mayfair, Park Lane and Old Kent Road?", options: { A: "Cluedo", B: "Risk", C: "Monopoly", D: "The Game of Life" }, answer: 'C', fact: "The standard UK Monopoly board is based on London streets." },
    { n: 27, round: 3, q: "Who played Indiana Jones in Raiders of the Lost Ark (1981)?", options: { A: "Harrison Ford", B: "Kurt Russell", C: "Tom Selleck", D: "Mel Gibson" }, answer: 'A', fact: "Tom Selleck was offered the part first but was tied to Magnum, P.I.!" },
    { n: 28, round: 3, q: "Which UK soap opera is set in the fictional East London borough of Walford?", options: { A: "Coronation Street", B: "Emmerdale", C: "Brookside", D: "EastEnders" }, answer: 'D', fact: "EastEnders first aired on BBC One on 19 February 1985." },
    { n: 29, round: 3, q: "Which 1970s disco group had smash hits with Y.M.C.A. and In the Navy?", options: { A: "Boney M.", B: "Village People", C: "Chic", D: "KC and the Sunshine Band" }, answer: 'B', fact: "Y.M.C.A. hit UK number one in January 1979." },
    { n: 30, round: 3, q: "In snooker, how many points is the pink ball worth?", options: { A: "4", B: "5", C: "6", D: "7" }, answer: 'C', fact: "Yellow 2, green 3, brown 4, blue 5, pink 6, black 7!" },

    // ---- ROUND 4: FINAL COUNTDOWN (31-40) ----
    { n: 31, round: 4, q: "Which 1982 Michael Jackson album is the best-selling album of all time?", options: { A: "Thriller", B: "Off the Wall", C: "Bad", D: "Dangerous" }, answer: 'A', fact: "Produced by Quincy Jones, Thriller won a record eight Grammys." },
    { n: 32, round: 4, q: "Who was the original presenter of The Crystal Maze on Channel 4 in 1990?", options: { A: "Ed Tudor-Pole", B: "Richard Ayoade", C: "Stephen Merchant", D: "Richard O'Brien" }, answer: 'D', fact: "Richard O'Brien also wrote The Rocky Horror Show!" },
    { n: 33, round: 4, q: "Which 1987 film features the line 'Nobody puts Baby in a corner'?", options: { A: "Flashdance", B: "Dirty Dancing", C: "Footloose", D: "Grease" }, answer: 'B', fact: "Spoken by Patrick Swayze as Johnny Castle." },
    { n: 34, round: 4, q: "Which band's 1977 album Rumours includes Go Your Own Way and The Chain?", options: { A: "Eagles", B: "Dire Straits", C: "Fleetwood Mac", D: "Supertramp" }, answer: 'C', fact: "The Chain famously became the BBC's Formula 1 theme tune!" },
    { n: 35, round: 4, q: "What is the largest ocean on Earth?", options: { A: "Pacific Ocean", B: "Atlantic Ocean", C: "Indian Ocean", D: "Southern Ocean" }, answer: 'A', fact: "The Pacific covers more than 30% of the Earth's surface." },
    { n: 36, round: 4, q: "In Blackadder, what is the name of Edmund Blackadder's dim-witted servant?", options: { A: "Percy", B: "George", C: "Melchett", D: "Baldrick" }, answer: 'D', fact: "Played by Tony Robinson — he always had a cunning plan!" },
    { n: 37, round: 4, q: "Which 1980s British band had hits with Baggy Trousers, House of Fun and Our House?", options: { A: "The Specials", B: "Madness", C: "Bad Manners", D: "The Beat" }, answer: 'B', fact: "Fronted by Suggs, they were famously dubbed the Nutty Boys." },
    { n: 38, round: 4, q: "In Star Wars (1977), what is the name of Han Solo's spaceship?", options: { A: "USS Enterprise", B: "Slave I", C: "Millennium Falcon", D: "Nostromo" }, answer: 'C', fact: "It made the Kessel Run in less than twelve parsecs!" },
    { n: 39, round: 4, q: "Which British legend released the 1971 album Hunky Dory, featuring Life on Mars?", options: { A: "David Bowie", B: "Elton John", C: "Marc Bolan", D: "Bryan Ferry" }, answer: 'A', fact: "Life on Mars? became one of Bowie's most beloved classics." },
    { n: 40, round: 4, q: "Which 1980s TV series starred David Hasselhoff and a talking car called KITT?", options: { A: "Miami Vice", B: "Airwolf", C: "Street Hawk", D: "Knight Rider" }, answer: 'D', fact: "KITT stood for Knight Industries Two Thousand!" },

    // ---- ROUND 5: DEMON ROUND (41-45) — songs played BACKWARDS, viewers TYPE the song title ----
    { n: 41, round: 5, typed: true, q: DEMON_PROMPT, song: "Stairway to Heaven", artist: "Led Zeppelin", accepts: ["stairway to heaven", "stairway to heven", "stairway to heavan", "stairway"], fact: "Led Zeppelin, 1971. The most famous backmasking legend in rock!" },
    { n: 42, round: 5, typed: true, q: DEMON_PROMPT, song: "Another One Bites the Dust", artist: "Queen", accepts: ["another one bites the dust", "another one bites dust", "bites the dust", "another 1 bites the dust"], fact: "Queen, 1980. The other famous backmasking legend!" },
    { n: 43, round: 5, typed: true, q: DEMON_PROMPT, song: "Highway to Hell", artist: "AC/DC", accepts: ["highway to hell", "highway to the hell", "hiway to hell", "highway 2 hell"], fact: "AC/DC, 1979. From the album Highway to Hell." },
    { n: 44, round: 5, typed: true, q: DEMON_PROMPT, song: "Hotel California", artist: "Eagles", accepts: ["hotel california", "hotel californication", "hotel califonia", "hotel cali"], fact: "Eagles, 1976. You can check out any time you like, but you can never leave!" },
    { n: 45, round: 5, typed: true, q: DEMON_PROMPT, song: "Bohemian Rhapsody", artist: "Queen", accepts: ["bohemian rhapsody", "bohemian rapsody", "bohemian rhapshody", "bohemian", "bo rap"], fact: "Queen, 1975. Six minutes of pure opera-rock genius." }
  ];

  function question(n) {
    const idx = parseInt(n, 10);
    return QUESTIONS.find(function (q) { return q.n === idx; }) || null;
  }

  function roundOf(id) {
    const idx = parseInt(id, 10);
    return ROUNDS.find(function (r) { return r.id === idx; }) || ROUNDS[0];
  }

  // Accept single letter A, B, C, or D (any case), optionally with spaces, punctuation, or emojis.
  // Rejects multi-letter words ("abba", "a or b", "answer a", "1a").
  const CHOICE_RE = /^[\s\p{P}\p{S}\u{FE0F}\u{200D}]*([a-dA-D])[\s\p{P}\p{S}\u{FE0F}\u{200D}]*$/u;
  function parseChoice(text) {
    if (text == null) return null;
    const s = String(text).trim();
    if (!s || s.length > 32) return null;
    const m = CHOICE_RE.exec(s);
    return m ? m[1].toUpperCase() : null;
  }


  function normTitle(s) {
    let t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    t = t.replace(/&/g, ' and ').replace(/[\u2019\u2018']/g, '').replace(/\(([^)]*)\)/g, ' $1 ');
    t = t.replace(/[^a-z0-9]+/g, ' ');
    t = t.replace(/\b(19|20)\d\d\b/g, ' ');
    return t.split(' ').filter(function (w) { return w && w !== 'the' && w !== 'a'; }).join(' ');
  }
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
  const T_PREFIX = /^(is it|its|it is|i think its|i think it is|i think|i reckon its|i reckon|maybe|answer|song|guess|could it be|must be|surely|thats|that is|ooh|oh)\s+/;
  const T_SUFFIX = /\s+(maybe|lol|innit|surely|song)$/;
  const DEMON_QS = QUESTIONS.filter(function (q) { return q.round === 5; });
  const DEMON_ALIASES = DEMON_QS.map(function (q) {
    return Array.from(new Set((q.accepts || []).concat([q.song]).map(normTitle).filter(Boolean)));
  });
  const ARTIST_ONLY = ['led zeppelin', 'zeppelin', 'led zep', 'queen', 'ac dc', 'acdc', 'eagles'].map(normTitle);
  function demonIndex(q) { return DEMON_QS.indexOf(q); }
  function betterOtherDemon(idx, str, d) {
    return DEMON_ALIASES.some(function (list, i) { return i !== idx && list.some(function (al) { return lev(str, al) < d; }); });
  }
  // True if the chat text names this Demon Round song. Artist-only answers never count.
  function matchesTitle(q, text) {
    if (!q || q.round !== 5) return false;
    const raw = String(text == null ? '' : text);
    if (!raw.trim() || raw.length > 120) return false;
    const msg = normTitle(raw);
    if (!msg) return false;
    if (ARTIST_ONLY.indexOf(msg) >= 0) return false;
    const idx = demonIndex(q);
    const mine = DEMON_ALIASES[idx] || [];
    let stripped = msg;
    for (let k = 0; k < 3; k++) stripped = stripped.replace(T_PREFIX, '').replace(T_SUFFIX, '');
    const art = normTitle(q.artist);
    if (art) {
      const esc = art.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      stripped = stripped.replace(new RegExp('\\s+by\\s+' + esc + '$'), '');
      stripped = stripped.replace(new RegExp('^' + esc + '\\s+'), '');
    }
    if (ARTIST_ONLY.indexOf(stripped) >= 0) return false;
    for (const al of mine) {
      if (msg === al || stripped === al) return true;
      const tl = tol(al);
      if (tl && lev(stripped, al) <= tl && !betterOtherDemon(idx, stripped, lev(stripped, al))) return true;
    }
    const words = msg.split(' ').length;
    const padded = ' ' + msg + ' ';
    let best = null;
    DEMON_ALIASES.forEach(function (list, i) {
      list.forEach(function (al) {
        if (al.length <= 5) return;
        if (padded.indexOf(' ' + al + ' ') >= 0 && words <= al.split(' ').length + 5) {
          if (!best || al.length > best.al.length) best = { i: i, al: al };
        }
      });
    });
    return !!(best && best.i === idx);
  }

  function emptyBomb() {
    return {
      holderId: null,
      holderName: '',
      exploded: false,
      victimId: null,
      victimName: '',
      lostPts: 0,
      passes: 0,
      lastPass: null
    };
  }

  function emptyState() {
    return {
      phase: 'idle',
      n: 0,
      round: 0,
      seq: 0,
      updatedAt: 0,
      openedAt: 0,
      timerRunning: false,
      timerExpired: false,
      timerStartedAt: 0,
      timerEndsAt: 0,
      timerDurationMs: 0,
      answers: {},
      scores: {},
      lastReveal: null,
      bomb: emptyBomb(),
      audio: null
    };
  }

  function clone(s) {
    return JSON.parse(JSON.stringify(s));
  }

  function leaderboardOf(scores) {
    return Object.values(scores || {})
      .filter(function (p) { return p && (p.pts > 0 || p.hits > 0); })
      .sort(function (a, b) {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.hits !== a.hits) return b.hits - a.hits;
        return String(a.name || '').localeCompare(String(b.name || ''));
      })
      .map(function (p) {
        return { id: p.id, name: p.name, pts: p.pts, hits: p.hits || 0 };
      });
  }

  function countsOf(answers) {
    const c = { A: 0, B: 0, C: 0, D: 0 };
    Object.values(answers || {}).forEach(function (a) {
      if (a && c[a.choice] != null) c[a.choice]++;
    });
    return c;
  }

  function openQuestion(S, n, now, rand) {
    const q = question(n);
    if (!q) return null;
    const r = roundOf(q.round);
    S.phase = 'open';
    S.n = q.n;
    S.round = q.round;
    S.openedAt = now;
    S.timerRunning = false;
    S.timerExpired = false;
    S.timerStartedAt = 0;
    S.timerEndsAt = 0;
    S.timerDurationMs = (r.timerSec || 20) * 1000;
    S.answers = {};
    S.lastReveal = null;
    if (S.audio && S.audio.cmd !== 'stop') S.audio = { id: (S.audio.id || 0) + 1, cmd: 'stop', n: q.n, at: now };

    if (q.round === 3) {
      // Carry forward existing bomb holder if they are still on the board, else pick a random known player
      const known = Object.values(S.scores || {});
      let holderId = S.bomb && S.bomb.holderId && S.scores[S.bomb.holderId] ? S.bomb.holderId : null;
      let holderName = holderId ? S.scores[holderId].name : '';
      if (!holderId && known.length > 0) {
        const pick = known[Math.floor((rand ? rand() : Math.random()) * known.length)];
        holderId = pick.id;
        holderName = pick.name;
      }
      S.bomb = {
        holderId: holderId,
        holderName: holderName,
        exploded: false,
        victimId: null,
        victimName: '',
        lostPts: 0,
        passes: 0,
        lastPass: null
      };
    } else {
      S.bomb = emptyBomb();
    }
    return S;
  }

  function apply(state, action, now, rand) {
    const t = typeof now === 'number' ? now : Date.now();
    const rng = typeof rand === 'function' ? rand : Math.random;
    const S = clone(state || emptyState());
    const type = action && action.type;

    if (type === 'idle') {
      S.phase = 'idle';
      S.timerRunning = false;
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'reset') {
      const fresh = emptyState();
      fresh.seq = (S.seq || 0) + 1;
      fresh.updatedAt = t;
      return { ok: true, state: fresh };
    }

    if (type === 'start') {
      openQuestion(S, 1, t, rng);
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'round-intro') {
      const r = roundOf(action.round || S.round || 1);
      S.phase = 'round-intro';
      S.round = r.id;
      S.n = r.startQ - 1;
      S.timerRunning = false;
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'start-round') {
      const r = roundOf(action.round || 1);
      openQuestion(S, r.startQ, t, rng);
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'next') {
      const nextN = S.n ? S.n + 1 : 1;
      if (nextN > QUESTIONS.length) {
        S.phase = 'ended';
        S.timerRunning = false;
        S.seq++; S.updatedAt = t;
        return { ok: true, state: S };
      }
      openQuestion(S, nextN, t, rng);
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'prev') {
      const prevN = Math.max(1, (S.n || 1) - 1);
      openQuestion(S, prevN, t, rng);
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'replay') {
      const curN = Math.max(1, Math.min(QUESTIONS.length, S.n || 1));
      openQuestion(S, curN, t, rng);
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'jump') {
      const target = parseInt(action.n, 10);
      if (!question(target)) return { ok: false, reason: 'invalid question', state: S };
      openQuestion(S, target, t, rng);
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'start-timer') {
      if (S.phase !== 'open') return { ok: false, reason: 'question not open', state: S };
      if (S.round === 3 && S.bomb && S.bomb.exploded) return { ok: false, reason: 'bomb already exploded', state: S };
      const r = roundOf(S.round);
      let durMs;
      if (S.round === 3) {
        const customSec = action.fuseSec != null ? Number(action.fuseSec) : null;
        const sec = (customSec && customSec > 0)
          ? customSec
          : (r.fuseMinSec + Math.floor(rng() * (r.fuseMaxSec - r.fuseMinSec + 1)));
        durMs = Math.round(sec * 1000);
      } else {
        durMs = (action.sec ? Number(action.sec) : (r.timerSec || 20)) * 1000;
      }
      S.timerRunning = true;
      S.timerExpired = false;
      S.timerStartedAt = t;
      S.timerEndsAt = t + durMs;
      S.timerDurationMs = durMs;
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'tick') {
      if (S.phase !== 'open' || !S.timerRunning) return { ok: true, changed: false, state: S };
      if (t < S.timerEndsAt) return { ok: true, changed: false, state: S };
      S.timerRunning = false;
      S.timerExpired = true;
      let event = 'timeup';
      if (S.round === 3 && S.bomb && !S.bomb.exploded) {
        S.bomb.exploded = true;
        event = 'boom';
        if (S.bomb.holderId) {
          const vId = S.bomb.holderId;
          const vName = S.bomb.holderName || (S.scores[vId] && S.scores[vId].name) || vId;
          if (!S.scores[vId]) S.scores[vId] = { id: vId, name: vName, pts: 0, hits: 0 };
          const lost = Math.min(500, S.scores[vId].pts);
          S.scores[vId].pts = Math.max(0, S.scores[vId].pts - lost);
          S.bomb.victimId = vId;
          S.bomb.victimName = vName;
          S.bomb.lostPts = lost;
        }
      }
      S.seq++; S.updatedAt = t;
      return { ok: true, changed: true, event: event, state: S };
    }

    if (type === 'chat') {
      if (S.phase !== 'open') return { ok: true, accepted: false, reason: 'closed', state: S };
      if (S.timerExpired && S.round !== 5) return { ok: true, accepted: false, reason: 'timeup', state: S };
      if (S.round === 3 && S.bomb && S.bomb.exploded) return { ok: true, accepted: false, reason: 'exploded', state: S };

      if (S.round === 5) {
        const dq = question(S.n);
        if (!dq) return { ok: true, accepted: false, reason: 'no-question', state: S };
        const text = String(action.text == null ? '' : action.text).trim();
        if (!text) return { ok: true, accepted: false, reason: 'empty', state: S };
        const did = String(action.user || '').trim();
        if (!did) return { ok: true, accepted: false, reason: 'no-user', state: S };
        const dname = String(action.name || did).replace(/[<>]/g, '').slice(0, 40);
        const right = matchesTitle(dq, text);
        const prev = S.answers[did];
        if (prev && (prev.correct || !right)) return { ok: true, accepted: false, reason: 'already-answered', state: S };
        // Guess text is deliberately NOT stored: only the name and whether it was right.
        if (prev) {
          prev.correct = true;
          prev.correctAt = t;
        } else {
          S.answers[did] = { id: did, name: dname, at: t, elapsedMs: 0, correct: right, correctAt: right ? t : 0, pts: 0, order: Object.keys(S.answers).length };
        }
        if (!Array.isArray(S.enteredIds)) S.enteredIds = Object.keys(S.scores || {});
        if (S.enteredIds.indexOf(did) === -1) S.enteredIds.push(did);
        S.seq++; S.updatedAt = t;
        return { ok: true, accepted: true, state: S };
      }

      const choice = parseChoice(action.text);
      if (!choice) return { ok: true, accepted: false, reason: 'not-a-choice', state: S };

      const id = String(action.user || '').trim();
      if (!id) return { ok: true, accepted: false, reason: 'no-user', state: S };
      const name = String(action.name || id).slice(0, 40);

      if (S.answers[id]) return { ok: true, accepted: false, reason: 'already-answered', state: S };

      const q = question(S.n);
      if (!q) return { ok: true, accepted: false, reason: 'no-question', state: S };

      const elapsedMs = S.timerRunning ? Math.max(0, t - S.timerStartedAt) : 0;
      const isCorrect = choice === q.answer;
      S.answers[id] = { id: id, name: name, choice: choice, at: t, elapsedMs: elapsedMs, correct: isCorrect, pts: 0, order: Object.keys(S.answers).length };
      if (!Array.isArray(S.enteredIds)) {
        S.enteredIds = Object.keys(S.scores || {});
      }
      if (S.enteredIds.indexOf(id) === -1) S.enteredIds.push(id);

      let bombPassed = false;
      if (S.round === 3 && S.bomb && !S.bomb.exploded) {
        if (isCorrect) {
          // Chuck the bomb!
          if (!S.bomb.holderId) {
            // Nobody held it yet; assign to this player so the bomb is live
            S.bomb.holderId = id;
            S.bomb.holderName = name;
          } else if (S.bomb.holderId !== id) {
            // Bomb chucked from current holder to this next correct answerer
            const fromName = S.bomb.holderName;
            S.bomb.holderId = id;
            S.bomb.holderName = name;
            S.bomb.passes = (S.bomb.passes || 0) + 1;
            S.bomb.lastPass = { from: fromName, to: name, at: t };
            bombPassed = true;
          } else {
            // The current holder answered right — chuck to a random other player!
            const others = {};
            Object.values(S.scores || {}).forEach(function (p) { if (p && p.id !== id) others[p.id] = p; });
            Object.values(S.answers || {}).forEach(function (a) { if (a && a.id !== id) others[a.id] = { id: a.id, name: a.name }; });
            const pool = Object.values(others);
            if (pool.length > 0) {
              const target = pool[Math.floor(rng() * pool.length)];
              const fromName = S.bomb.holderName;
              S.bomb.holderId = target.id;
              S.bomb.holderName = target.name;
              S.bomb.passes = (S.bomb.passes || 0) + 1;
              S.bomb.lastPass = { from: fromName, to: target.name, at: t };
              bombPassed = true;
            }
          }
        } else if (!S.bomb.holderId) {
          // Wrong answer when nobody held the bomb yet — you caught it!
          S.bomb.holderId = id;
          S.bomb.holderName = name;
        }
      }

      S.seq++; S.updatedAt = t;
      return { ok: true, accepted: true, choice: choice, bombPassed: bombPassed, state: S };
    }

    if (type === 'reveal') {
      if (S.phase === 'revealed') return { ok: true, state: S };
      if (S.phase !== 'open') return { ok: false, reason: 'nothing to reveal', state: S };
      const q = question(S.n);
      if (!q) return { ok: false, reason: 'no question', state: S };

      S.timerRunning = false;
      const allAns = Object.values(S.answers || {});
      const correctAns = allAns.filter(function (a) { return a.correct; }).sort(function (a, b) { return a.at - b.at; });
      const dur = S.timerDurationMs || 20000;

      let fastest = null;
      let steal = null;
      const winners = [];

      function ensurePlayer(id, name) {
        if (!S.scores[id]) S.scores[id] = { id: id, name: name, pts: 0, hits: 0 };
        else S.scores[id].name = name;
        return S.scores[id];
      }

      if (S.round === 5) {
        // Demon Round: only the FIRST correct typed answer wins 1,500.
        const typedCorrect = allAns.filter(function (a) { return a.correct; })
          .sort(function (a, b) { return (a.correctAt || a.at) - (b.correctAt || b.at); });
        if (typedCorrect.length) {
          const w = typedCorrect[0];
          w.pts = DEMON_PTS;
          const p = ensurePlayer(w.id, w.name);
          p.pts += DEMON_PTS;
          p.hits += 1;
          fastest = { id: w.id, name: w.name, pts: DEMON_PTS };
          winners.push({ id: w.id, name: w.name, pts: DEMON_PTS, fastest: true });
        }
      } else if (S.round === 1) {
        // Fastest Finger: 1000 down to 100 over timer + 250 bonus to single fastest
        correctAns.forEach(function (a, idx) {
          const frac = Math.max(0, Math.min(1, 1 - (a.elapsedMs / dur)));
          let pts = Math.round(100 + 900 * frac);
          const isFastest = idx === 0;
          if (isFastest) pts += 250;
          a.pts = pts;
          const p = ensurePlayer(a.id, a.name);
          p.pts += pts;
          p.hits += 1;
          if (isFastest) fastest = { id: a.id, name: a.name, pts: pts, bonus: 250 };
          winners.push({ id: a.id, name: a.name, pts: pts, fastest: isFastest });
        });
      } else if (S.round === 2) {
        // Point Stealer: +200 for every correct answer, fastest steals 500 from leader (or random other player with pts > 0)
        correctAns.forEach(function (a, idx) {
          const pts = 200;
          a.pts = pts;
          const p = ensurePlayer(a.id, a.name);
          p.pts += pts;
          p.hits += 1;
          winners.push({ id: a.id, name: a.name, pts: pts, fastest: idx === 0 });
        });
        if (correctAns.length > 0) {
          const thief = correctAns[0];
          fastest = { id: thief.id, name: thief.name, pts: 200 };
          const lb = leaderboardOf(S.scores);
          const leader = lb.find(function (p) { return p.pts > 0; });
          let victim = null;
          if (leader && leader.id !== thief.id) {
            victim = S.scores[leader.id];
          } else {
            const others = lb.filter(function (p) { return p.id !== thief.id && p.pts > 0; });
            if (others.length > 0) {
              const pick = others[Math.floor(rng() * others.length)];
              victim = S.scores[pick.id];
            }
          }
          if (victim && victim.pts > 0) {
            const amount = Math.min(500, victim.pts);
            victim.pts -= amount;
            S.scores[thief.id].pts += amount;
            winners[0].pts += amount;
            winners[0].stole = amount;
            steal = { thiefId: thief.id, thiefName: thief.name, victimId: victim.id, victimName: victim.name, amount: amount };
          }
        }
      } else if (S.round === 3) {
        // Chuck the Bomb: +200 for every correct answer; boom victim already lost 500 on BOOM
        correctAns.forEach(function (a, idx) {
          const pts = 200;
          a.pts = pts;
          const p = ensurePlayer(a.id, a.name);
          p.pts += pts;
          p.hits += 1;
          winners.push({ id: a.id, name: a.name, pts: pts, fastest: idx === 0 });
        });
      } else if (S.round === 4) {
        // Final Countdown: points drain from 1000 to 0 over timer; correct locks in what's left; wrong/none = 0
        correctAns.forEach(function (a, idx) {
          const frac = Math.max(0, Math.min(1, 1 - (a.elapsedMs / dur)));
          const pts = Math.max(50, Math.round(1000 * frac));
          a.pts = pts;
          const p = ensurePlayer(a.id, a.name);
          p.pts += pts;
          p.hits += 1;
          if (idx === 0) fastest = { id: a.id, name: a.name, pts: pts };
          winners.push({ id: a.id, name: a.name, pts: pts, fastest: idx === 0 });
        });
      }

      const boom = (S.round === 3 && S.bomb && S.bomb.exploded)
        ? { victimId: S.bomb.victimId, victimName: S.bomb.victimName, lostPts: S.bomb.lostPts, passes: S.bomb.passes }
        : null;

      S.lastReveal = {
        correctLetter: q.round === 5 ? '' : q.answer,
        correctText: q.round === 5 ? q.song : q.options[q.answer],
        fact: q.fact || '',
        winners: winners,
        fastest: fastest,
        steal: steal,
        boom: boom,
        counts: countsOf(S.answers)
      };
      if (q.round === 5) S.lastReveal.artist = q.artist;
      S.phase = 'revealed';
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'leaderboard') {
      S.phase = 'leaderboard';
      S.timerRunning = false;
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'end') {
      S.phase = 'ended';
      S.timerRunning = false;
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    if (type === 'audio') {
      const cmd = String(action.cmd || '');
      if (S.round !== 5 || !question(S.n)) return { ok: false, reason: 'audio is only for the Demon Round', state: S };
      if (cmd !== 'back' && cmd !== 'forward' && cmd !== 'stop') return { ok: false, reason: 'unknown audio command', state: S };
      if (cmd === 'back' && S.phase !== 'open') return { ok: false, reason: 'backwards audio plays while the question is open', state: S };
      if (cmd === 'forward' && S.phase !== 'revealed') return { ok: false, reason: 'forwards audio only after Reveal', state: S };
      const prevId = S.audio && S.audio.id ? S.audio.id : 0;
      S.audio = { id: prevId + 1, cmd: cmd, n: S.n, at: t };
      S.seq++; S.updatedAt = t;
      return { ok: true, state: S };
    }

    return { ok: false, reason: 'unknown action', state: S };
  }

  // Public vs Host projection.
  // STRICT RULE: When full === false and phase !== 'revealed', NEVER expose the correct answer, fact, or A/B/C/D counts!
  function pub(state, full) {
    const S = state || emptyState();
    const q = S.n ? question(S.n) : null;
    const r = S.round ? roundOf(S.round) : null;
    const lb = leaderboardOf(S.scores);
    const revealed = S.phase === 'revealed';
    const isBomb = S.round === 3;

    const out = {
      gameTitle: GAME_TITLE,
      phase: S.phase,
      n: S.n || 0,
      total: QUESTIONS.length,
      round: S.round || 0,
      roundName: r ? r.name : '',
      roundEmoji: r ? r.emoji : '',
      roundDesc: r ? r.desc : '',
      roundAccent: r ? r.accent : '#00b4ff',
      roundQ: (q && r) ? (q.n - r.startQ + 1) : 0,
      roundTotal: r ? (r.endQ - r.startQ + 1) : 10,
      seq: S.seq || 0,
      updatedAt: S.updatedAt || 0,
      openedAt: S.openedAt || 0,
      question: q ? q.q : '',
      options: q ? (q.options || null) : null,
      typed: !!(q && q.round === 5),
      timerRunning: !!S.timerRunning,
      timerExpired: !!S.timerExpired,
      timerStartedAt: S.timerStartedAt || 0,
      // Hide exact fuse end time from public on Chuck the Bomb!
      timerEndsAt: (isBomb && !full) ? 0 : (S.timerEndsAt || 0),
      timerDurationMs: (isBomb && !full) ? 0 : (S.timerDurationMs || 0),
      fuseHidden: isBomb,
      answerCount: Object.keys(S.answers || {}).length,
      leaderboard: lb.slice(0, 10),
      players: lb.length,
      bomb: isBomb ? {
        holderName: (S.bomb && S.bomb.holderName) || '',
        exploded: !!(S.bomb && S.bomb.exploded),
        victimName: (S.bomb && S.bomb.victimName) || '',
        lostPts: (S.bomb && S.bomb.lostPts) || 0,
        passes: (S.bomb && S.bomb.passes) || 0,
        lastPass: (S.bomb && S.bomb.lastPass) || null
      } : null
    };

    // Public, pre-Reveal participant strip: display names only, in answer order.
    if (S.phase === 'open') {
      const ordered = Object.values(S.answers || {}).map(function (a, i) { return { a: a, i: i }; });
      ordered.sort(function (x, y) {
        const xo = typeof x.a.order === 'number' ? x.a.order : x.i;
        const yo = typeof y.a.order === 'number' ? y.a.order : y.i;
        return xo - yo;
      });
      out.lockedInNames = ordered.slice(-12).map(function (x) { return String(x.a.name || ''); });
      out.lockedInMore = Math.max(0, ordered.length - out.lockedInNames.length);
      const entered = new Set(Array.isArray(S.enteredIds) ? S.enteredIds : Object.keys(S.scores || {}));
      Object.keys(S.answers || {}).forEach(function (id) { entered.add(id); });
      out.gamePlayers = entered.size;
    }

    // Demon Round audio: backwards clip while open; forwards clip only once revealed.
    if (S.round === 5 && q) {
      const k = q.n - 40;
      if (S.phase === 'open') out.audioBack = AUDIO_BASE + 'demon-' + k + '-rev.mp3';
      if (revealed) out.audioForward = AUDIO_BASE + 'demon-' + k + '-fwd.mp3';
      if (S.audio && S.audio.n === q.n) out.audio = { id: S.audio.id, cmd: S.audio.cmd, at: S.audio.at };
      if (S.phase === 'open') {
        out.demonWinnerFound = Object.values(S.answers || {}).some(function (a) { return a && a.correct; });
      }
    }

    if (revealed && S.lastReveal) {
      out.correctLetter = S.lastReveal.correctLetter;
      out.correctText = S.lastReveal.correctText;
      if (S.round === 5) out.artist = S.lastReveal.artist || (q && q.artist) || '';
      out.fact = S.lastReveal.fact;
      out.winners = S.lastReveal.winners;
      out.fastest = S.lastReveal.fastest;
      out.steal = S.lastReveal.steal;
      out.boom = S.lastReveal.boom;
      out.counts = S.lastReveal.counts;
    }

    if (full) {
      // Host-only fields (control page with valid x-key)
      out.hostAnswer = q ? (q.round === 5 ? 'SONG' : q.answer) : '';
      out.hostCorrectText = q ? (q.round === 5 ? (q.song + ' — ' + q.artist) : q.options[q.answer]) : '';
      out.hostFact = q ? q.fact : '';
      out.counts = countsOf(S.answers);
      out.correctSoFar = Object.values(S.answers || {}).filter(function (a) { return a.correct; }).length;
      if (isBomb && S.timerDurationMs) out.hostFuseSec = Math.round(S.timerDurationMs / 1000);
    }

    return out;
  }

  return {
    GAME_TITLE: GAME_TITLE,
    CHANNEL: CHANNEL,
    STORE: STORE,
    ROUNDS: ROUNDS,
    QUESTIONS: QUESTIONS,
    question: question,
    roundOf: roundOf,
    parseChoice: parseChoice,
    matchesTitle: matchesTitle,
    DEMON_PTS: DEMON_PTS,
    emptyState: emptyState,
    apply: apply,
    pub: pub
  };
});
