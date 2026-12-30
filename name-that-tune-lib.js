// Oasis Radio · Saturday Live and Dangerous · Name That Tune (3-clue intro quiz, 70s, 80s and 90s) – shared game logic (browser + Node/Bob).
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
    { n: 1, song: "Dancing Queen", artist: "ABBA", year: 1976, videoId: "P5AqvKYYQEE", startSec: 0,
      clues: ["Get your glitter out and pretend your knees are still seventeen. This disco classic is calling!", "Four Swedish stars, two men and two women, whose band name reads the same backwards.", "The chorus says she's seventeen, young and sweet, and rules the dance floor. Two words."],
      accepts: ["Dancing Queen", "dancing queen abba", "danceing queen", "dancing queeen", "Dancing Queen ABBA", "abba", "ABBA", "ABBA Dancing Queen", "Dancing Queen by ABBA"] },
    { n: 2, song: "Footloose", artist: "Kenny Loggins", year: 1984, videoId: "36CSyl2yco0", startSec: 0,
      clues: ["In this 1984 film, a small town banned dancing. Sounds like a very good reason to move away!", "The title song from the film that made a young Kevin Bacon a star.", "Cut loose! The singer tells his listener to kick off the Sunday shoes. One word."],
      accepts: ["Footloose", "foot loose", "footloose kenny loggins", "Footloose Kenny Loggins", "kenny loggins", "kenny logins", "loggins", "Kenny Loggins", "Kenny Loggins Footloose", "Footloose by Kenny Loggins"] },
    { n: 3, song: "Wannabe", artist: "Spice Girls", year: 1996, videoId: "Wzxo8sUHYvQ", startSec: 0,
      clues: ["Five friends burst onto the scene with this noisy debut, bringing a whole lot of girl power with them.", "The 1996 opening track from this British group's debut album, with a famously rapid-fire first verse.", "Yo, I'll tell you what I want, what I really, really want... and friendship lasts forever. One word."],
      accepts: ["Wannabe", "wanna be", "wannabe spice girls", "Wannabe Spice Girls", "spice girls", "the spice girls", "spicegirls", "spice girl", "Spice Girls", "Spice Girls Wannabe", "Wannabe by Spice Girls"] },
    { n: 4, song: "YMCA", artist: "Village People", year: 1978, videoId: "CS9OO0S5w2k", startSec: 0,
      clues: ["Warm up your shoulders. The whole dance floor is about to spell four letters with their arms.", "The performers dressed as a policeman, a cowboy, a construction worker and other characters.", "It's fun to stay there, and a young man is told he can, in this 1978 disco hit. Four letters."],
      accepts: ["YMCA", "y m c a", "ymca village people", "young mens christian association", "YMCA Village People", "village people", "village peoples", "the village people", "Village People", "Village People YMCA", "YMCA by Village People"] },
    { n: 5, song: "Celebration", artist: "Kool & the Gang", year: 1980, videoId: "3GwjfUFyY6M", startSec: 0,
      clues: ["This one gets wheeled out for birthdays and weddings. Grumpy would play it if he found his car keys!", "A New Jersey funk band whose name combines a misspelt word for stylish with a group of pals.", "There's a party going on right here, and everyone is invited to come together. One word."],
      accepts: ["Celebration", "celebrations", "celebration kool and the gang", "celebrasion", "Celebration Kool & the Gang", "kool and the gang", "kool and gang", "kool the gang", "cool and the gang", "kool & gang", "Kool & the Gang", "Kool & the Gang Celebration", "Celebration by Kool & the Gang"] },
    { n: 6, song: "Macarena", artist: "Los del Río", year: 1993, videoId: "zWaymcVmJ-A", startSec: 0,
      clues: ["Arms forward, cross them over, hands on your shoulders... if you've forgotten the rest, just flap!", "A Spanish duo from Seville recorded the original; the Bayside Boys remix took it worldwide.", "The chorus begins with a shouted \"Hey!\" followed by a woman's name. One word."],
      accepts: ["Macarena", "macarena bayside boys", "makarena", "maccarena", "macarana", "Macarena Los del Río", "los del rio", "los del río", "losdelrio", "Los del Río", "Los del Río Macarena", "Macarena by Los del Río"] },
    { n: 7, song: "September", artist: "Earth, Wind & Fire", year: 1978, videoId: "OBM0DO8Xt1c", startSec: 0,
      clues: ["Nobody has ever worked out what \"ba-dee-ya\" means, but nobody's ever stopped singing it either.", "An American funk band named after three elements of nature.", "Do you remember the twenty-first night of a particular month? The title is that month. One word."],
      accepts: ["September", "september earth wind and fire", "septamber", "September Earth, Wind & Fire", "earth wind and fire", "earth wind fire", "ewf", "earth wind & fire", "Earth, Wind & Fire", "Earth, Wind & Fire September", "September by Earth, Wind & Fire"] },
    { n: 8, song: "Ghostbusters", artist: "Ray Parker Jr.", year: 1984, videoId: "TgNWyBXBC0E", startSec: 0,
      clues: ["If something goes bump in the night, this tune gives you a very specific number to... well, shout for.", "The theme song from the 1984 comedy starring Bill Murray, Dan Aykroyd and Harold Ramis.", "There's something strange in the neighbourhood. Who ya gonna call? One word."],
      accepts: ["Ghostbusters", "ghost busters", "ghostbuster", "ghost buster", "ghostbusters ray parker", "Ghostbusters Ray Parker Jr.", "ray parker jr", "ray parker", "ray parker junior", "ray parker jnr", "Ray Parker Jr.", "Ray Parker Jr. Ghostbusters", "Ghostbusters by Ray Parker Jr."] },
    { n: 9, song: "Barbie Girl", artist: "Aqua", year: 1997, videoId: "ZyhrYis509A", startSec: 0,
      clues: ["Leave your serious face at the door. This next one is pure pink bubblegum pop.", "A Danish-Norwegian group whose name is the Latin word for water.", "Life is plastic, it's fantastic, and her boyfriend is called Ken. Two words."],
      accepts: ["Barbie Girl", "barbie", "barbie girl aqua", "barby girl", "im a barbie girl", "Barbie Girl Aqua", "aqua", "Aqua", "Aqua Barbie Girl", "Barbie Girl by Aqua"] },
    { n: 10, song: "Stayin' Alive", artist: "Bee Gees", year: 1977, videoId: "GbsFCYEJGZ0", startSec: 0,
      clues: ["Dig out your white suit and practise your strut. The mirror ball in Brooklyn is waiting!", "Three Gibb brothers used their famous falsettos for this John Travolta film soundtrack.", "Its steady beat is often used to teach the timing of CPR. Two words."],
      accepts: ["Stayin' Alive", "staying alive", "stayin alive", "stayin alive bee gees", "staying alife", "Stayin' Alive Bee Gees", "bee gees", "beegees", "be gees", "the bee gees", "b gees", "Bee Gees", "Bee Gees Stayin' Alive", "Stayin' Alive by Bee Gees"] },
    { n: 11, song: "Walking on Sunshine", artist: "Katrina and the Waves", year: 1985, videoId: "8TiRI7_QgVI", startSec: 0,
      clues: ["Put the umbrella away. If this 1985 pop hit doesn't cheer you up, nothing will!", "The lead singer also won Eurovision for the United Kingdom in 1997.", "The singer's spirits are so high that nothing could bring her down, and she's treading on bright weather. Three words."],
      accepts: ["Walking on Sunshine", "walking on sunshine", "walkin on sunshine", "im walking on sunshine", "walking in sunshine", "Walking on Sunshine Katrina and the Waves", "katrina and the waves", "katrina and waves", "katrina", "katrina waves", "Katrina and the Waves", "Katrina and the Waves Walking on Sunshine", "Walking on Sunshine by Katrina and the Waves"] },
    { n: 12, song: "U Can't Touch This", artist: "MC Hammer", year: 1990, videoId: "otCpCn0l4Wo", startSec: 0,
      clues: ["Clear some extra space on the floor. These extremely baggy trousers need room to move!", "A 1990 rap hit that sampled the bassline from Rick James's \"Super Freak\".", "The intro starts with the famous shout announcing the rapper's own moment in time. Four words."],
      accepts: ["U Can't Touch This", "you cant touch this", "u cant touch this", "you cannot touch this", "cant touch this", "ucanttouchthis", "stop hammer time", "hammer time", "U Can't Touch This MC Hammer", "mc hammer", "m c hammer", "mchammer", "MC Hammer", "MC Hammer U Can't Touch This", "U Can't Touch This by MC Hammer"] },
    { n: 13, song: "I Will Survive", artist: "Gloria Gaynor", year: 1978, videoId: "FHhZPp08s74", startSec: 0,
      clues: ["This was first released on the B-side of a single, then became the ultimate break-up anthem.", "Released in 1978 by a New Jersey-born singer who had topped the charts with the disco song \"Never Can Say Goodbye\".", "At first I was afraid, I was petrified... now the singer tells her ex to walk out the door. Three words."],
      accepts: ["I Will Survive", "i will survive", "ill survive", "ive survived", "I Will Survive Gloria Gaynor", "gloria gaynor", "gloria gainer", "gloria ganor", "Gloria Gaynor", "Gloria Gaynor I Will Survive", "I Will Survive by Gloria Gaynor"] },
    { n: 14, song: "Love Shack", artist: "The B-52's", year: 1989, videoId: "7puAydZ5Fbo", startSec: 0,
      clues: ["Hop in the car and follow the dirt road. Just don't tell everyone where this party is being held!", "This new wave band from Georgia took its name from a famous bomber aircraft.", "Bang, bang! It's a little place with a tin roof that's rusted. Two words."],
      accepts: ["Love Shack", "love shack", "loveshack", "love shak", "Love Shack The B-52's", "b 52s", "b52s", "b 52", "b52", "the b 52s", "b fifty twos", "b52's", "b-52's", "The B-52's", "The B-52's Love Shack", "Love Shack by The B-52's"] },
    { n: 15, song: "I Want It That Way", artist: "Backstreet Boys", year: 1999, videoId: "z6Wq59qrdB0", startSec: 0,
      clues: ["Grab your hairbrush microphone. It's time to harmonise with five very polished late-90s singers.", "From the 1999 album Millennium, by one of that decade's biggest boy bands.", "Ain't nothing but a heartache... but the chorus insists that's how the singer wants things. Five words."],
      accepts: ["I Want It That Way", "i want it that way", "want it that way", "I Want It That Way Backstreet Boys", "backstreet boys", "backstreet boy", "back street boys", "bsb", "Backstreet Boys", "Backstreet Boys I Want It That Way", "I Want It That Way by Backstreet Boys"] },
    { n: 16, song: "Rasputin", artist: "Boney M.", year: 1978, videoId: "Nl_Eo2QzqU4", startSec: 0,
      clues: ["This historical fellow had a remarkably busy dating life, and he was even harder to get rid of.", "A disco group assembled in Germany by producer Frank Farian.", "Ra-ra-ra... he's described as Russia's greatest love machine. One word."],
      accepts: ["Rasputin", "rasputin", "rasputin boney m", "rasputine", "rasputen", "Rasputin Boney M.", "boney m", "bonny m", "boniem", "boneym", "Boney M.", "Boney M. Rasputin", "Rasputin by Boney M."] },
    { n: 17, song: "Let's Dance", artist: "David Bowie", year: 1983, videoId: "ZoC9_udLNeU", startSec: 0,
      clues: ["Nile Rodgers produced this one, and a young Stevie Ray Vaughan played lead guitar.", "The 1983 title track from the album by the singer who once played Ziggy Stardust.", "Put on your red shoes... and follow a two-word invitation to the floor."],
      accepts: ["Let's Dance", "lets dance", "let us dance", "lets dance david bowie", "Let's Dance David Bowie", "david bowie", "bowie", "david bowe", "David Bowie", "David Bowie Let's Dance", "Let's Dance by David Bowie"] },
    { n: 18, song: "Livin' la Vida Loca", artist: "Ricky Martin", year: 1999, videoId: "CN5hQOI__10", startSec: 0,
      clues: ["Brace yourself, the trumpets are about to kick the door down on this Latin pop explosion!", "This Puerto Rican singer started out in the boy band Menudo.", "She takes her man up like a roller coaster, and the Spanish part of the title means the crazy life. Four words."],
      accepts: ["Livin' la Vida Loca", "livin la vida loca", "living la vida loca", "la vida loca", "living la vita loca", "livin la vida loca ricky martin", "vida loca", "living the vida loca", "Livin' la Vida Loca Ricky Martin", "ricky martin", "rickey martin", "ricky martinn", "Ricky Martin", "Ricky Martin Livin' la Vida Loca", "Livin' la Vida Loca by Ricky Martin"] },
    { n: 19, song: "Don't Stop Me Now", artist: "Queen", year: 1978, videoId: "HgzGwKwLmgM", startSec: 0,
      clues: ["The singer calls himself a racing car, a tiger and a sex machine. Modesty clearly stayed at home.", "Freddie Mercury wrote this, and his band released it on the 1978 album Jazz.", "Tonight I'm gonna have myself a real good time... and nobody had better interrupt. Four words."],
      accepts: ["Don't Stop Me Now", "dont stop me now", "do not stop me now", "dont stop me", "Don't Stop Me Now Queen", "queen", "Queen", "Queen Don't Stop Me Now", "Don't Stop Me Now by Queen"] },
    { n: 20, song: "You Spin Me Round (Like a Record)", artist: "Dead or Alive", year: 1984, videoId: "xyQC_PXL1G4", startSec: 0,
      clues: ["Put down your pint before this hi-NRG club classic makes your head go dizzy.", "Fronted by the unforgettable Pete Burns, with his famous eye patch and huge hair.", "The title compares the singer's dizzy feelings to a piece of vinyl spinning on a turntable."],
      accepts: ["You Spin Me Round (Like a Record)", "you spin me round", "you spin me round like a record", "you spin me around", "you spin me around like a record", "spin me round", "like a record", "you spin me round right round", "You Spin Me Round (Like a Record) Dead or Alive", "dead or alive", "deadoralive", "Dead or Alive", "Dead or Alive You Spin Me Round (Like a Record)", "You Spin Me Round (Like a Record) by Dead or Alive"] },
    { n: 21, song: "Vogue", artist: "Madonna", year: 1990, videoId: "QJ1LOC_4n0g", startSec: 0,
      clues: ["Strike a pose and freeze! Grumpy is judging everyone's angles for this next one.", "Released in 1990 by the Material Girl, inspired by New York's Harlem ballroom scene.", "The middle section lists screen legends including Garbo, Monroe and Dietrich. The title is also a fashion magazine."],
      accepts: ["Vogue", "vogue", "vogue madonna", "Vogue Madonna", "madonna", "madona", "Madonna", "Madonna Vogue", "Vogue by Madonna"] },
    { n: 22, song: "Le Freak", artist: "Chic", year: 1978, videoId: "7PC-AcrHEKU", startSec: 0,
      clues: ["The writers came up with this after being turned away from the famous New York nightclub Studio 54.", "Nile Rodgers and Bernard Edwards gave this band its famously tight guitar and bass sound.", "After an extended shout, the chorus uses a French article and a wildly unusual English noun. Two words."],
      accepts: ["Le Freak", "le freak", "le freak chic", "la freak", "le freik", "Le Freak Chic", "chic", "Chic", "Chic Le Freak", "Le Freak by Chic"] },
    { n: 23, song: "Funkytown", artist: "Lipps Inc.", year: 1980, videoId: "hbp53NNBzTw", startSec: 0,
      clues: ["This singer is desperate to get out of town and find somewhere with a much better groove.", "A 1980 US number one from a Minneapolis project, sung by Cynthia Johnson.", "Won't you take me to... the place in the title? One word."],
      accepts: ["Funkytown", "funkytown", "funky town", "funky-town", "funkytown lipps inc", "Funkytown Lipps Inc.", "lipps inc", "lips inc", "lipps", "lipps incorporated", "lipps inc.", "Lipps Inc.", "Lipps Inc. Funkytown", "Funkytown by Lipps Inc."] },
    { n: 24, song: "Mambo No. 5", artist: "Lou Bega", year: 1999, videoId: "EK_LN3XEcnw", startSec: 0,
      clues: ["The singer lists so many girlfriends in this song that we hope he keeps a diary of their birthdays.", "A 1999 hit based on an instrumental by Cuban bandleader Dámaso Pérez Prado, whose original numbered his tunes.", "A little bit of Monica in my life, a little bit of Erica by my side..."],
      accepts: ["Mambo No. 5", "mambo no 5", "mambo number 5", "mambo no five", "mambo number five", "mambo 5", "mambo five", "mambo", "a little bit of", "a little bit of monica in my life", "Mambo No. 5 Lou Bega", "lou bega", "loubegga", "lou brega", "Lou Bega", "Lou Bega Mambo No. 5", "Mambo No. 5 by Lou Bega"] },
    { n: 25, song: "Hot Stuff", artist: "Donna Summer", year: 1979, videoId: "zx0_xHliFNo", startSec: 0,
      clues: ["This late-70s floor-filler mixes a disco beat with a surprisingly punchy rock guitar solo.", "By the singer often called the Queen of Disco, from her 1979 album Bad Girls.", "Tonight I want all of you tonight... the title is a two-word way of calling someone dangerously attractive."],
      accepts: ["Hot Stuff", "hot stuff", "hotstuff", "hot stuff donna summer", "Hot Stuff Donna Summer", "donna summer", "donna summers", "donna sumner", "Donna Summer", "Donna Summer Hot Stuff", "Hot Stuff by Donna Summer"] },
    { n: 26, song: "Agadoo", artist: "Black Lace", year: 1984, videoId: "ml1dX29PPCQ", startSec: 0,
      clues: ["Get ready for a conga line, some bruised toes, and a lot of people pretending to push and shake things.", "A British novelty duo who also recorded \"Superman\" and \"Do the Conga\".", "Push pineapple, shake the tree... and the title is a single made-up-sounding word."],
      accepts: ["Agadoo", "agadoo", "agadoo doo doo", "agadoo black lace", "aggadoo", "agadoo agadoo", "Agadoo Black Lace", "black lace", "blacklace", "Black Lace", "Black Lace Agadoo", "Agadoo by Black Lace"] },
    { n: 27, song: "Blue (Da Ba Dee)", artist: "Eiffel 65", year: 1998, videoId: "kyzIQKuSqBs", startSec: 0,
      clues: ["In this singer's world, his house, his window and even his thoughts are all the same colour.", "An Italian electronic trio named after the famous landmark in Paris.", "The chorus goes da ba dee, da ba daa. The main title is that colour. One word."],
      accepts: ["Blue (Da Ba Dee)", "blue", "blue da ba dee", "da ba dee", "dabadee", "da ba dee da ba di", "da ba dee da ba daa", "blue daba dee", "Blue (Da Ba Dee) Eiffel 65", "eiffel 65", "eiffel65", "eiffel sixty five", "eiffel", "Eiffel 65", "Eiffel 65 Blue (Da Ba Dee)", "Blue (Da Ba Dee) by Eiffel 65"] },
    { n: 28, song: "Superstition", artist: "Stevie Wonder", year: 1972, videoId: "ftdZ363R9kQ", startSec: 0,
      clues: ["Avoid ladders and black cats on your way to the floor. This 1972 funk classic takes bad luck very seriously.", "Written and performed by a legendary Motown singer, with a distinctive clavinet riff.", "When you believe in things you don't understand, then you suffer. The singer lists black cats and broken mirrors. One word."],
      accepts: ["Superstition", "superstition", "superstitions", "superstision", "Superstition Stevie Wonder", "stevie wonder", "stephen wonder", "stevie wander", "steven wonder", "Stevie Wonder", "Stevie Wonder Superstition", "Superstition by Stevie Wonder"] },
    { n: 29, song: "I Should Be So Lucky", artist: "Kylie Minogue", year: 1987, videoId: "3_TvpBwSZDM", startSec: 0,
      clues: ["A star from the Australian soap Neighbours left Ramsay Street for this chart-topping pop song.", "Her second single, written and produced by Stock Aitken Waterman.", "She wishes she could find a man to love her, and repeats a synonym for fortunate. Five words."],
      accepts: ["I Should Be So Lucky", "i should be so lucky", "should be so lucky", "i wish i was so lucky", "I Should Be So Lucky Kylie Minogue", "kylie minogue", "kylie", "kiley minogue", "kylie minog", "Kylie Minogue", "Kylie Minogue I Should Be So Lucky", "I Should Be So Lucky by Kylie Minogue"] },
    { n: 30, song: "Cotton Eye Joe", artist: "Rednex", year: 1994, videoId: "fYnJZh5ZHIA", startSec: 0,
      clues: ["Dust off your welly boots. This old folk tune got turned into a barn dance for the 90s rave crowd.", "A Swedish-American group released this Eurodance version in 1994.", "Where did you come from, where did you go, where did you come from... Three words."],
      accepts: ["Cotton Eye Joe", "cotton eye joe", "cotton eyed joe", "cottoneye joe", "cotten eye joe", "cotton eye joe rednex", "Cotton Eye Joe Rednex", "rednex", "red nex", "Rednex", "Rednex Cotton Eye Joe", "Cotton Eye Joe by Rednex"] },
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
