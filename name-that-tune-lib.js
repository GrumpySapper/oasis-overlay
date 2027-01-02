// Oasis Radio · Saturday Live and Dangerous · Name That Tune (3-clue intro quiz, party and dancefloor classics, 70s to 2000s) – shared game logic (browser + Node/Bob).
// Clue 1 is shown, then Grumpy plays the first 2 seconds (worth 3 pts). Nobody right -> Clue 2 + 4 seconds (2 pts).
// Then Clue 3 + 10 seconds (1 pt). Everyone who gets it right on a clue stage earns that stage's points; once per tune.
// The same file runs on the overlay, the control page and Bob's server, so all three agree on tunes and scoring.
// STAGED 20-tune set for Saturday Live and Dangerous, 2 Jan 2027. Not deployed: tomorrow's New Year's Day show uses the 50-tune set.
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
    { n: 1, song: "Night Fever", artist: "Bee Gees", year: 1977, videoId: "-ihs-vT9T3Q", startSec: 1,
      clues: ["The disco classic that opens the Saturday Night Fever soundtrack, with the brothers' famous falsetto.","A 1978 UK number two and US number one for the Gibb brothers from Australia, via Manchester.","Listen to the rhythm, and the night is calling. Two words, the second is a high temperature."],
      accepts: ["night fever","nightfever","night feaver","bee gees","beegees","the bee gees","bee gees night fever","night fever bee gees"] },
    { n: 2, song: "Good Times", artist: "Chic", year: 1979, videoId: "iGKQapswGaY", startSec: 0,
      clues: ["A funky bassline so good that Queen borrowed it for 'Another One Bites the Dust' and Sugarhill Gang rapped over it.","A 1979 disco smash from the band led by guitarist Nile Rodgers and bassist Bernard Edwards.","These are ... ..., and the singer wants you to leave your cares behind. Two words."],
      accepts: ["good times","goodtimes","good time","chic","chick","chic good times","good times chic"] },
    { n: 3, song: "Ring My Bell", artist: "Anita Ward", year: 1979, videoId: "r1UkZLT20TI", startSec: 0,
      clues: ["That tinkling synth sound at the start is one of the most famous intros in disco.","A 1979 number one on both sides of the Atlantic for a singer from Memphis.","You can ... .. ...., the singer tells her loved one who has just got home. Three words."],
      accepts: ["ring my bell","ring my belle","ringmybell","anita ward","anita wood","ring my bell anita ward","anita ward ring my bell"] },
    { n: 4, song: "Boogie Wonderland", artist: "Earth, Wind & Fire", year: 1979, videoId: "god7hAPv8f0", startSec: 0,
      clues: ["A sparkling disco-funk party tune with the girl group The Emotions sharing the vocals.","A 1979 hit for the band led by Maurice White, known for their horns and harmonies.","Midnight creeps so slowly, and everybody is dancing in a ... .......... Two words."],
      accepts: ["boogie wonderland","boogy wonderland","boogie wonder land","earth wind and fire","earth wind fire","earth wind & fire","ewf","boogie wonderland earth wind and fire"] },
    { n: 5, song: "Relight My Fire", artist: "Dan Hartman", year: 1979, videoId: "JquV9IvZpkI", startSec: 0,
      clues: ["A disco floor-filler later turned into a huge UK number one by Take That, with Lulu on the big notes.","A 1979 hit written and sung by a former guitarist with Edgar Winter's band.","The singer begs his love to light his fire again. Three words."],
      accepts: ["relight my fire","re light my fire","relight myfire","dan hartman","dan hartmann","relight my fire dan hartman","take that relight my fire"] },
    { n: 6, song: "Don't Leave Me This Way", artist: "Thelma Houston", year: 1976, videoId: "rUdw7V-FC_Q", startSec: 17,
      clues: ["A dramatic disco anthem, later a huge hit again for the Communards with Sarah Jane Morris.","A 1977 US number one for a singer from Mississippi, originally written for Harold Melvin and the Blue Notes.","The singer begs her lover not to go and leave her ... .... Four words, plus the don't."],
      accepts: ["dont leave me this way","don't leave me this way","do not leave me this way","dont leave me","thelma houston","the communards","communards","dont leave me this way thelma houston"] },
    { n: 7, song: "Car Wash", artist: "Rose Royce", year: 1976, videoId: "TsYS68M4Eqk", startSec: 0,
      clues: ["The theme from a 1976 comedy film set at a Los Angeles car wash, full of soap suds and funk.","A 1977 UK number nine for the funk band named after a luxury car.","Working at the ... ...., the singers tell us, and you might even see a movie star. Two words."],
      accepts: ["car wash","carwash","car wars","rose royce","rose royse","rose royce car wash","car wash rose royce"] },
    { n: 8, song: "Brick House", artist: "Commodores", year: 1977, videoId: "ZdJmXeod0RE", startSec: 0,
      clues: ["A funky tribute to a lady who is mighty mighty, with a famous bass and synth groove.","A 1977 hit for the Alabama band whose lead singer was Lionel Richie.","She's a ..... ....., mighty mighty, just lettin' it all hang out. Two words."],
      accepts: ["brick house","brickhouse","brick haus","commodores","the commodores","comadores","brick house commodores","commodores brick house"] },
    { n: 9, song: "Super Freak", artist: "Rick James", year: 1981, videoId: "QYHxGBH6o4M", startSec: 1,
      clues: ["The funky bassline that MC Hammer later borrowed for 'U Can't Touch This'.","A 1981 hit for the funk star famous for his beaded braids.","That girl is a ..... ....., the kind you don't take home to mother. Two words."],
      accepts: ["super freak","superfreak","super fre ak","rick james","ric james","super freak rick james","rick james super freak"] },
    { n: 10, song: "Ain't Nobody", artist: "Rufus and Chaka Khan", year: 1983, videoId: "BNirQXe8HOA", startSec: 4,
      clues: ["A synth-funk classic with a famous drum machine groove and a powerhouse vocal.","A 1983 hit, later covered by Jaki Graham and, in 1994, by Diana King for a reggae-flavoured hit.",".... ...... loves me better, the singer tells us. Two words, plus the ain't."],
      accepts: ["aint nobody","ain't nobody","aint nobody rufus","rufus","chaka khan","chaka kahn","rufus and chaka khan","rufus chaka khan","aint nobody chaka khan"] },
    { n: 11, song: "Got to Be Real", artist: "Cheryl Lynn", year: 1978, videoId: "GLUCCewe_4c", startSec: 0,
      clues: ["A disco-soul classic with a joyful vocal, later sampled by Will Smith and Mary J. Blige.","A 1978 hit for a singer from Los Angeles who started out singing backing vocals.","What you find, what you feel, what you know: it's ... .. .. .... Four words."],
      accepts: ["got to be real","gotta be real","got 2 be real","got to be reel","cheryl lynn","cheryl lyn","got to be real cheryl lynn"] },
    { n: 12, song: "Last Dance", artist: "Donna Summer", year: 1978, videoId: "A8xv1MXrwNc", startSec: 3,
      clues: ["The big finale song from the 1978 film Thank God It's Friday, starting slow before the disco kicks in.","An Oscar-winning song for the Queen of Disco.","It's the .... ....., the singer says, so let's dance. Two words."],
      accepts: ["last dance","lastdance","last dance donna summer","donna summer","dona summer","donna summer last dance"] },
    { n: 13, song: "That's the Way (I Like It)", artist: "KC and the Sunshine Band", year: 1975, videoId: "IdfZUZ_rWCI", startSec: 1,
      clues: ["A sunny disco hit with the famous 'uh-huh, uh-huh' chant.","A 1975 US and UK number one for the Florida band led by Harry Wayne Casey.","..... ... ..., uh-huh, uh-huh, the band sings. Four words, or six with the brackets."],
      accepts: ["thats the way i like it","that's the way i like it","thats the way","that's the way","thats the way uh huh","kc and the sunshine band","kc sunshine band","kc and sunshine band","kc"] },
    { n: 14, song: "Venus", artist: "Bananarama", year: 1986, videoId: "d4-1ASpdT1Y", startSec: 0,
      clues: ["A cover of a 1969 hit by the Dutch band Shocking Blue, sung by a famous girl trio.","A 1986 US number one for the trio of Sara, Keren and Siobhan.","I'm your ....., I'm your fire, at your desire. One word, the goddess of love."],
      accepts: ["venus","bananarama","banana rama","venus bananarama","bananarama venus"] },
    { n: 15, song: "Into the Groove", artist: "Madonna", year: 1985, videoId: "s3YlGmZiqAU", startSec: 0,
      clues: ["A dancefloor favourite from the soundtrack of the film Desperately Seeking Susan.","A 1985 UK number one for the Queen of Pop.","And you can dance for inspiration, so get .... ... ...... Three words."],
      accepts: ["into the groove","into the groov","in the groove","madonna","into the groove madonna","madonna into the groove"] },
    { n: 16, song: "Holiday", artist: "Madonna", year: 1983, videoId: "p7cjMjgPHzM", startSec: 0,
      clues: ["An early dance hit with a bright, bouncy feel, from the Queen of Pop's debut album.","A 1984 UK number two, and a song she performed at Live Aid in 1985.","If we took a ......., it would be so nice. One word, meaning a trip away."],
      accepts: ["holiday","holliday","madonna holiday","holiday madonna"] },
    { n: 17, song: "Dancing in the Moonlight", artist: "Toploader", year: 2000, videoId: "0yBnIUX0QAE", startSec: 0,
      clues: ["A feel-good cover of a 1970s song by King Harvest, a favourite at weddings and parties.","A 2000 UK number seven for the band from Eastbourne, and later used in a famous jeans advert.","Everybody's ....... .. ... .......... Four words."],
      accepts: ["dancing in the moonlight","dance in the moonlight","dancing in moonlight","dancing in the moon light","toploader","top loader","dancing in the moonlight toploader"] },
    { n: 18, song: "Spice Up Your Life", artist: "Spice Girls", year: 1997, videoId: "9wfpXI5PKlw", startSec: 16,
      clues: ["A loud, samba-flavoured pop hit with the chant 'la la la la la'.","A 1997 UK number one for the girl group of Scary, Sporty, Baby, Ginger and Posh.","When you're feeling sad and low, they will ..... .. .... ..... Four words."],
      accepts: ["spice up your life","spice up your live","spice up ya life","spice girls","spice girl","spice up your life spice girls"] },
    { n: 19, song: "Finally", artist: "CeCe Peniston", year: 1991, videoId: "xk8mm1Qmt-Y", startSec: 0,
      clues: ["A 90s dance anthem with the joyful 'hey hey hey' at the start.","A 1991 US number five for the singer from Phoenix, Arizona, and a UK top five hit in 1992.","....... it's happened to me, right in front of my face. One word."],
      accepts: ["finally","finaly","finally cece peniston","cece peniston","ce ce peniston","ceci peniston"] },
    { n: 20, song: "One More Time", artist: "Daft Punk", year: 2000, videoId: "FGBhQbmPwH8", startSec: 0,
      clues: ["A French house anthem with a vocoder vocal and a huge singalong chorus.","A 2000 hit for the robot-helmeted duo from Paris.","Music's got me feeling so free, we're gonna celebrate, ... .... ..... Three words."],
      accepts: ["one more time","1 more time","on more time","daft punk","daftpunk","daft punk one more time","one more time daft punk"] }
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
