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
    { n: 1, song: "Walking on Sunshine", artist: "Katrina and the Waves", year: 1985, videoId: "8TiRI7_QgVI", startSec: 0,
      clues: ["Put the umbrella away. If this 1985 pop hit doesn't cheer you up, nothing will!","The lead singer also won Eurovision for the United Kingdom in 1997.","The singer's spirits are so high that nothing could bring her down, and she's treading on bright weather. Three words."],
      accepts: ["Walking on Sunshine","walking on sunshine","walkin on sunshine","im walking on sunshine","walking in sunshine","Walking on Sunshine Katrina and the Waves","katrina and the waves","katrina and waves","katrina","katrina waves","Katrina and the Waves","Katrina and the Waves Walking on Sunshine","Walking on Sunshine by Katrina and the Waves"] },
    { n: 2, song: "Billie Jean", artist: "Michael Jackson", year: 1982, videoId: "Zi_XLOBDo_Y", startSec: 1,
      clues: ["A famous white glove, a sparkling pavement and a moonwalk that stopped the world.","The second single from the 1982 album Thriller, by the King of Pop.","The lady is not his lover, and he insists the kid is not his son. Two words, a woman's name."],
      accepts: ["Billie Jean","billie jean","billy jean","billie jean michael jackson","billy jean michael jackson","michael jackson","michael jackon","micheal jackson","mj","Michael Jackson","Michael Jackson Billie Jean","Billie Jean by Michael Jackson"] },
    { n: 3, song: "Careless Whisper", artist: "George Michael", year: 1984, videoId: "izGwDsrQ1eQ", startSec: 0,
      clues: ["Dim the lights. That famous saxophone solo means it's time for a slow dance and a cuddle.","A 1984 number one for the former Wham! singer, released as Wham! featuring him in the US.","Guilty feet have got no rhythm, and the singer is never gonna dance again. Two words."],
      accepts: ["Careless Whisper","careless whisper","careless wisper","carless whisper","careless whispers","careless whisper george michael","george michael","George Michael","George Michael Careless Whisper","Careless Whisper by George Michael"] },
    { n: 4, song: "U Can't Touch This", artist: "MC Hammer", year: 1990, videoId: "otCpCn0l4Wo", startSec: 0,
      clues: ["Clear some extra space on the floor. These extremely baggy trousers need room to move!","A 1990 rap hit that sampled the bassline from Rick James's \"Super Freak\".","The intro starts with the famous shout announcing the rapper's own moment in time. Four words."],
      accepts: ["U Can't Touch This","you cant touch this","u cant touch this","you cannot touch this","cant touch this","ucanttouchthis","stop hammer time","hammer time","U Can't Touch This MC Hammer","mc hammer","m c hammer","mchammer","MC Hammer","MC Hammer U Can't Touch This","U Can't Touch This by MC Hammer"] },
    { n: 5, song: "Wake Me Up Before You Go-Go", artist: "Wham!", year: 1984, videoId: "pIgZ7gMze7A", startSec: 0,
      clues: ["Big hair, baggy slogan T-shirts and a very cheerful duo bouncing about. It's 1984!","George Michael and Andrew Ridgeley's duo had a UK number one with this in 1984.","Jitterbug! The singer doesn't want to miss it when his baby does that. Six words."],
      accepts: ["Wake Me Up Before You Go-Go","wake me up before you go go","wake me up before you gogo","wake me up before you go","wake me up before you go go wham","wham","wham!","Wham!","Wham! Wake Me Up Before You Go-Go","Wake Me Up Before You Go-Go by Wham!"] },
    { n: 6, song: "I Will Survive", artist: "Gloria Gaynor", year: 1978, videoId: "FHhZPp08s74", startSec: 0,
      clues: ["This was first released on the B-side of a single, then became the ultimate break-up anthem.","Released in 1978 by a New Jersey-born singer who had topped the charts with the disco song \"Never Can Say Goodbye\".","At first I was afraid, I was petrified... now the singer tells her ex to walk out the door. Three words."],
      accepts: ["I Will Survive","i will survive","ill survive","ive survived","I Will Survive Gloria Gaynor","gloria gaynor","gloria gainer","gloria ganor","Gloria Gaynor","Gloria Gaynor I Will Survive","I Will Survive by Gloria Gaynor"] },
    { n: 7, song: "(I've Had) The Time of My Life", artist: "Bill Medley & Jennifer Warnes", year: 1987, videoId: "4BQLE_RrTSU", startSec: 2,
      clues: ["Nobody puts Baby in a corner. Get ready for the big lift at the end of the night!","The Oscar-winning song from the 1987 film Dirty Dancing, sung as a duet.","Now I've had the time of my life, no, I never felt like this before. Six words."],
      accepts: ["(I've Had) The Time of My Life","the time of my life","ive had the time of my life","i've had the time of my life","time of my life","ive had the time of my life bill medley","bill medley","jennifer warnes","bill medley and jennifer warnes","Bill Medley & Jennifer Warnes","Bill Medley & Jennifer Warnes (I've Had) The Time of My Life","(I've Had) The Time of My Life by Bill Medley & Jennifer Warnes"] },
    { n: 8, song: "Love Shack", artist: "The B-52's", year: 1989, videoId: "7puAydZ5Fbo", startSec: 0,
      clues: ["Hop in the car and follow the dirt road. Just don't tell everyone where this party is being held!","This new wave band from Georgia took its name from a famous bomber aircraft.","Bang, bang! It's a little place with a tin roof that's rusted. Two words."],
      accepts: ["Love Shack","love shack","loveshack","love shak","Love Shack The B-52's","b 52s","b52s","b 52","b52","the b 52s","b fifty twos","b52's","b-52's","The B-52's","The B-52's Love Shack","Love Shack by The B-52's"] },
    { n: 9, song: "I Wanna Dance with Somebody (Who Loves Me)", artist: "Whitney Houston", year: 1987, videoId: "eH3giaIzONA", startSec: 1,
      clues: ["The clock's ticking and the night is young. This powerhouse voice wants company on the floor.","The first single from Whitney, the 1987 second album by one of the greatest voices ever.","She wants to feel the heat with somebody, and she needs a man who'll take a chance. Starts with three words: I wanna..."],
      accepts: ["I Wanna Dance with Somebody (Who Loves Me)","i wanna dance with somebody","i want to dance with somebody","i wanna dance with somebody who loves me","wanna dance with somebody","i wanna dance with somebody whitney houston","whitney houston","whitney huston","whitney","Whitney Houston","Whitney Houston I Wanna Dance with Somebody","I Wanna Dance with Somebody by Whitney Houston"] },
    { n: 10, song: "I Want It That Way", artist: "Backstreet Boys", year: 1999, videoId: "z6Wq59qrdB0", startSec: 0,
      clues: ["Grab your hairbrush microphone. It's time to harmonise with five very polished late-90s singers.","From the 1999 album Millennium, by one of that decade's biggest boy bands.","Ain't nothing but a heartache... but the chorus insists that's how the singer wants things. Five words."],
      accepts: ["I Want It That Way","i want it that way","want it that way","I Want It That Way Backstreet Boys","backstreet boys","backstreet boy","back street boys","bsb","Backstreet Boys","Backstreet Boys I Want It That Way","I Want It That Way by Backstreet Boys"] },
    { n: 11, song: "True", artist: "Spandau Ballet", year: 1983, videoId: "AR8D2yqgQ1U", startSec: 1,
      clues: ["A smooth 1983 slow jam, perfect for a smooch at the end of the night.","A London new romantic band named after a strange dance craze of the Blitz.","So... funny how it seems, always in time but never in line for dreams. One word."],
      accepts: ["True","true","true spandau ballet","so true","Spandau Ballet","spandau ballet","spandau ballett","spandau","spandow ballet","Spandau Ballet True","True by Spandau Ballet"] },
    { n: 12, song: "Rasputin", artist: "Boney M.", year: 1978, videoId: "Nl_Eo2QzqU4", startSec: 0,
      clues: ["This historical fellow had a remarkably busy dating life, and he was even harder to get rid of.","A disco group assembled in Germany by producer Frank Farian.","Ra-ra-ra... he's described as Russia's greatest love machine. One word."],
      accepts: ["Rasputin","rasputin","rasputin boney m","rasputine","rasputen","Rasputin Boney M.","boney m","bonny m","boniem","boneym","Boney M.","Boney M. Rasputin","Rasputin by Boney M."] },
    { n: 13, song: "Girls Just Want to Have Fun", artist: "Cyndi Lauper", year: 1983, videoId: "jRr5EasAq84", startSec: 0,
      clues: ["Orange hair, wild clothes and a brilliant squeal. This 1983 anthem is all about having a good time.","Cyndi's debut solo album was called She's So Unusual.","Some boys take a beautiful girl and hide her away from the rest of the world... but these ladies just want to have fun. Six words."],
      accepts: ["Girls Just Want to Have Fun","girls just want to have fun","girls just wanna have fun","girls just want to have fun cyndi lauper","cyndi lauper","cindy lauper","cindi lauper","cyndi","Cyndi Lauper","Cyndi Lauper Girls Just Want to Have Fun","Girls Just Want to Have Fun by Cyndi Lauper"] },
    { n: 14, song: "Let's Dance", artist: "David Bowie", year: 1983, videoId: "ZoC9_udLNeU", startSec: 0,
      clues: ["Nile Rodgers produced this one, and a young Stevie Ray Vaughan played lead guitar.","The 1983 title track from the album by the singer who once played Ziggy Stardust.","Put on your red shoes... and follow a two-word invitation to the floor."],
      accepts: ["Let's Dance","lets dance","let us dance","lets dance david bowie","Let's Dance David Bowie","david bowie","bowie","david bowe","David Bowie","David Bowie Let's Dance","Let's Dance by David Bowie"] },
    { n: 15, song: "Sweet Dreams (Are Made of This)", artist: "Eurythmics", year: 1983, videoId: "qeMFqkcPYcg", startSec: 0,
      clues: ["Cropped orange hair, a man's suit and a very cold stare. This synth duo meant business.","Annie Lennox and Dave Stewart, a British duo, topped the US chart with this in 1983.","Some of them want to use you, some of them want to get used by you. Starts: ... are made of this."],
      accepts: ["Sweet Dreams (Are Made of This)","sweet dreams","sweet dreams are made of this","sweet dreams eurythmics","sweet dream","eurythmics","eurhythmics","eurythmics annie lennox","annie lennox","Eurythmics","Eurythmics Sweet Dreams","Sweet Dreams by Eurythmics"] },
    { n: 16, song: "Livin' la Vida Loca", artist: "Ricky Martin", year: 1999, videoId: "CN5hQOI__10", startSec: 0,
      clues: ["Brace yourself, the trumpets are about to kick the door down on this Latin pop explosion!","This Puerto Rican singer started out in the boy band Menudo.","She takes her man up like a roller coaster, and the Spanish part of the title means the crazy life. Four words."],
      accepts: ["Livin' la Vida Loca","livin la vida loca","living la vida loca","la vida loca","living la vita loca","livin la vida loca ricky martin","vida loca","living the vida loca","Livin' la Vida Loca Ricky Martin","ricky martin","rickey martin","ricky martinn","Ricky Martin","Ricky Martin Livin' la Vida Loca","Livin' la Vida Loca by Ricky Martin"] },
    { n: 17, song: "It's Raining Men", artist: "The Weather Girls", year: 1982, videoId: "VYTFjzvIa38", startSec: 0,
      clues: ["Forget the umbrella, ladies. This forecast is exactly what you've been waiting for!","Two former backing singers for Sylvester had a huge club hit with this in 1982.","Hallelujah! It's ... , amen! Humidity is rising, and it's coming down from the sky. Three words."],
      accepts: ["It's Raining Men","its raining men","it is raining men","raining men","its raining men weather girls","the weather girls","weather girls","weather girl","The Weather Girls","The Weather Girls It's Raining Men","It's Raining Men by The Weather Girls"] },
    { n: 18, song: "Don't Stop Me Now", artist: "Queen", year: 1978, videoId: "HgzGwKwLmgM", startSec: 0,
      clues: ["The singer calls himself a racing car, a tiger and a sex machine. Modesty clearly stayed at home.","Freddie Mercury wrote this, and his band released it on the 1978 album Jazz.","Tonight I'm gonna have myself a real good time... and nobody had better interrupt. Four words."],
      accepts: ["Don't Stop Me Now","dont stop me now","do not stop me now","dont stop me","Don't Stop Me Now Queen","queen","Queen","Queen Don't Stop Me Now","Don't Stop Me Now by Queen"] },
    { n: 19, song: "Don't You Want Me", artist: "The Human League", year: 1981, videoId: "uPudE8nDog0", startSec: 0,
      clues: ["A synth-pop argument between a man and a woman, told like a film scene.","A Sheffield band's 1981 Christmas number one in the UK.","You were working as a waitress in a cocktail bar... and now he asks her this question. Four words."],
      accepts: ["Don't You Want Me","dont you want me","don't you want me baby","dont you want me baby","dont you want me human league","the human league","human league","human leage","The Human League","The Human League Don't You Want Me","Don't You Want Me by The Human League"] },
    { n: 20, song: "You Spin Me Round (Like a Record)", artist: "Dead or Alive", year: 1984, videoId: "xyQC_PXL1G4", startSec: 0,
      clues: ["Put down your pint before this hi-NRG club classic makes your head go dizzy.","Fronted by the unforgettable Pete Burns, with his famous eye patch and huge hair.","The title compares the singer's dizzy feelings to a piece of vinyl spinning on a turntable."],
      accepts: ["You Spin Me Round (Like a Record)","you spin me round","you spin me round like a record","you spin me around","you spin me around like a record","spin me round","like a record","you spin me round right round","You Spin Me Round (Like a Record) Dead or Alive","dead or alive","deadoralive","Dead or Alive","Dead or Alive You Spin Me Round (Like a Record)","You Spin Me Round (Like a Record) by Dead or Alive"] },
    { n: 21, song: "Take On Me", artist: "a-ha", year: 1985, videoId: "djV11Xbc914", startSec: 3,
      clues: ["A comic book comes to life in one of the most famous videos of the 80s, with pencil-sketch animation.","A Norwegian trio whose singer is famous for hitting incredibly high notes.","We're talking away, and the singer asks you to ... on me. Three words."],
      accepts: ["Take On Me","take on me","take on me a-ha","take on me aha","a-ha","aha","a ha","morten harket","a-ha Take On Me","Take On Me by a-ha"] },
    { n: 22, song: "Vogue", artist: "Madonna", year: 1990, videoId: "QJ1LOC_4n0g", startSec: 0,
      clues: ["Strike a pose and freeze! Grumpy is judging everyone's angles for this next one.","Released in 1990 by the Material Girl, inspired by New York's Harlem ballroom scene.","The middle section lists screen legends including Garbo, Monroe and Dietrich. The title is also a fashion magazine."],
      accepts: ["Vogue","vogue","vogue madonna","Vogue Madonna","madonna","madona","Madonna","Madonna Vogue","Vogue by Madonna"] },
    { n: 23, song: "Tainted Love", artist: "Soft Cell", year: 1981, videoId: "XZVpR3Pk-r8", startSec: 0,
      clues: ["A dark, pulsing synth beat and a cover of a 1960s soul song that became a huge 80s hit.","Marc Almond and David Ball, a British duo, took this to number one in the UK in 1981.","Sometimes I feel I've got to run away... the singer has had enough of this kind of love. Two words."],
      accepts: ["Tainted Love","tainted love","tainted love soft cell","tainted luv","soft cell","softcell","soft sell","Soft Cell","Soft Cell Tainted Love","Tainted Love by Soft Cell"] },
    { n: 24, song: "Le Freak", artist: "Chic", year: 1978, videoId: "7PC-AcrHEKU", startSec: 0,
      clues: ["The writers came up with this after being turned away from the famous New York nightclub Studio 54.","Nile Rodgers and Bernard Edwards gave this band its famously tight guitar and bass sound.","After an extended shout, the chorus uses a French article and a wildly unusual English noun. Two words."],
      accepts: ["Le Freak","le freak","le freak chic","la freak","le freik","Le Freak Chic","chic","Chic","Chic Le Freak","Le Freak by Chic"] },
    { n: 25, song: "We Are Family", artist: "Sister Sledge", year: 1979, videoId: "uyGY2NfYpeE", startSec: 0,
      clues: ["Call your sisters and brothers over. This disco anthem is all about sticking together.","Four real-life sisters from Philadelphia, produced by Nile Rodgers and Bernard Edwards of Chic.","I got all my sisters with me, so get up everybody and sing. Three words."],
      accepts: ["We Are Family","we are family","were family","we are family sister sledge","sister sledge","sisters sledge","sister sledges","Sister Sledge","Sister Sledge We Are Family","We Are Family by Sister Sledge"] },
    { n: 26, song: "Funkytown", artist: "Lipps Inc.", year: 1980, videoId: "hbp53NNBzTw", startSec: 0,
      clues: ["This singer is desperate to get out of town and find somewhere with a much better groove.","A 1980 US number one from a Minneapolis project, sung by Cynthia Johnson.","Won't you take me to... the place in the title? One word."],
      accepts: ["Funkytown","funkytown","funky town","funky-town","funkytown lipps inc","Funkytown Lipps Inc.","lipps inc","lips inc","lipps","lipps incorporated","lipps inc.","Lipps Inc.","Lipps Inc. Funkytown","Funkytown by Lipps Inc."] },
    { n: 27, song: "Never Gonna Give You Up", artist: "Rick Astley", year: 1987, videoId: "dQw4w9WgXcQ", startSec: 0,
      clues: ["A ginger quiff, a trench coat and the internet's favourite prank. You've probably been caught by this one!","A Stockport singer produced by Stock Aitken Waterman, UK number one in 1987.","We're no strangers to love... and the singer promises he is ... gonna give you up. Five words."],
      accepts: ["Never Gonna Give You Up","never gonna give you up","never going to give you up","never gonna give you up rick astley","rick astley","rick ashley","rick astly","rickroll","rick roll","Rick Astley","Rick Astley Never Gonna Give You Up","Never Gonna Give You Up by Rick Astley"] },
    { n: 28, song: "Mambo No. 5", artist: "Lou Bega", year: 1999, videoId: "EK_LN3XEcnw", startSec: 0,
      clues: ["The singer lists so many girlfriends in this song that we hope he keeps a diary of their birthdays.","A 1999 hit based on an instrumental by Cuban bandleader Dámaso Pérez Prado, whose original numbered his tunes.","A little bit of Monica in my life, a little bit of Erica by my side..."],
      accepts: ["Mambo No. 5","mambo no 5","mambo number 5","mambo no five","mambo number five","mambo 5","mambo five","mambo","a little bit of","a little bit of monica in my life","Mambo No. 5 Lou Bega","lou bega","loubegga","lou brega","Lou Bega","Lou Bega Mambo No. 5","Mambo No. 5 by Lou Bega"] },
    { n: 29, song: "Rhythm Is a Dancer", artist: "Snap!", year: 1992, videoId: "JYIaWeVL1JM", startSec: 0,
      clues: ["A 90s dancefloor filler with a rap and a soaring chorus. Hands in the air!","A German Eurodance act fronted by the singer Thea Austin, big in 1992.","It's a passion! The title says this beat loves to move. Four words."],
      accepts: ["Rhythm Is a Dancer","rhythm is a dancer","rythm is a dancer","rhythm is the dancer","rhythm is a dancer snap","snap","snap!","Snap!","Snap! Rhythm Is a Dancer","Rhythm Is a Dancer by Snap!"] },
    { n: 30, song: "Hot Stuff", artist: "Donna Summer", year: 1979, videoId: "zx0_xHliFNo", startSec: 0,
      clues: ["This late-70s floor-filler mixes a disco beat with a surprisingly punchy rock guitar solo.","By the singer often called the Queen of Disco, from her 1979 album Bad Girls.","Tonight I want all of you tonight... the title is a two-word way of calling someone dangerously attractive."],
      accepts: ["Hot Stuff","hot stuff","hotstuff","hot stuff donna summer","Hot Stuff Donna Summer","donna summer","donna summers","donna sumner","Donna Summer","Donna Summer Hot Stuff","Hot Stuff by Donna Summer"] },
    { n: 31, song: "Karma Chameleon", artist: "Culture Club", year: 1983, videoId: "JmcA9LIIXWw", startSec: 0,
      clues: ["Plaits, a hat and lots of make-up. This singer's look was unforgettable in 1983.","Boy George's band took this to number one in the UK and the US.","Loving would be easy if your colours were like my dreams, red gold and green. Two words."],
      accepts: ["Karma Chameleon","karma chameleon","karma chamelion","karma cameleon","karma chameleon culture club","culture club","cultureclub","boy george","Culture Club","Culture Club Karma Chameleon","Karma Chameleon by Culture Club"] },
    { n: 32, song: "Agadoo", artist: "Black Lace", year: 1984, videoId: "ml1dX29PPCQ", startSec: 0,
      clues: ["Get ready for a conga line, some bruised toes, and a lot of people pretending to push and shake things.","A British novelty duo who also recorded \"Superman\" and \"Do the Conga\".","Push pineapple, shake the tree... and the title is a single made-up-sounding word."],
      accepts: ["Agadoo","agadoo","agadoo doo doo","agadoo black lace","aggadoo","agadoo agadoo","Agadoo Black Lace","black lace","blacklace","Black Lace","Black Lace Agadoo","Agadoo by Black Lace"] },
    { n: 33, song: "What Is Love", artist: "Haddaway", year: 1993, videoId: "zGG4kWoN8Zc", startSec: 0,
      clues: ["A 90s club classic, later made even more famous by two head-bobbing car salesmen on TV.","A Trinidad-born singer based in Germany had a huge European hit with this in 1993.","Baby, don't hurt me, don't hurt me, no more. Three words, a question."],
      accepts: ["What Is Love","what is love","whats love","what is love baby dont hurt me","what is love haddaway","haddaway","hadaaway","haddaway what is love","Haddaway","Haddaway What Is Love","What Is Love by Haddaway"] },
    { n: 34, song: "You're the One That I Want", artist: "John Travolta & Olivia Newton-John", year: 1978, videoId: "e__Pp4FxsjU", startSec: 0,
      clues: ["Tight black trousers, a perm and a funfair. Sandy has had a makeover!","A duet from the 1978 film Grease, sung by Danny and Sandy.","I got chills, they're multiplying... and the singer tells the other one that they're the one. Six words."],
      accepts: ["You're the One That I Want","youre the one that i want","your the one that i want","you are the one that i want","the one that i want","youre the one that i want grease","grease","john travolta","olivia newton john","olivia newton-john","travolta","John Travolta & Olivia Newton-John","You're the One That I Want by John Travolta & Olivia Newton-John"] },
    { n: 35, song: "Blue (Da Ba Dee)", artist: "Eiffel 65", year: 1998, videoId: "kyzIQKuSqBs", startSec: 0,
      clues: ["In this singer's world, his house, his window and even his thoughts are all the same colour.","An Italian electronic trio named after the famous landmark in Paris.","The chorus goes da ba dee, da ba daa. The main title is that colour. One word."],
      accepts: ["Blue (Da Ba Dee)","blue","blue da ba dee","da ba dee","dabadee","da ba dee da ba di","da ba dee da ba daa","blue daba dee","Blue (Da Ba Dee) Eiffel 65","eiffel 65","eiffel65","eiffel sixty five","eiffel","Eiffel 65","Eiffel 65 Blue (Da Ba Dee)","Blue (Da Ba Dee) by Eiffel 65"] },
    { n: 36, song: "Come On Eileen", artist: "Dexys Midnight Runners", year: 1982, videoId: "6BODDyZRF6A", startSec: 0,
      clues: ["Dungarees, a headband and a fiddle. This band looked like they worked on a farm!","Kevin Rowland's band had a UK and US number one with this in 1982.","Poor old Johnny Ray sounded sad upon the radio... then the singer calls a girl's name. Three words."],
      accepts: ["Come On Eileen","come on eileen","come on eileene","come on aileen","come on eileen dexys","dexys midnight runners","dexys","dexy's midnight runners","dexy midnight runners","kevin rowland","Dexys Midnight Runners","Dexys Midnight Runners Come On Eileen","Come On Eileen by Dexys Midnight Runners"] },
    { n: 37, song: "Believe", artist: "Cher", year: 1998, videoId: "nZXRV4MezEw", startSec: 1,
      clues: ["A famous wobbly robot voice effect on the vocals started a whole trend in pop.","The Goddess of Pop had a worldwide number one with this in 1998, aged 52.","Do you ... in life after love? I can feel something inside me say... One word."],
      accepts: ["Believe","believe","believe cher","do you believe in life after love","cher","cher believe","Cher","Cher Believe","Believe by Cher"] },
    { n: 38, song: "Superstition", artist: "Stevie Wonder", year: 1972, videoId: "ftdZ363R9kQ", startSec: 0,
      clues: ["Avoid ladders and black cats on your way to the floor. This 1972 funk classic takes bad luck very seriously.","Written and performed by a legendary Motown singer, with a distinctive clavinet riff.","When you believe in things you don't understand, then you suffer. The singer lists black cats and broken mirrors. One word."],
      accepts: ["Superstition","superstition","superstitions","superstision","Superstition Stevie Wonder","stevie wonder","stephen wonder","stevie wander","steven wonder","Stevie Wonder","Stevie Wonder Superstition","Superstition by Stevie Wonder"] },
    { n: 39, song: "Murder on the Dancefloor", artist: "Sophie Ellis-Bextor", year: 2001, videoId: "hAx6mYeC6pY", startSec: 4,
      clues: ["A sparkly 2001 disco hit, back in fashion after a famous dancing scene in a 2023 film.","A British singer who was once in the band Theaudience.","It's ... on the dancefloor, but you better not kill the groove. Four words."],
      accepts: ["Murder on the Dancefloor","murder on the dancefloor","murder on the dance floor","murder on the dancefloor sophie ellis bextor","sophie ellis bextor","sophie ellis-bextor","sophie ellis bexter","sophie ellis bextors","Sophie Ellis-Bextor","Sophie Ellis-Bextor Murder on the Dancefloor","Murder on the Dancefloor by Sophie Ellis-Bextor"] },
    { n: 40, song: "I'm So Excited", artist: "The Pointer Sisters", year: 1982, videoId: "8iwBM_YB1sE", startSec: 2,
      clues: ["Three sisters from California, and a song that sounds like a plane about to take off.","A family girl group who also sang \"Jump (For My Love)\" and \"Neutron Dance\".","And I just can't hide it, the singer is about to lose control and thinks she likes it. Three words."],
      accepts: ["I'm So Excited","im so excited","i am so excited","so excited","im so excited pointer sisters","the pointer sisters","pointer sisters","pointer sister","pointers sisters","The Pointer Sisters","The Pointer Sisters I'm So Excited","I'm So Excited by The Pointer Sisters"] },
    { n: 41, song: "Hey Ya!", artist: "OutKast", year: 2003, videoId: "-7XnDlYY9qw", startSec: 0,
      clues: ["Shake it like a Polaroid picture! This 2003 party song had everyone moving.","André 3000 and Big Boi, the Atlanta hip-hop duo, released this on the album Speakerboxxx/The Love Below.","The singer asks if you'll be his girl, and shouts two words: ... !"],
      accepts: ["Hey Ya!","hey ya","hey yah","hey ya outkast","outkast","outkast hey ya","out kast","andre 3000","OutKast","OutKast Hey Ya!","Hey Ya! by OutKast"] },
    { n: 42, song: "I Should Be So Lucky", artist: "Kylie Minogue", year: 1987, videoId: "3_TvpBwSZDM", startSec: 0,
      clues: ["A star from the Australian soap Neighbours left Ramsay Street for this chart-topping pop song.","Her second single, written and produced by Stock Aitken Waterman.","She wishes she could find a man to love her, and repeats a synonym for fortunate. Five words."],
      accepts: ["I Should Be So Lucky","i should be so lucky","should be so lucky","i wish i was so lucky","I Should Be So Lucky Kylie Minogue","kylie minogue","kylie","kiley minogue","kylie minog","Kylie Minogue","Kylie Minogue I Should Be So Lucky","I Should Be So Lucky by Kylie Minogue"] },
    { n: 43, song: "Disco Inferno", artist: "The Trammps", year: 1976, videoId: "qH214ZLGib4", startSec: 0,
      clues: ["This 70s disco floor-filler was later used on the Saturday Night Fever soundtrack.","A Philadelphia soul group whose lead singer was Jimmy Ellis.","Burn, baby, burn! The dance floor is on fire in this one. Two words."],
      accepts: ["Disco Inferno","disco inferno","disco inferno trammps","the trammps","trammps","tramps","the tramps","The Trammps","The Trammps Disco Inferno","Disco Inferno by The Trammps"] },
    { n: 44, song: "Crazy in Love", artist: "Beyoncé ft. Jay-Z", year: 2003, videoId: "ViwtNLUqkMY", startSec: 0,
      clues: ["A blaring horn sample from the 70s and a bootylicious superstar going solo.","Beyoncé's first solo single, from her 2003 album Dangerously in Love, featuring her future husband.","Got me looking so crazy right now, your love's got me looking so crazy. Three words."],
      accepts: ["Crazy in Love","crazy in love","crazy in luv","crazy in love beyonce","beyonce","beyoncé","beyonce and jay z","jay z","beyonce crazy in love","Beyoncé","Beyoncé Crazy in Love","Crazy in Love by Beyoncé"] },
    { n: 45, song: "Play That Funky Music", artist: "Wild Cherry", year: 1976, videoId: "BHcYFxU4fMo", startSec: 1,
      clues: ["A white rock band walked into a funk club and got told what to play. So they did!","A band from Steubenville, Ohio, had their only big hit with this in 1976.","Lay down the boogie and ... that funky music, white boy. Four words."],
      accepts: ["Play That Funky Music","play that funky music","play that funky music white boy","play that funky music wild cherry","wild cherry","wildcherry","wild cherries","Wild Cherry","Wild Cherry Play That Funky Music","Play That Funky Music by Wild Cherry"] },
    { n: 46, song: "I Gotta Feeling", artist: "The Black Eyed Peas", year: 2009, videoId: "uSD4vsh1zDA", startSec: 1,
      clues: ["Fill up your glasses and grab your friends. This 2009 party starter is about to begin!","will.i.am, Fergie, apl.de.ap and Taboo had a huge hit from the album The E.N.D.","That tonight's gonna be a good night, that tonight's gonna be a good, good night. Three words."],
      accepts: ["I Gotta Feeling","i gotta feeling","i got a feeling","ive got a feeling","gotta feeling","i gotta feeling black eyed peas","black eyed peas","the black eyed peas","black eye peas","blackeyed peas","The Black Eyed Peas","The Black Eyed Peas I Gotta Feeling","I Gotta Feeling by The Black Eyed Peas"] },
    { n: 47, song: "Cotton Eye Joe", artist: "Rednex", year: 1994, videoId: "fYnJZh5ZHIA", startSec: 0,
      clues: ["Dust off your welly boots. This old folk tune got turned into a barn dance for the 90s rave crowd.","A Swedish-American group released this Eurodance version in 1994.","Where did you come from, where did you go, where did you come from... Three words."],
      accepts: ["Cotton Eye Joe","cotton eye joe","cotton eyed joe","cottoneye joe","cotten eye joe","cotton eye joe rednex","Cotton Eye Joe Rednex","rednex","red nex","Rednex","Rednex Cotton Eye Joe","Cotton Eye Joe by Rednex"] },
    { n: 48, song: "Pump Up the Jam", artist: "Technotronic", year: 1989, videoId: "9EcjWd-O4jI", startSec: 0,
      clues: ["A Belgian dance hit from 1989, with a rap that tells you to get the party going.","The rapper was actually Ya Kid K, though the model Felly lip-synced in the video.","Pump it up, while your feet are stomping... three words, starting with Pump."],
      accepts: ["Pump Up the Jam","pump up the jam","pump up the jam technotronic","pump it up the jam","technotronic","teknotronic","techno tronic","Technotronic","Technotronic Pump Up the Jam","Pump Up the Jam by Technotronic"] },
    { n: 49, song: "Groove Is in the Heart", artist: "Deee-Lite", year: 1990, videoId: "etviGf1uWlg", startSec: 2,
      clues: ["Day-glo colours, a funky bassline and a sample of Vernon Burch. Pure 1990 fun.","Lady Miss Kier was the singer in this New York dance trio.","We'll be dancing and singing and movin' to the groovin', because the ... is in the heart. Five words."],
      accepts: ["Groove Is in the Heart","groove is in the heart","the groove is in the heart","groove is in the heart deee lite","deee-lite","deee lite","deeelite","dee lite","d lite","Deee-Lite","Deee-Lite Groove Is in the Heart","Groove Is in the Heart by Deee-Lite"] },
    { n: 50, song: "Smooth Operator", artist: "Sade", year: 1984, videoId: "4TYv2PhG89A", startSec: 1,
      clues: ["Sultry sax and a cool, smoky voice. Time to sway with a drink in your hand.","A British band named after their Nigerian-born lead singer, from the 1984 album Diamond Life.","He's a ... , coast to coast, LA to Chicago. Two words."],
      accepts: ["Smooth Operator","smooth operator","smooth operator sade","smooth operater","sade","sharade","sade adu","Sade","Sade Smooth Operator","Smooth Operator by Sade"] }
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
