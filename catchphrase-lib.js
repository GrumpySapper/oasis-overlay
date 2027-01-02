/* Oasis Radio · Catchphrase — shared clues, loose answer matching & state engine.
 * Works as a browser global (window.OasisCatchphrase) and as a Node module on Bob.
 * Classic UK TV Catchphrase style: "Say what you see!"
 * 20 cartoon picture clues (7 Songs, 7 Bands/Artists, 6 British Sayings) + 9-square Bonus Board.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OasisCatchphrase = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STORE = 'oasisCatchphraseStateV1';
  const CHANNEL = 'oasis-catchphrase-v1';
  const FIRST_PTS = 1000;
  const LATER_PTS = 250;
  const BONUS_BASE = 3000;
  const BONUS_STEP = 300;
  const BONUS_MIN = 300;
  const EXCLUDE = /^(oasisradiolive|oasisradiobot|bobthebot|bob)$/i;

  const TYPE_LABEL = {
    song: 'Song Title',
    band: 'Band / Artist',
    saying: 'British Saying'
  };

  const QUESTIONS = [
    // --- 7 SONG TITLES ---
    { n: 1, type: 'song', image: 'images/catchphrase/clue-01.jpg',
      answer: 'Walking on Sunshine', subtitle: 'Katrina & The Waves (1985)',
      hint: 'Upbeat 80s feel-good anthem — look where his feet are!',
      accept: ['walking on sunshine', 'walkin on sunshine', 'walking on the sunshine', 'walking on sun'] },
    { n: 2, type: 'song', image: 'images/catchphrase/clue-02.jpg',
      answer: "It's Raining Men", subtitle: 'The Weather Girls (1982)',
      hint: 'Hallelujah! Check the weather forecast on this high street.',
      accept: ['its raining men', 'it is raining men', 'raining men', 'rainin men'] },
    { n: 3, type: 'song', image: 'images/catchphrase/clue-03.jpg',
      answer: 'Eye of the Tiger', subtitle: 'Survivor (1982)',
      hint: 'Iconic 80s Rocky III rock anthem — look dead centre.',
      accept: ['eye of the tiger', 'eye of tiger', 'eyes of the tiger', 'tiger eye', 'tigers eye'] },
    { n: 4, type: 'song', image: 'images/catchphrase/clue-04.jpg',
      answer: 'Stairway to Heaven', subtitle: 'Led Zeppelin (1971)',
      hint: 'Legendary 70s rock epic — where are those marble steps going?',
      accept: ['stairway to heaven', 'stairs to heaven', 'staircase to heaven', 'stairways to heaven'] },
    { n: 5, type: 'song', image: 'images/catchphrase/clue-05.jpg',
      answer: 'Purple Rain', subtitle: 'Prince (1984)',
      hint: '80s Prince classic — what colour is this downpour?',
      accept: ['purple rain', 'purplerain'] },
    { n: 6, type: 'song', image: 'images/catchphrase/clue-06.jpg',
      answer: 'Rocket Man', subtitle: 'Elton John (1972)',
      hint: '70s Elton John classic — spot the star-shaped glasses too!',
      accept: ['rocket man', 'rocketman'] },
    { n: 7, type: 'song', image: 'images/catchphrase/clue-07.jpg',
      answer: 'Ring of Fire', subtitle: 'Johnny Cash (1963)',
      hint: 'Johnny Cash classic — it burns, burns, burns!',
      accept: ['ring of fire', 'rings of fire', 'circle of fire'] },

    // --- 7 BANDS / ARTISTS ---
    { n: 8, type: 'band', image: 'images/catchphrase/clue-08.jpg',
      answer: 'Pet Shop Boys', subtitle: '80s Synth-Pop Duo',
      hint: 'Who is standing outside the window, and what is inside?',
      accept: ['pet shop boys', 'petshop boys', 'pet shop boy'] },
    { n: 9, type: 'band', image: 'images/catchphrase/clue-09.jpg',
      answer: 'Red Hot Chili Peppers', subtitle: 'Funk-Rock Legends',
      hint: 'These spicy veg are literally sizzling!',
      accept: ['red hot chili peppers', 'red hot chilli peppers', 'red hot chili pepper', 'red hot chilli pepper', 'rhcp'] },
    { n: 10, type: 'band', image: 'images/catchphrase/clue-10.jpg',
      answer: 'Arctic Monkeys', subtitle: 'Sheffield Indie Icons',
      hint: 'Cheeky primates having a blast in a very icy place.',
      accept: ['arctic monkeys', 'artic monkeys', 'arctic monkey', 'artic monkey'] },
    { n: 11, type: 'band', image: 'images/catchphrase/clue-11.jpg',
      answer: 'The Rolling Stones', subtitle: 'Rock & Roll Royalty',
      hint: 'Say literally what those rocks are doing down the hill!',
      accept: ['the rolling stones', 'rolling stones', 'rolling stone', 'rollin stones'] },
    { n: 12, type: 'band', image: 'images/catchphrase/clue-12.jpg',
      answer: "Guns N' Roses", subtitle: 'Hard Rock Icons',
      hint: 'Two unmistakable things intertwined right in front of you.',
      accept: ['guns n roses', 'guns and roses', 'guns & roses', 'guns n rose', 'gnr', 'gun n roses', 'guns roses'] },
    { n: 13, type: 'band', image: 'images/catchphrase/clue-13.jpg',
      answer: 'Crowded House', subtitle: '"Don\'t Dream It\'s Over" Hitmakers',
      hint: 'Not much elbow room left inside this home!',
      accept: ['crowded house', 'a crowded house', 'crowded houses'] },
    { n: 14, type: 'band', image: 'images/catchphrase/clue-14.jpg',
      answer: 'The Beach Boys', subtitle: '60s Surf-Pop Legends',
      hint: 'Lads with surfboards soaking up the sun by the sea.',
      accept: ['the beach boys', 'beach boys', 'beach boy'] },

    // --- 6 BRITISH SAYINGS ---
    { n: 15, type: 'saying', image: 'images/catchphrase/clue-15.jpg',
      answer: 'Piece of Cake', subtitle: 'British Saying',
      hint: 'What do you call something that is dead easy?',
      accept: ['piece of cake', 'a piece of cake', 'peice of cake', 'slice of cake'] },
    { n: 16, type: 'saying', image: 'images/catchphrase/clue-16.jpg',
      answer: 'Let the Cat Out of the Bag', subtitle: 'British Saying',
      hint: 'Accidentally giving away a big secret!',
      accept: ['let the cat out of the bag', 'cat out of the bag', 'letting the cat out of the bag', 'cats out of the bag', 'cat out the bag', 'let cat out of bag'] },
    { n: 17, type: 'saying', image: 'images/catchphrase/clue-17.jpg',
      answer: 'Raining Cats and Dogs', subtitle: 'British Saying',
      hint: 'Classic British weather saying for a proper downpour!',
      accept: ['raining cats and dogs', 'its raining cats and dogs', 'it is raining cats and dogs', 'raining cats & dogs', 'raining cats n dogs', 'rain cats and dogs'] },
    { n: 18, type: 'saying', image: 'images/catchphrase/clue-18.jpg',
      answer: 'When Pigs Fly', subtitle: 'British Saying',
      hint: 'Classic saying for something that will never happen!',
      accept: ['when pigs fly', 'pigs might fly', 'pigs fly', 'flying pigs', 'pigs can fly', 'until pigs fly'] },
    { n: 19, type: 'saying', image: 'images/catchphrase/clue-19.jpg',
      answer: 'Elephant in the Room', subtitle: 'British Saying',
      hint: 'An obvious huge thing that everyone is politely ignoring!',
      accept: ['elephant in the room', 'the elephant in the room', 'an elephant in the room', 'elephants in the room'] },
    { n: 20, type: 'saying', image: 'images/catchphrase/clue-20.jpg',
      answer: 'Spill the Beans', subtitle: 'British Saying',
      hint: 'Blurting out the secret or gossip!',
      accept: ['spill the beans', 'spilling the beans', 'spilled the beans', 'spilt the beans', 'spill beans'] }
  ];

  const BONUS = {
    type: 'saying',
    image: 'images/catchphrase/bonus-01.jpg',
    answer: 'Over the Moon',
    subtitle: '9-Square Bonus Board · British Saying',
    hint: 'Classic British saying for being absolutely thrilled and delighted!',
    accept: ['over the moon', 'im over the moon', 'hes over the moon', 'jumping over the moon', 'jump over the moon', 'over moon']
  };

  // ---- Loose chat text matching ----
  function norm(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/['’`]/g, '')
      .replace(/&/g, ' and ')
      .replace(/\bn\b/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function dropThe(s) {
    return s.replace(/\bthe\b/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function squash(s) { return s.replace(/ /g, ''); }

  function lev(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 3) return 4;
    let prev = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= n; j++) {
        const c = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        cur[j] = c;
        if (c < rowMin) rowMin = c;
      }
      if (rowMin > 3) return 4;
      prev = cur;
    }
    return prev[n];
  }
  function tol(s) { return s.length >= 15 ? 3 : s.length >= 9 ? 2 : s.length >= 5 ? 1 : 0; }

  const PREFIX = /^(?:is it|its|it is|i think|i think its|think its|my guess is|my guess|guess|answer is|answer|maybe|could it be|got to be|gotta be|must be|surely|definitely|say what you see)\s+/;
  const SUFFIX = /\s+(?:maybe|please|pls|plz|lol|haha|hahaha|xd|yay|woohoo|yes|yeah|innit|mate|grumpy)$/;

  function buildAliases(item) {
    const set = new Set();
    const raw = [item.answer].concat(item.accept || []);
    raw.forEach(function (v) {
      const n = norm(v);
      if (n) {
        set.add(n);
        const dt = dropThe(n);
        if (dt && dt.length >= 3) set.add(dt);
      }
    });
    return Array.from(set);
  }

  const ALIASES = {};
  QUESTIONS.forEach(function (q) { ALIASES[q.n] = buildAliases(q); });
  const BONUS_ALIASES = buildAliases(BONUS);

  function matchesAliases(aliases, text) {
    const raw = String(text == null ? '' : text);
    if (!raw.trim() || raw.length > 160) return false;
    const msg = norm(raw);
    if (!msg) return false;
    let stripped = msg;
    for (let k = 0; k < 3; k++) stripped = stripped.replace(PREFIX, '').replace(SUFFIX, '');
    const strippedNoThe = dropThe(stripped);
    const sq = squash(stripped);
    const sqNoThe = squash(strippedNoThe);

    for (let i = 0; i < aliases.length; i++) {
      const al = aliases[i];
      if (msg === al || stripped === al || strippedNoThe === al) return true;
      const asq = squash(al);
      if (sq === asq || sqNoThe === asq) return true;
      const tl = tol(asq);
      if (tl && (lev(sq, asq) <= tl || lev(sqNoThe, asq) <= tl)) return true;
    }

    const words = msg.split(' ').length;
    const padded = ' ' + msg + ' ';
    const paddedNoThe = ' ' + dropThe(msg) + ' ';
    for (let i = 0; i < aliases.length; i++) {
      const al = aliases[i];
      if (squash(al).length < 4) continue;
      if ((padded.indexOf(' ' + al + ' ') >= 0 || paddedNoThe.indexOf(' ' + al + ' ') >= 0) && words <= al.split(' ').length + 6) return true;
    }

    const msq = squash(msg);
    for (let i = 0; i < aliases.length; i++) {
      const asq = squash(aliases[i]);
      if (asq.length >= 6 && msq.indexOf(asq) >= 0 && msq.length <= asq.length + 14) return true;
    }
    return false;
  }

  function matches(q, text) {
    if (!q) return false;
    return matchesAliases(ALIASES[q.n] || [], text);
  }
  function matchesBonus(text) {
    return matchesAliases(BONUS_ALIASES, text);
  }

  function bonusPrize(tiles) {
    const count = Array.isArray(tiles) ? tiles.length : 0;
    return Math.max(BONUS_MIN, BONUS_BASE - BONUS_STEP * count);
  }

  function emptyState() {
    return {
      v: 1,
      phase: 'idle',
      n: 0,
      total: QUESTIONS.length,
      rounds: {},
      bonusTiles: [],
      bonusRound: [],
      scores: {},
      timerSec: 0,
      timerEndsAt: 0,
      seq: 0,
      openedAt: 0,
      revealedAt: 0,
      updatedAt: 0
    };
  }

  function question(n) { return QUESTIONS[n - 1] || null; }

  function leaderboard(st, max) {
    const arr = Object.keys(st.scores || {}).map(function (u) {
      const s = st.scores[u];
      return { user: u, name: s.name, pts: s.pts, hits: s.hits, at: s.at || 0 };
    });
    arr.sort(function (a, b) { return b.pts - a.pts || b.hits - a.hits || a.at - b.at; });
    return max ? arr.slice(0, max) : arr;
  }

  function clone(st) { return JSON.parse(JSON.stringify(st)); }
  function bump(st, now) { st.seq = (st.seq || 0) + 1; st.updatedAt = now; return st; }

  function openQ(st, n, now) {
    st.n = n;
    st.phase = 'open';
    st.openedAt = now;
    st.revealedAt = 0;
    st.timerSec = 0;
    st.timerEndsAt = 0;
    if (!st.rounds[n]) st.rounds[n] = [];
    return st;
  }

  function apply(prev, action, now) {
    now = now || Date.now();
    const st = clone(prev || emptyState());
    st.total = QUESTIONS.length;
    if (!Array.isArray(st.bonusTiles)) st.bonusTiles = [];
    if (!Array.isArray(st.bonusRound)) st.bonusRound = [];
    const a = action || {};

    switch (a.type) {
      case 'start':
        return { ok: true, state: bump(openQ(st, 1, now), now) };
      case 'next': {
        const n = st.n >= 1 ? st.n + 1 : 1;
        if (n > QUESTIONS.length) return { ok: false, reason: 'That was clue 20 — launch the Bonus Board or Leaderboard!', state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'prev': {
        if (st.n <= 1) return { ok: false, reason: 'Already on clue 1', state: prev };
        return { ok: true, state: bump(openQ(st, st.n - 1, now), now) };
      }
      case 'jump': {
        const n = parseInt(a.n, 10);
        if (!(n >= 1 && n <= QUESTIONS.length)) return { ok: false, reason: 'Pick a clue from 1 to ' + QUESTIONS.length, state: prev };
        return { ok: true, state: bump(openQ(st, n, now), now) };
      }
      case 'timer-start': {
        if (st.phase !== 'open' && st.phase !== 'bonus') return { ok: false, reason: 'Open a clue or bonus board first', state: prev };
        const sec = Math.max(5, Math.min(180, parseInt(a.seconds, 10) || 30));
        st.timerSec = sec;
        st.timerEndsAt = now + sec * 1000;
        return { ok: true, state: bump(st, now) };
      }
      case 'timer-stop': {
        st.timerSec = 0;
        st.timerEndsAt = 0;
        return { ok: true, state: bump(st, now) };
      }
      case 'reveal': {
        if (st.phase === 'bonus' || st.phase === 'bonus-revealed') {
          st.phase = 'bonus-revealed';
          st.bonusTiles = [1, 2, 3, 4, 5, 6, 7, 8, 9];
          st.timerSec = 0;
          st.timerEndsAt = 0;
          st.revealedAt = now;
          return { ok: true, state: bump(st, now) };
        }
        if (!(st.n >= 1)) return { ok: false, reason: 'No clue on screen yet', state: prev };
        st.phase = 'revealed';
        st.timerSec = 0;
        st.timerEndsAt = 0;
        st.revealedAt = now;
        return { ok: true, state: bump(st, now) };
      }
      case 'bonus-start': {
        st.phase = 'bonus';
        st.timerSec = 0;
        st.timerEndsAt = 0;
        st.openedAt = now;
        st.revealedAt = 0;
        return { ok: true, state: bump(st, now) };
      }
      case 'bonus-reset': {
        st.phase = 'bonus';
        st.bonusTiles = [];
        st.bonusRound = [];
        st.timerSec = 0;
        st.timerEndsAt = 0;
        st.openedAt = now;
        st.revealedAt = 0;
        return { ok: true, state: bump(st, now) };
      }
      case 'bonus-tile': {
        const t = parseInt(a.tile, 10);
        if (!(t >= 1 && t <= 9)) return { ok: false, reason: 'Tile must be 1 to 9', state: prev };
        if (st.phase !== 'bonus') {
          st.phase = 'bonus';
          st.openedAt = now;
          st.revealedAt = 0;
        }
        const idx = st.bonusTiles.indexOf(t);
        if (a.mode === 'cover') {
          if (idx >= 0) st.bonusTiles.splice(idx, 1);
        } else if (a.mode === 'toggle') {
          if (idx >= 0) st.bonusTiles.splice(idx, 1);
          else st.bonusTiles.push(t);
        } else {
          if (idx < 0) st.bonusTiles.push(t);
        }
        st.bonusTiles.sort(function (x, y) { return x - y; });
        return { ok: true, state: bump(st, now) };
      }
      case 'bonus-all': {
        st.phase = 'bonus';
        st.bonusTiles = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        return { ok: true, state: bump(st, now) };
      }
      case 'bonus-reveal': {
        st.phase = 'bonus-revealed';
        st.bonusTiles = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        st.timerSec = 0;
        st.timerEndsAt = 0;
        st.revealedAt = now;
        return { ok: true, state: bump(st, now) };
      }
      case 'leaderboard':
        st.phase = 'leaderboard';
        st.timerSec = 0;
        st.timerEndsAt = 0;
        return { ok: true, state: bump(st, now) };
      case 'end':
        st.phase = 'ended';
        st.timerSec = 0;
        st.timerEndsAt = 0;
        return { ok: true, state: bump(st, now) };
      case 'idle':
        st.phase = 'idle';
        st.timerSec = 0;
        st.timerEndsAt = 0;
        return { ok: true, state: bump(st, now) };
      case 'reset':
      case 'reset-scores': {
        const fresh = emptyState();
        fresh.seq = st.seq;
        return { ok: true, state: bump(fresh, now) };
      }
      case 'chat': {
        if (st.phase !== 'open' && st.phase !== 'bonus') {
          return { ok: true, accepted: false, reason: 'closed', state: prev };
        }
        const name = String(a.name || a.user || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
        const user = String(a.user || a.name || '').toLowerCase().trim().slice(0, 60);
        if (!user || EXCLUDE.test(user)) return { ok: true, accepted: false, reason: 'excluded', state: prev };

        if (st.phase === 'bonus') {
          const list = st.bonusRound;
          if (list.some(function (r) { return r.u === user; })) {
            return { ok: true, accepted: false, reason: 'already', state: prev };
          }
          if (!matchesBonus(a.text)) {
            return { ok: true, accepted: false, reason: 'wrong', state: prev };
          }
          const pts = list.length === 0 ? bonusPrize(st.bonusTiles) : LATER_PTS;
          list.push({ u: user, name: name || user, pts: pts, t: now, tiles: st.bonusTiles.length });
          const sc = st.scores[user] || (st.scores[user] = { name: name || user, pts: 0, hits: 0, at: 0 });
          sc.name = name || sc.name;
          sc.pts += pts;
          sc.hits += 1;
          sc.at = now;
          return { ok: true, accepted: true, correct: true, bonus: true, pts: pts, rank: list.length, state: bump(st, now) };
        }

        const list = st.rounds[st.n] || (st.rounds[st.n] = []);
        if (list.some(function (r) { return r.u === user; })) {
          return { ok: true, accepted: false, reason: 'already', state: prev };
        }
        if (!matches(question(st.n), a.text)) {
          return { ok: true, accepted: false, reason: 'wrong', state: prev };
        }
        const pts = list.length === 0 ? FIRST_PTS : LATER_PTS;
        list.push({ u: user, name: name || user, pts: pts, t: now });
        const sc = st.scores[user] || (st.scores[user] = { name: name || user, pts: 0, hits: 0, at: 0 });
        sc.name = name || sc.name;
        sc.pts += pts;
        sc.hits += 1;
        sc.at = now;
        return { ok: true, accepted: true, correct: true, pts: pts, rank: list.length, state: bump(st, now) };
      }
      default:
        return { ok: false, reason: 'unknown action', state: prev };
    }
  }

  // Public projection: answer stays STRICTLY HIDDEN until revealed (unless full=true for host with game key).
  // Locked-in / correct strip exposes viewer names and points only — NEVER their typed guesses.
  function pub(st, full) {
    st = st || emptyState();
    const q = question(st.n);
    const isBonus = st.phase === 'bonus' || st.phase === 'bonus-revealed';
    const showRegular = st.phase === 'revealed' || !!full;
    const showBonus = st.phase === 'bonus-revealed' || !!full;
    const roundList = ((st.rounds || {})[st.n] || []).map(function (r) { return { name: r.name, pts: r.pts }; });
    const bonusList = (st.bonusRound || []).map(function (r) { return { name: r.name, pts: r.pts }; });
    const tiles = Array.isArray(st.bonusTiles) ? st.bonusTiles.slice() : [];

    const o = {
      phase: st.phase,
      n: st.n,
      total: QUESTIONS.length,
      seq: st.seq || 0,
      updatedAt: st.updatedAt || 0,
      openedAt: st.openedAt || 0,
      revealedAt: st.revealedAt || 0,
      timerSec: st.timerSec || 0,
      timerEndsAt: st.timerEndsAt || 0,
      type: q ? q.type : '',
      typeLabel: q ? (TYPE_LABEL[q.type] || '') : '',
      image: q ? q.image : '',
      correct: isBonus ? bonusList : roundList,
      firstWinner: (isBonus ? bonusList[0] : roundList[0]) || null,
      bonusTiles: tiles,
      bonusPrize: bonusPrize(tiles),
      bonusImage: BONUS.image,
      bonusTypeLabel: TYPE_LABEL[BONUS.type],
      leaderboard: leaderboard(st, 10).map(function (r) { return { name: r.name, pts: r.pts, hits: r.hits }; }),
      players: Object.keys(st.scores || {}).length
    };

    if (q && showRegular) {
      o.answerText = q.answer;
      o.subtitle = q.subtitle;
    }
    if (showBonus) {
      o.bonusAnswerText = BONUS.answer;
      o.bonusSubtitle = BONUS.subtitle;
    }
    if (full) {
      if (q) {
        o.answer = { text: q.answer, subtitle: q.subtitle, hint: q.hint, type: q.type, accepts: q.accept.slice() };
      }
      o.bonusAnswer = { text: BONUS.answer, subtitle: BONUS.subtitle, hint: BONUS.hint, accepts: BONUS.accept.slice() };
    }
    return o;
  }

  return {
    STORE: STORE,
    CHANNEL: CHANNEL,
    FIRST_PTS: FIRST_PTS,
    LATER_PTS: LATER_PTS,
    BONUS_BASE: BONUS_BASE,
    BONUS_STEP: BONUS_STEP,
    BONUS_MIN: BONUS_MIN,
    TYPE_LABEL: TYPE_LABEL,
    QUESTIONS: QUESTIONS,
    BONUS: BONUS,
    norm: norm,
    matches: matches,
    matchesBonus: matchesBonus,
    bonusPrize: bonusPrize,
    emptyState: emptyState,
    apply: apply,
    pub: pub,
    leaderboard: leaderboard,
    question: question
  };
});
