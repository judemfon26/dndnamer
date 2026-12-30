// DnDNamer Discord interactions — single-file Cloudflare Worker bundle.
// Set env var DISCORD_PUBLIC_KEY (public, not secret). Optional KV binding BANK.
// DnDNamer naming engine — generated bundle, do not edit by hand.
// Source: dndnamer.com repo data/*.js + lib/generate.js
// Regenerate: node integrations/shared/build-engine-bundle.mjs
// Phonotactic profiles. Each race defines syllable onsets/nuclei/codas so generated
// names are plausible IN THAT STYLE rather than random letter soup. `seeds` are
// canonical examples used to anchor quality; `lore` gives each page unique prose.
const CORE = {
  elf: {
    label: "Elf", genre: ["dnd","fantasy","lotr","skyrim","druid"],
    onset: ["Ae","Ael","Al","Ar","Cel","Ela","El","Fae","Fi","Gal","Il","Lae","Leg","Lin","Lor","Mel","Mir","Nae","Nim","Ri","Sil","Tha","Thra","Va","Ya"],
    mid:   ["la","ri","the","na","do","li","ra","ni","va","lo","me","se","ya","wen","dre","ith"],
    coda:  ["riel","wen","dir","las","ion","eth","iel","ien","aur","or","ara","ael","yn","il","ath"],
    syl:   [2,3,3,4], gendered: true,
    female: ["riel","wen","eth","ara","iel","yn","ien"],
    male:   ["dir","las","ion","aur","or","ath","il"],
    seeds: ["Legolas","Galadriel","Elrond","Arwen","Thranduil","Celeborn","Nimrodel","Fingolfin"],
    lore: "Elven names flow with open vowels and liquid consonants — l, r, and n do most of the work, and hard stops are rare. The style descends from Tolkien's Sindarin and Quenya, where names were built from meaningful roots: <em>gal</em> (light), <em>sil</em> (shine), <em>lor</em> (gold). Female names often close on -riel, -wen or -eth; male names on -dir, -las or -ion."
  },
  dwarf: {
    label: "Dwarf", genre: ["dnd","fantasy","lotr","skyrim","viking"],
    onset: ["Bal","Bar","Bof","Bom","Dur","Dwa","Far","Gim","Glo","Gro","Kil","Nal","Nor","Oin","Thor","Thra","Tho","Dain","Bru","Kaz","Mor","Grim"],
    mid:   ["in","ur","ar","or","um","ok","ad","un","ig","ral"],
    coda:  ["in","li","ur","ain","ki","rim","din","grim","borg","nar","dan","rok","mir"],
    syl:   [2,2,3], gendered: true,
    female: ["a","dis","hild","ra","na","wyn"],
    male:   ["in","li","ur","ain","rim","din","nar"],
    seeds: ["Thorin","Gimli","Balin","Dwalin","Dain","Bombur","Gloin","Nori"],
    lore: "Dwarven names are short, blunt and consonant-heavy — built to be shouted across a forge. Doubled consonants and hard stops (b, d, g, k, th) dominate, and vowels stay tight. Most run two syllables, and the Norse <em>Dvergatal</em> is the ancestor of nearly every dwarf name in modern fantasy."
  },
  orc: {
    label: "Orc", genre: ["dnd","fantasy","wow","lotr","skyrim"],
    onset: ["Az","Bol","Dur","Gor","Gru","Gul","Kra","Lug","Mog","Naz","Ok","Rag","Sha","Thok","Ug","Ur","Var","Zag","Grish","Muz"],
    mid:   ["ga","ru","na","du","mo","ka","zu","gra","bu","tha"],
    coda:  ["nak","gash","dush","rak","muk","zog","tar","gul","hai","kar","thak","grum","luk"],
    syl:   [2,2,3], gendered: true,
    female: ["ga","sha","na","ka","ra","zha"],
    male:   ["nak","gash","rak","zog","thak","grum","luk"],
    seeds: ["Grishnakh","Ugluk","Azog","Bolg","Gorbag","Lugdush","Shagrat","Muzgash"],
    lore: "Orcish names are guttural and percussive — back-of-the-throat consonants (g, k, kh, z, gh) with clipped vowels. They're designed to sound harsh spoken aloud. Tolkien built the Black Speech to be deliberately unpleasant, and most orc naming since follows that lead: heavy clusters, abrupt endings."
  },
  dragonborn: {
    label: "Dragonborn", genre: ["dnd"],
    onset: ["Arj","Bal","Bhar","Don","Ghes","Hesk","Kris","Med","Mehen","Nad","Pand","Patr","Rhog","Sham","Tor","Turn","Vash","Zek","Kepesh","Ophin"],
    mid:   ["ha","as","rin","es","ka","ash","in","ur","ath"],
    coda:  ["ar","ash","inn","kar","rash","thar","ax","ion","aan","esh","urn","oth"],
    syl:   [2,3,3], gendered: true,
    female: ["ann","ala","ira","esh","ith","ara"],
    male:   ["ar","ash","kar","thar","ax","urn","oth"],
    seeds: ["Arjhan","Balasar","Bharash","Donaar","Ghesh","Heskan","Kriv","Medrash","Mehen","Nadarr"],
    lore: "Dragonborn names carry a draconic weight — hard aspirates (kh, th, sh, gh) and a strong first syllable, as if each name begins with an exhale of flame. In D&D lore a dragonborn's clan name comes first and matters most; personal names are secondary. Names tend to end on a consonant, giving them a finished, declarative sound."
  },
  tiefling: {
    label: "Tiefling", genre: ["dnd"],
    onset: ["Ak","Am","Bar","Cri","Dam","Ea","Hel","Iad","Kai","Lea","Mel","Mor","Nem","Ori","Pel","Rie","Sko","Ther","Val","Zar","Mal","Xa"],
    mid:   ["me","na","ri","tha","lo","se","va","kri","zi","mo"],
    coda:  ["nos","kos","ris","thus","zar","iel","eth","ax","or","ia","us","yn"],
    syl:   [2,3,3], gendered: true,
    female: ["ia","eth","ris","iel","ana","yn"],
    male:   ["nos","kos","thus","zar","ax","or","us"],
    seeds: ["Akmenos","Damakos","Iados","Kairon","Leucis","Melech","Mordai","Skamos","Therai","Zarael"],
    lore: "Tiefling names split two ways: infernal names borrowed from the Nine Hells — sibilant, Greek- and Latin-tinged, ending in -os, -is or -us — and 'virtue names' like Hope, Sorrow or Reverence, chosen by tieflings rejecting their heritage. The infernal style leans on s, z, k and th for a cold, formal edge."
  },
  halfling: {
    label: "Halfling", genre: ["dnd","fantasy","lotr"],
    onset: ["Al","Bil","Ban","Cor","Dro","Eve","Fro","Ger","Hil","Lid","Mer","Mil","Nes","Ose","Per","Pip","Rose","Sam","Ted","Wil","Bung","Fal"],
    mid:   ["do","de","li","bo","ri","ge","co","mi","fa"],
    coda:  ["ic","o","le","by","don","wise","foot","buck","tuck","ger","win","cot"],
    syl:   [2,3], gendered: true,
    female: ["a","ie","y","lda","rose","na"],
    male:   ["o","ic","by","don","ger","win"],
    seeds: ["Bilbo","Frodo","Samwise","Peregrin","Meriadoc","Rosie","Lobelia","Bungo"],
    lore: "Halfling names are warm, homely and faintly rural-English — soft consonants, cheerful open endings, and a fondness for -o on male names. Surnames read like village life: Underhill, Proudfoot, Goodbarrel. The whole register is deliberately unheroic, which is exactly the joke."
  },
  human_nordic: {
    label: "Nordic", genre: ["skyrim","fantasy","viking","historical"],
    onset: ["Ast","Bjor","Ei","Erl","Frey","Gun","Hal","Har","Ing","Jor","Kje","Leif","Mag","Ol","Rag","Sig","Skj","Sten","Thor","Ulf","Vig","Ylv"],
    mid:   ["var","dis","borg","gar","hild","mund","stein","valdr","rik"],
    coda:  ["ar","son","sen","dis","hild","borg","gard","ulf","rik","mund","stein","var","ny"],
    syl:   [2,3], gendered: true,
    female: ["dis","hild","borg","ny","rid","veig","run"],
    male:   ["ar","son","ulf","rik","mund","stein","var"],
    seeds: ["Ragnar","Bjorn","Sigrid","Astrid","Leif","Gunnar","Ylva","Thorstein"],
    lore: "Nordic names are compound words: two meaningful roots welded together. <em>Sig</em> (victory) + <em>rid</em> (rider) gives Sigrid; <em>Thor</em> + <em>stein</em> gives Thorstein. Male names commonly end -ar, -ulf or -stein; female names -dis, -hild, -run or -veig. This is the register Skyrim borrows almost wholesale."
  },
  human_celtic: {
    label: "Celtic", genre: ["fantasy","historical","druid"],
    onset: ["Aed","Aoi","Bran","Bri","Cael","Cia","Con","Dei","Don","Ea","Fin","Gwe","Ir","Lio","Mae","Mor","Nia","Oi","Rho","Ron","Sea","Tea"],
    mid:   ["dh","gh","bh","nn","ll","rr","ai","ea","io"],
    coda:  ["an","in","ach","aid","aine","wen","rid","gan","ath","eth","nn","agh"],
    syl:   [2,3], gendered: true,
    female: ["aine","wen","id","a","na","eth"],
    male:   ["an","in","ach","gan","ath","aid"],
    seeds: ["Aedan","Brannagh","Caoimhe","Fionn","Niamh","Rhoswen","Morrigan","Eirian"],
    lore: "Celtic names lean on lenited consonant pairs — bh, dh, gh, mh — that soften the sound, plus vowel clusters that look impossible and read musically. Irish, Welsh and Scots Gaelic each tilt differently: Welsh loves w as a vowel (Gwen, Rhys), Irish loves the -ach and -aid endings."
  },
  drow: {
    label: "Drow", genre: ["dnd","fantasy"],
    onset: ["Ala","Bri","Dri","Ely","Fae","Ilv","Jhael","Mal","Nal","Phar","Qui","Ril","Sza","Tri","Vier","Xull","Yas","Zar","Vel","Nym"],
    mid:   ["za","ry","thi","na","ael","in","ra","va","ss"],
    coda:  ["ice","iss","ryn","dra","zzt","une","ael","yl","ath","kra","ynn","ara"],
    syl:   [2,3,3], gendered: true,
    female: ["ice","iss","ynn","ara","dra","une"],
    male:   ["zzt","ryn","ael","yl","ath","kra"],
    seeds: ["Drizzt","Malice","Vierna","Briza","Jarlaxle","Quenthel","Zaknafein","Yasraena"],
    lore: "Drow names are elven phonology twisted darker — the same liquid l/r base, but shot through with z, x, ss and doubled consonants that give them a hiss. Drow society is matriarchal, so female names carry the noble weight and often end in -ice, -iss or -ynn."
  },
  gnome: {
    label: "Gnome", genre: ["dnd","fantasy","wow"],
    onset: ["Alv","Bim","Boddy","Ceb","Dim","Erky","Fon","Fro","Gim","Glim","Gerb","Jeb","Kel","Nam","Ori","Qua","Roon","Sep","Tor","Wren","Zook","Fizz"],
    mid:   ["ble","dle","gle","kin","nock","ple","tle","wid","zzle","bit"],
    coda:  ["nock","bles","kin","wocket","gen","dle","fizz","spark","cog","widget","bit","top"],
    syl:   [2,3,3], gendered: true,
    female: ["a","ella","ina","ie","enn","bell"],
    male:   ["nock","kin","gen","o","us","ble"],
    seeds: ["Boddynock","Fonkin","Glim","Erky","Zook","Bimpnottin","Roondar","Quazzle"],
    lore: "Gnome names are playful and machine-adjacent — clattering consonant clusters (zz, ck, gl, sp) that sound like small moving parts. The register is deliberately comic: gnomes in most settings are tinkers and illusionists, and their names carry that whirring, slightly absurd energy."
  },
};

// Cultural / genre variants layered on top of the phonotactic cores above.
const VARIANTS = {
  elf:  ["wood","high","dark","moon","sun","blood","night","snow","sea","forest"],
  dwarf:["mountain","hill","fire","iron","stone","deep","frost"],
  orc:  ["war","blood","iron","shadow","fire","clan"],
  human_nordic: ["viking","skyrim","norse","warrior","shield-maiden"],
  human_celtic: ["irish","welsh","scottish","gaelic","druid"],
  drow: ["noble","house","underdark"],
  gnome:["forest","rock","deep","tinker"],
};

// Second wave: the highest-search-volume D&D/fantasy races not in the core set.
const RACES2 = {
  tabaxi: {
    label: "Tabaxi", genre: ["dnd"],
    onset: ["Cloud","Claw","Cinder","Crest","Jade","Skit","Whis","Purr","Mist","Swift","Night","Sand","Dust","Ember","Quick","Silent","Shadow","Amber","Rust","Flick","Pounce"],
    mid: ["on","er","ing","le","a","i","o"],
    coda: ["paw","claw","tail","whisker","step","leap","pounce","song","dancer","chaser","stalker","prowl","purr","hunter"],
    syl: [2], gendered: false,
    seeds: ["Cloud on the Mountaintop","Jade Shoe","Skit","Whisper","Five Timber","Left-Handed Hummingbird"],
    lore: "Tabaxi names are clan-given descriptive phrases, not words — poetic compounds drawn from a memorable event, an omen, or a trait. A full name reads like a short image (\"Cloud on the Mountaintop\"), and tabaxi shorten it to a one- or two-syllable nickname in everyday use. The register borrows heavily from Mesoamerican naming, where names described rather than labelled."
  },
  goblin: {
    label: "Goblin", genre: ["dnd","fantasy","wow"],
    onset: ["Gnar","Snik","Riz","Grib","Zek","Krik","Nub","Skab","Wort","Yip","Gob","Snag","Fizz","Grit","Blik","Murk","Skig","Nix"],
    mid: ["ik","ub","az","it","og","ug","er","ib"],
    coda: ["nose","tooth","snik","gob","nak","zit","grub","wart","fang","rot","skab","bug","git","zap"],
    syl: [2,2,3], gendered: true,
    female: ["ga","iz","na","zi","ka","itch"],
    male: ["nose","tooth","nak","grub","wart","git","zap"],
    seeds: ["Gnarzik","Sniktooth","Rizzgrub","Grib","Zekwart","Yipnose"],
    lore: "Goblin names are short, spiky and faintly disgusting — clipped syllables built on k, z, g and b, usually welded to a crude descriptor. They're insults as often as names, and goblins swap them freely when one sticks better. The comedy is the point: a goblin called Sniktooth earned it."
  },
  kobold: {
    label: "Kobold", genre: ["dnd"],
    onset: ["Ark","Dek","Gar","Kip","Meep","Nal","Orn","Rask","Sniv","Tik","Vok","Yip","Zar","Grik","Skiv","Deth"],
    mid: ["ik","ar","el","ir","ok","ur","an"],
    coda: ["tik","nar","rik","ok","ith","az","ux","esk","ar","ip","ekk","olt"],
    syl: [2,2,3], gendered: true,
    female: ["ka","ni","sa","ith","la","ee"],
    male: ["tik","nar","rik","ok","az","ux","olt"],
    seeds: ["Arktik","Meep","Deknar","Sniv","Yiprik","Vokoz"],
    lore: "Kobold names are draconic phonology shrunk down — the same hard k, th and z sounds as dragonborn, but compressed into one or two clipped syllables. Kobolds revere dragons and name themselves in imitation, which produces something that sounds like a very small creature doing a very large accent."
  },
  aasimar: {
    label: "Aasimar", genre: ["dnd"],
    onset: ["Ara","Cael","Dawn","Eli","Gab","Hal","Isra","Lum","Mika","Nath","Ori","Rae","Sera","Thal","Uri","Zeph","Sol","Aur"],
    mid: ["ri","tha","el","na","mi","la","se","va"],
    coda: ["iel","ael","riel","phon","dawn","light","eth","ara","ion","us","aim","ora"],
    syl: [2,3,3], gendered: true,
    female: ["iel","ara","eth","ora","ael","ina"],
    male: ["iel","ion","us","phon","aim","ael"],
    seeds: ["Ariel","Caelum","Seraphiel","Uriel","Dawnbringer","Mikael"],
    lore: "Aasimar names carry celestial weight — they lean on the Hebrew angelic suffix -el (\"of God\"), long open vowels, and light imagery. The result sits deliberately close to real angelic names (Uriel, Gabriel, Raphael) without copying them, giving aasimar the sound of something descended rather than born."
  },
  firbolg: {
    label: "Firbolg", genre: ["dnd","druid"],
    onset: ["Bram","Caer","Cairn","Clay","Dun","Fal","Gorm","Hae","Loch","Mor","Nuall","Oak","Rowan","Tarn","Thal","Wyn","Bir","Fen"],
    mid: ["a","o","ea","ui","ea","ar","en"],
    coda: ["wood","moss","stone","root","glen","fell","holt","mire","bark","thorn","brook","hollow","dale"],
    syl: [2], gendered: false,
    seeds: ["Bramblewood","Caerfell","Duinmoss","Rowanroot","Gormstone","Fenhollow"],
    lore: "Firbolg names read like places, because to a firbolg the distinction barely exists. They compound a Gaelic-tinged first element with a landscape feature — wood, moss, stone, hollow — which is how a people who consider themselves part of the forest would name themselves. Soft, slow and unhurried in the mouth."
  },
  genasi: {
    label: "Genasi", genre: ["dnd"],
    onset: ["Ash","Cin","Ember","Flint","Gale","Ig","Pyr","Quar","Sear","Tor","Zeph","Bris","Cur","Ond","Tide","Vor","Terra","Cael"],
    mid: ["a","i","el","ar","on","ur","ia"],
    coda: ["ara","ith","on","ax","ire","us","ana","eth","or","ya","al","ux"],
    syl: [2,3,3], gendered: true,
    female: ["ara","ana","ya","ith","ia","eth"],
    male: ["on","ax","us","or","al","ux"],
    seeds: ["Ashara","Pyron","Zephyra","Emberith","Torax","Galeus"],
    lore: "Genasi names encode an element. Fire genasi take names with hard, bright consonants and -ax or -ire endings; water genasi take flowing liquids and open vowels; air genasi favour sibilants; earth genasi favour heavy stops. The elemental root usually sits at the front of the name, so you hear what someone is before you hear who."
  },
  goliath: {
    label: "Goliath", genre: ["dnd"],
    onset: ["Aukan","Eglath","Gae","Ilikan","Kavaki","Keo","Lo","Manneo","Nalla","Orilo","Paavu","Tha","Uthal","Vaunea","Thotham","Kuhrin"],
    mid: ["ki","tha","va","na","lo","ku","ra"],
    coda: ["kan","thal","vak","nea","tham","lo","rin","ath","uma","ki","van"],
    syl: [2], gendered: false,
    seeds: ["Aukan","Eglath","Kavaki","Thotham","Vaunea","Ilikan"],
    lore: "Goliath names come in three parts: a birth name, a nickname earned through deeds, and a clan name. The birth names are long and vowel-rich with a rolling three-or-four-syllable rhythm, and they carry no gender — goliath culture judges by accomplishment, not by who you were born as. The nickname is the one that actually gets used."
  },
  warforged: {
    label: "Warforged", genre: ["dnd"],
    onset: ["Bul","Crag","Cog","Clank","Dent","Ferro","Gird","Hammer","Iron","Lock","Mend","Nail","Plate","Rivet","Sever","Tor","Vault","Wrench","Bolt","Anvil"],
    mid: ["er","on","ic","al","um","ard"],
    coda: ["wall","edge","hammer","bolt","gear","plate","forge","shard","spike","clamp","vice","brand","strike"],
    syl: [2], gendered: false,
    seeds: ["Bulwark","Ironhammer","Rivet","Crag","Dent","Lockplate"],
    lore: "Warforged aren't given names — they take them, usually from a function they performed or a trait others noticed. The result is blunt and industrial: single English nouns, or two welded together. A warforged called Bulwark held a line; one called Dent didn't dodge. There's no gender in the naming because there's no gender in the construction."
  },
  "yuan-ti": {
    label: "Yuan-ti", genre: ["dnd"],
    onset: ["Ss","Sith","Zass","Ssa","Hiss","Ophi","Ssur","Vess","Zeh","Ssla","Nax","Sesh","Ssz","Vipe","Zar"],
    mid: ["ss","zi","tha","ss","ar","eh","is"],
    coda: ["issk","assh","ath","sik","eth","ora","uss","iss","akk","zeh","ith"],
    syl: [2,3,3], gendered: true,
    female: ["issa","ora","eth","ith","assa"],
    male: ["issk","assh","ath","uss","akk"],
    seeds: ["Ssethissk","Zassar","Ophira","Sithuss","Hissoth","Sslaeth"],
    lore: "Yuan-ti names hiss. Doubled s and z dominate every position, and the vowels stay narrow so the sibilants carry. The effect is deliberate — yuan-ti are serpentfolk whose speech is built around a sound humans find instinctively unsettling, and their names are the clearest expression of it."
  },
  vampire: {
    label: "Vampire", genre: ["fantasy","horror"],
    onset: ["Vlad","Lucre","Dra","Mor","Cas","Vesp","Noct","Sang","Lil","Ras","Or","Bel","Stri","Vel","Alu","Carm"],
    mid: ["is","ti","es","or","an","el","ia"],
    coda: ["cula","ith","essa","ard","aine","ius","ora","vane","mir","ella","oth","asz"],
    syl: [3,3,4], gendered: true,
    female: ["essa","ora","ella","aine","ith","ia"],
    male: ["ard","ius","mir","oth","asz","van"],
    seeds: ["Vladimir","Lucretia","Dracula","Carmilla","Nocturne","Belasco"],
    lore: "Vampire names are aristocratic and Eastern European by convention — Romanian, Hungarian and Slavic roots, long three- and four-syllable forms, and a preference for -escu, -ius, -essa and -mir endings. The length is the point: these are names belonging to someone with centuries to say them, and old titles to attach."
  },
  fairy: {
    label: "Fairy", genre: ["fantasy","dnd"],
    onset: ["Pip","Thistle","Dew","Blos","Peri","Twin","Glim","Mote","Nix","Fern","Wren","Cob","Mab","Puck","Til","Bram","Lark","Sil"],
    mid: ["le","er","a","i","en","ow"],
    coda: ["wing","dew","blossom","thistle","spark","wisp","down","fern","bell","glow","frost","petal","song"],
    syl: [2], gendered: false,
    seeds: ["Pipwing","Thistledown","Mustardseed","Peaseblossom","Cobweb","Mab"],
    lore: "Fairy names are tiny compound nouns drawn straight from a hedgerow — a plant, a weather, or a small bright thing, often doubled. Shakespeare set the template in <em>A Midsummer Night's Dream</em> with Peaseblossom, Cobweb and Mustardseed, and English fairy naming has followed it ever since: nothing grand, everything small and specific."
  },
  pirate: {
    label: "Pirate", genre: ["fantasy","historical"],
    onset: ["Black","Red","One","Bloody","Salt","Iron","Mad","Dead","Bones","Grim","Storm","Cut","Crow","Cannon","Bar","Rack","Scur","Hook"],
    mid: ["y","ie","er","a","o"],
    coda: ["beard","eye","hand","jack","tooth","bones","hook","sail","anne","morgan","rackham","flint","teach"],
    syl: [2], gendered: true,
    female: ["anne","mary","bonny","read","jenny","kate"],
    male: ["beard","eye","hand","jack","bones","hook","flint"],
    seeds: ["Blackbeard","Calico Jack","Anne Bonny","Mary Read","Bartholomew Roberts","Long John Silver"],
    lore: "Pirate names are epithets that replaced the real thing — a colour, an injury or a reputation, welded to a body part or a plain given name. Blackbeard was Edward Teach; Calico Jack was John Rackham. The formula survives because it does the job of a wanted poster in two words."
  },
};

// Promoted from backlog by scripts/promote.js — do not hand-edit keys already live.
const RACES3 = {
  "lizardfolk": {
    "label": "Lizardfolk",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Ach",
      "Aryte",
      "Bael",
      "Dret",
      "Gart",
      "Hiss",
      "Kass",
      "Kecht",
      "Lith",
      "Mez",
      "Ossk",
      "Rasp",
      "Sauriv",
      "Ssin",
      "Thess",
      "Vex",
      "Xath",
      "Zesk"
    ],
    "mid": [
      "uk",
      "ath",
      "ess",
      "ir",
      "osk",
      "ut",
      "ash"
    ],
    "coda": [
      "uk",
      "yss",
      "ith",
      "osk",
      "ex",
      "ash",
      "ket",
      "iss",
      "ux",
      "eth",
      "ak"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Achuak",
      "Aryte",
      "Baeshra",
      "Kecht",
      "Thessek",
      "Vexiss"
    ],
    "lore": "Lizardfolk names come from Draconic and describe something true about the bearer — <em>Achuak</em> means green, <em>Aryte</em> means war. The sound is dry and sibilant: hissed s-clusters, hard k endings, and short vowels. Lizardfolk see names as plain facts, not decoration, so the names stay short and are never softened."
  },
  "kenku": {
    "label": "Kenku",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Clatter",
      "Creak",
      "Whistle",
      "Rattle",
      "Chime",
      "Click",
      "Snap",
      "Echo",
      "Rasp",
      "Hush",
      "Patter",
      "Ding",
      "Crackle",
      "Murmur",
      "Squeak",
      "Thud"
    ],
    "mid": [
      "ing",
      "er",
      "le"
    ],
    "coda": [
      "wing",
      "beak",
      "claw",
      "feather",
      "call",
      "song",
      "cry",
      "step",
      "shadow",
      "glide",
      "hop",
      "eye"
    ],
    "syl": [
      2
    ],
    "gendered": false,
    "seeds": [
      "Clatterbeak",
      "Echocall",
      "Rattlewing",
      "Hushfeather",
      "Snapclaw",
      "Whistlecry"
    ],
    "lore": "Kenku cannot invent sounds — they can only mimic — so kenku names are borrowed noises: a creaking door, a dropped coin, rain on tile. Written down, they become sound-compounds like <em>Clatterbeak</em> or <em>Hushfeather</em>. A kenku answers to whatever noise its flock uses, and translators do their best."
  },
  "tortle": {
    "label": "Tortle",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Bao",
      "Dam",
      "Gar",
      "Kel",
      "Krull",
      "Lum",
      "Nort",
      "Ol",
      "Ploq",
      "Quee",
      "Sun",
      "Tib",
      "Ulp",
      "Wab",
      "Xel",
      "Yog"
    ],
    "mid": [
      "a",
      "o",
      "u",
      "ee",
      "ah"
    ],
    "coda": [
      "mo",
      "ku",
      "pa",
      "to",
      "sha",
      "ba",
      "lo",
      "qua",
      "wu",
      "ni",
      "ga"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Baoku",
      "Damlo",
      "Krullwu",
      "Queesha",
      "Sunpa",
      "Xelba"
    ],
    "lore": "Tortle names are slow, round and open — long vowels, soft stops, nothing sharp. They echo island and coastal naming traditions: two or three unhurried syllables you could say with the tide. A tortle earns a longer name with age, adding a syllable at each great milestone."
  },
  "aarakocra": {
    "label": "Aarakocra",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Aera",
      "Aial",
      "Aur",
      "Deka",
      "Err",
      "Heeo",
      "Ikki",
      "Kleeck",
      "Oorr",
      "Ouss",
      "Quaf",
      "Quierk",
      "Salee",
      "Urree",
      "Zeed",
      "Kree"
    ],
    "mid": [
      "ee",
      "aa",
      "ii",
      "rr",
      "kk"
    ],
    "coda": [
      "a",
      "ee",
      "ik",
      "ra",
      "li",
      "rri",
      "ss",
      "ka",
      "o"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": false,
    "seeds": [
      "Aera",
      "Kleeck",
      "Quierk",
      "Salee",
      "Urree",
      "Zeed"
    ],
    "lore": "Aarakocra names are built to be screamed on the wind — doubled vowels and rolled r's that carry over distance, with clicks and shrills marked by double letters. The five-syllable ceremonial names shorten to two in flight, because the sky has no patience for long introductions."
  },
  "minotaur": {
    "label": "Minotaur",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Aster",
      "Bront",
      "Dael",
      "Ghor",
      "Kalk",
      "Mavr",
      "Rovag",
      "Sten",
      "Taur",
      "Ther",
      "Vrak",
      "Zurr",
      "Gor",
      "Makh",
      "Bhal",
      "Dror"
    ],
    "mid": [
      "an",
      "ok",
      "ar",
      "ion",
      "es",
      "ur"
    ],
    "coda": [
      "ios",
      "on",
      "os",
      "ax",
      "yr",
      "es",
      "ion",
      "us",
      "ar",
      "or"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "a",
      "ia",
      "essa",
      "yra",
      "ione"
    ],
    "male": [
      "ios",
      "on",
      "os",
      "ax",
      "us",
      "or"
    ],
    "seeds": [
      "Asterion",
      "Brontes",
      "Ghoros",
      "Kalkax",
      "Mavros",
      "Zurrion"
    ],
    "lore": "Minotaur names run Greek — fitting for a people born from Cretan myth. Expect -os, -ios and -ax endings on a heavy consonant base that sounds like hooves on stone. The first minotaur of legend was named <em>Asterion</em>, and minotaur naming has orbited that register ever since."
  },
  "centaur": {
    "label": "Centaur",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Chir",
      "Phol",
      "Ness",
      "Eury",
      "Hyl",
      "Kryt",
      "Lonn",
      "Melan",
      "Ocyr",
      "Pher",
      "Rhoe",
      "Thess",
      "Xanth",
      "Bianor",
      "Ael",
      "Doral"
    ],
    "mid": [
      "o",
      "e",
      "ia",
      "yt",
      "an"
    ],
    "coda": [
      "on",
      "us",
      "os",
      "ippe",
      "ia",
      "ios",
      "eus",
      "oe",
      "ion",
      "es"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "ippe",
      "ia",
      "oe",
      "eia",
      "essa"
    ],
    "male": [
      "on",
      "us",
      "os",
      "ios",
      "eus",
      "ion"
    ],
    "seeds": [
      "Chiron",
      "Pholus",
      "Nessus",
      "Ocyrhoe",
      "Xanthos",
      "Hylonome"
    ],
    "lore": "Centaur names descend from the Greek myths that birthed them — <em>Chiron</em> the wise, <em>Nessus</em>, <em>Hylonome</em>. Male names close on -on, -os or -us; female names favour -ippe (horse) and -oe. The register is old, formal and a little wild, like the people."
  },
  "changeling": {
    "label": "Changeling",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Ash",
      "Bin",
      "Cas",
      "Dor",
      "Fei",
      "Gray",
      "Hazel",
      "Jin",
      "Lark",
      "Mist",
      "Nell",
      "Pale",
      "Quill",
      "Rue",
      "Sable",
      "Vey",
      "Wisp",
      "Sel"
    ],
    "mid": [
      "a",
      "e",
      "i",
      "o"
    ],
    "coda": [
      "en",
      "a",
      "ien",
      "iel",
      "wyn",
      "ey",
      "o",
      "ette",
      "yn",
      "ara"
    ],
    "syl": [
      2
    ],
    "gendered": false,
    "seeds": [
      "Ash",
      "Fei",
      "Gray",
      "Lark",
      "Rue",
      "Vey"
    ],
    "lore": "Changelings wear names the way they wear faces — lightly, and in numbers. Their true names are short, soft and deliberately unremarkable: one or two syllables that slip through memory. Most keep a private name for themselves and a wardrobe of disposable ones for everyone else."
  },
  "triton": {
    "label": "Triton",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Coral",
      "Delph",
      "Aqua",
      "Mar",
      "Nerei",
      "Ond",
      "Pelag",
      "Thal",
      "Tris",
      "Vell",
      "Zar",
      "Cor",
      "Nautil",
      "Sirr",
      "Okean",
      "Tyde"
    ],
    "mid": [
      "a",
      "ei",
      "io",
      "al",
      "en"
    ],
    "coda": [
      "on",
      "us",
      "ia",
      "yn",
      "eus",
      "is",
      "ea",
      "or",
      "ios",
      "ene"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "ia",
      "ea",
      "ene",
      "yn",
      "is"
    ],
    "male": [
      "on",
      "us",
      "eus",
      "or",
      "ios"
    ],
    "seeds": [
      "Delphon",
      "Thalassa",
      "Pelagius",
      "Nereia",
      "Okeanos",
      "Vellyn"
    ],
    "lore": "Triton names flow from the Mediterranean deep — Greek sea-roots like <em>thalassa</em> (sea), <em>pelagos</em> (open water) and <em>Nereus</em> shaped into flowing, vowel-forward names. They sound formal because triton society is formal: an ancient undersea protectorate that never stopped using its ceremonial register."
  },
  "githyanki": {
    "label": "Githyanki",
    "genre": [
      "dnd"
    ],
    "onset": [
      "B'rak",
      "Duurth",
      "Gith",
      "Kar'i",
      "Quith",
      "Rak",
      "Sith",
      "Vlaak",
      "Xam",
      "Yrlakka",
      "Zar",
      "Kessh",
      "Tropos",
      "Nakvi",
      "Dak"
    ],
    "mid": [
      "'a",
      "ith",
      "ak",
      "ur",
      "esh"
    ],
    "coda": [
      "ath",
      "esh",
      "ik",
      "ur",
      "aak",
      "ith",
      "ss",
      "ka",
      "ek"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Duurth",
      "Quith",
      "Vlaak",
      "Yrlakka",
      "Kessh",
      "Xamodas"
    ],
    "lore": "Githyanki names are harsh, apostrophe-scarred and alien — the sound of a language built in the Astral Plane by a people who freed themselves from mind flayers and never softened again. Doubled vowels, glottal breaks and hard k endings dominate. Say one aloud and it sounds like a challenge, which is usually accurate."
  },
  "bugbear": {
    "label": "Bugbear",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Brug",
      "Dhurg",
      "Gnash",
      "Grol",
      "Hark",
      "Klarg",
      "Morg",
      "Rukh",
      "Skarr",
      "Thokk",
      "Urgh",
      "Vrash",
      "Yeek",
      "Zogg",
      "Drenz",
      "Mosk"
    ],
    "mid": [
      "ug",
      "ar",
      "ok",
      "ur"
    ],
    "coda": [
      "mash",
      "gor",
      "tusk",
      "nak",
      "rot",
      "bash",
      "guz",
      "ruk",
      "fang",
      "gob",
      "dur"
    ],
    "syl": [
      2,
      2
    ],
    "gendered": false,
    "seeds": [
      "Klarg",
      "Grolmash",
      "Skarrtusk",
      "Thokk",
      "Vrashgor",
      "Zoggbash"
    ],
    "lore": "Bugbear names sound like violence in progress — thick consonant clusters, grunted vowels, and endings borrowed from the noise of a raid: bash, mash, tusk. They sit one register deeper than goblin names, befitting the biggest of the goblinoids, and are usually earned mid-ambush."
  },
  "hobgoblin": {
    "label": "Hobgoblin",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Azrok",
      "Drak",
      "Ghor",
      "Julk",
      "Kavv",
      "Margr",
      "Norr",
      "Ozzok",
      "Rhukar",
      "Skorv",
      "Tharn",
      "Vorr",
      "Zanth",
      "Krev",
      "Durn",
      "Molgr"
    ],
    "mid": [
      "ar",
      "ok",
      "ur",
      "an",
      "ez"
    ],
    "coda": [
      "ash",
      "gar",
      "ek",
      "orn",
      "uz",
      "ath",
      "ir",
      "ok",
      "an",
      "ust"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Azrok",
      "Drakgar",
      "Rhukar",
      "Skorvek",
      "Tharnash",
      "Vorruz"
    ],
    "lore": "Hobgoblin names are goblinoid sounds put through military discipline — the same hard consonants as their smaller cousins, but ordered, clipped and rank-conscious. A hobgoblin's legion name matters more than the personal one, and both are spoken like orders."
  },
  "half_orc": {
    "label": "Half-Orc",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Brug",
      "Dench",
      "Feng",
      "Gell",
      "Henk",
      "Holg",
      "Imsh",
      "Keth",
      "Krusk",
      "Mhurren",
      "Ront",
      "Shump",
      "Thokk",
      "Ovak",
      "Grash",
      "Varg"
    ],
    "mid": [
      "a",
      "e",
      "u",
      "ar"
    ],
    "coda": [
      "",
      "a",
      "en",
      "uk",
      "ar",
      "esh",
      "o",
      "ash",
      "ek"
    ],
    "syl": [
      2,
      2
    ],
    "gendered": true,
    "female": [
      "a",
      "en",
      "esh",
      "ovak",
      "anna"
    ],
    "male": [
      "",
      "uk",
      "ar",
      "o",
      "ek",
      "ash"
    ],
    "seeds": [
      "Dench",
      "Feng",
      "Holg",
      "Krusk",
      "Mhurren",
      "Shump"
    ],
    "lore": "Half-orc names split the difference between two worlds: blunt orcish single-syllables (<em>Dench</em>, <em>Feng</em>, <em>Krusk</em>) worn in human company, or human names worn among orcs — whichever face the half-orc leads with. The official D&D lists lean into short, punchy names that work in both rooms."
  },
  "half_elf": {
    "label": "Half-Elf",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Aer",
      "Bre",
      "Cor",
      "Dae",
      "Elu",
      "Fen",
      "Gal",
      "Ilm",
      "Jor",
      "Kae",
      "Lia",
      "Mel",
      "Ner",
      "Riel",
      "Sar",
      "Thal",
      "Vae",
      "Wyn"
    ],
    "mid": [
      "a",
      "e",
      "ri",
      "la",
      "the",
      "ma"
    ],
    "coda": [
      "iel",
      "an",
      "wen",
      "ar",
      "is",
      "ora",
      "yn",
      "dris"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "male": [
      "an",
      "ion",
      "dor",
      "ric",
      "us",
      "iel",
      "ard",
      "en"
    ],
    "female": [
      "a",
      "ia",
      "wen",
      "riel",
      "ine",
      "lyn",
      "ara",
      "eth"
    ],
    "seeds": [
      "Aerion",
      "Brelyn",
      "Corwen",
      "Daeriel",
      "Melara",
      "Thaldor"
    ],
    "lore": "Half-elf names are borrowed twice over. Most carry an elven name from one parent — flowing, vowel-heavy, ending in <em>-iel</em>, <em>-wen</em> or <em>-dor</em> — and answer to a blunter human one in the towns where elvish draws stares. The result is a name that sounds slightly foreign in both halls."
  },
  "duergar": {
    "label": "Duergar",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Bru",
      "Dorn",
      "Grum",
      "Hrag",
      "Khaz",
      "Mor",
      "Nul",
      "Skor",
      "Thur",
      "Ulg",
      "Vorn",
      "Zar",
      "Drak",
      "Grim",
      "Muz",
      "Harn"
    ],
    "mid": [
      "un",
      "ar",
      "or",
      "az",
      "ul"
    ],
    "coda": [
      "dar",
      "grim",
      "nak",
      "thak",
      "dun",
      "mor",
      "zur",
      "gral",
      "bek",
      "rund",
      "kar"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Khazgrim",
      "Morzur",
      "Thurdun",
      "Bruthak",
      "Skorbek",
      "Ulgnak"
    ],
    "lore": "Duergar names are dwarvish stripped of warmth: the same hard stops and clan-suffixes, ground down by centuries in the Underdark. Where a shield dwarf's name honours a forge or an ancestor, a gray dwarf's honours a debt, a depth or a grudge — <em>Khazgrim</em>, <em>Morzur</em>, <em>Thurdun</em>."
  },
  "dragon": {
    "label": "Dragon",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Aur",
      "Bala",
      "Cala",
      "Dree",
      "Emb",
      "Faer",
      "Ghaz",
      "Igni",
      "Kal",
      "Mal",
      "Nyx",
      "Oro",
      "Pyr",
      "Ryth",
      "Sar",
      "Tia",
      "Vor",
      "Zar"
    ],
    "mid": [
      "a",
      "o",
      "az",
      "ir",
      "ath",
      "en"
    ],
    "coda": [
      "rax",
      "gos",
      "thyx",
      "ion",
      "mir",
      "xis",
      "goth",
      "zar",
      "drex",
      "yss",
      "thra"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Balagos",
      "Malrax",
      "Aurthra",
      "Nyxion",
      "Pyrgoth",
      "Rythmir"
    ],
    "lore": "Dragon names are built to be spoken in Draconic — a language of hisses, hard stops and drawn-out finals. They run long and grand, favouring endings like <em>-rax</em>, <em>-gos</em> and <em>-xis</em>, because a wyrm's name is meant to fill a cavern and outlive the tongue that first said it."
  },
  "demon": {
    "label": "Demon",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Az",
      "Bel",
      "Cruo",
      "Dag",
      "Gor",
      "Hazz",
      "Kal",
      "Mal",
      "Nekh",
      "Orn",
      "Paz",
      "Rham",
      "Sam",
      "Tha",
      "Ulz",
      "Vex",
      "Xaph",
      "Zeph"
    ],
    "mid": [
      "a",
      "o",
      "az",
      "el",
      "ur",
      "ith"
    ],
    "coda": [
      "goth",
      "zul",
      "rax",
      "phel",
      "moth",
      "kar",
      "rion",
      "thul",
      "zeb",
      "nak"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Azgoth",
      "Belzul",
      "Nekhrax",
      "Vexmoth",
      "Rhamthul",
      "Zephkar"
    ],
    "lore": "Demon names come out of the grimoire tradition: a guttural root welded to an ending that sounds like a seal being broken — <em>-goth</em>, <em>-zul</em>, <em>-moth</em>, <em>-rion</em>. They are deliberately hard to say by accident, since in most settings speaking one correctly is halfway to a summoning."
  },
  "angel": {
    "label": "Angel",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Ari",
      "Cam",
      "Dum",
      "Gab",
      "Han",
      "Ioph",
      "Jeh",
      "Kush",
      "Mik",
      "Nath",
      "Orph",
      "Raph",
      "Sar",
      "Uri",
      "Zad",
      "Ser",
      "Ith",
      "Veh"
    ],
    "mid": [
      "a",
      "e",
      "i",
      "ha",
      "ri"
    ],
    "coda": [
      "el",
      "iel",
      "ael",
      "phon",
      "oth",
      "im",
      "niel",
      "riel"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Ariel",
      "Gabriel",
      "Mikael",
      "Zadkiel",
      "Uriphon",
      "Serahim"
    ],
    "lore": "Angelic names follow the Hebrew-Enochian pattern that gave us Michael, Gabriel and Raphael: a root describing a virtue or an act, closed with <em>-el</em> or <em>-iel</em>, the divine name itself. The suffix is the point — it marks the bearer as a sentence spoken by heaven rather than a person."
  },
  "samurai": {
    "label": "Samurai",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "Aka",
      "Hara",
      "Ishi",
      "Kane",
      "Kuro",
      "Mina",
      "Naga",
      "Oda",
      "Saka",
      "Take",
      "Toku",
      "Ume",
      "Yama",
      "Yoshi",
      "Shira",
      "Hoso"
    ],
    "mid": [
      "no",
      "da",
      "mo",
      "ka",
      "ri"
    ],
    "coda": [
      "moto",
      "shige",
      "hiro",
      "kado",
      "zaki",
      "mura",
      "tada",
      "nari",
      "yuki",
      "masa"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Akashige",
      "Kuromoto",
      "Ishihiro",
      "Takezaki",
      "Minanari",
      "Odamura"
    ],
    "lore": "Samurai names are compounds of place and lineage: a clan element drawn from landscape — <em>yama</em> (mountain), <em>kuro</em> (black), <em>ishi</em> (stone) — welded to a given element like <em>-hiro</em>, <em>-shige</em> or <em>-moto</em>. Read literally, most warrior names are a map of where the family stood."
  },
  "wizard": {
    "label": "Wizard",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Al",
      "Ar",
      "Bel",
      "Cas",
      "Dra",
      "El",
      "Elm",
      "Gan",
      "Kel",
      "Mal",
      "Mer",
      "Mor",
      "Nyd",
      "Or",
      "Pel",
      "Rai",
      "Sar",
      "Tas",
      "Ul",
      "Vel",
      "Xan",
      "Zal",
      "Ig",
      "Oth",
      "Rin"
    ],
    "mid": [
      "da",
      "mi",
      "ra",
      "en",
      "li",
      "so",
      "tha",
      "vo",
      "ke",
      "ur",
      "is"
    ],
    "coda": [
      "dalf",
      "lin",
      "ster",
      "kainen",
      "mund",
      "thar",
      "gast",
      "wynd",
      "dor",
      "eus",
      "ion",
      "orn",
      "ath",
      "ius"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "a",
      "ra",
      "wyn",
      "ia",
      "is",
      "ella"
    ],
    "male": [
      "dalf",
      "lin",
      "ster",
      "gast",
      "dor",
      "ius",
      "ath"
    ],
    "seeds": [
      "Gandalf",
      "Merlin",
      "Elminster",
      "Mordenkainen",
      "Tasha",
      "Raistlin",
      "Saruman",
      "Bigby"
    ],
    "lore": "Wizard names are built to be intoned. They favour long open vowels, a sonorous middle and a weighty final syllable — <em>Gandalf</em>, <em>Elminster</em>, <em>Mordenkainen</em> — because the register descends from Merlin and the Latin of the grimoire: names that sound like they were written in a book before they were spoken. Endings in -dalf, -ster, -ius and -dor mark the archmage; a single soft syllable (Tasha, Bigby) marks the practical spellcaster who publishes."
  },
  "roman": {
    "label": "Roman",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "Jul",
      "Luc",
      "Marc",
      "Corn",
      "Oct",
      "Publ",
      "Quint",
      "Sept",
      "Serv",
      "Tib",
      "Val",
      "Vib",
      "Ael",
      "Ant",
      "Hor",
      "Liv",
      "Dom",
      "Cass",
      "Dec",
      "Flav",
      "Max",
      "Aur",
      "Claud",
      "Tull",
      "Fab",
      "Sext"
    ],
    "mid": [
      "i",
      "e",
      "eli",
      "eri",
      "av",
      "ent",
      "on",
      "il",
      "ul",
      "emi"
    ],
    "coda": [
      "us",
      "ius",
      "ianus",
      "inus",
      "a",
      "ia",
      "illa",
      "ina",
      "o",
      "ix",
      "ax",
      "ilius",
      "imus",
      "ella"
    ],
    "syl": [
      2,
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "a",
      "ia",
      "illa",
      "ina",
      "ella",
      "itia"
    ],
    "male": [
      "us",
      "ius",
      "ianus",
      "inus",
      "ix",
      "imus"
    ],
    "seeds": [
      "Gaius",
      "Lucius",
      "Octavia",
      "Julia",
      "Marcus",
      "Valeria",
      "Tiberius",
      "Cornelia"
    ],
    "lore": "Roman names ran on a three-part system: a personal <em>praenomen</em> (Gaius, Lucius, Marcus — there were barely twenty in use), a clan <em>nomen</em> in -ius (Julius, Cornelius), and a branch or nickname <em>cognomen</em> (Caesar, Cicero — 'chickpea'). Women took the feminine of the clan name, so every daughter of the Julii was Julia. The sound is Latin: hard c, clear vowels, and masculine -us against feminine -a."
  },
  "egyptian": {
    "label": "Egyptian",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "Ah",
      "Amen",
      "Ankh",
      "Hat",
      "Hor",
      "Kha",
      "Meri",
      "Neb",
      "Nefer",
      "Pta",
      "Ra",
      "Sen",
      "Set",
      "Tut",
      "Ahm",
      "Kam",
      "Men",
      "Nakht",
      "Sob",
      "Ti",
      "Us",
      "Ini",
      "Bak"
    ],
    "mid": [
      "em",
      "ho",
      "nef",
      "ka",
      "ra",
      "tep",
      "mo",
      "se",
      "en",
      "ipt"
    ],
    "coda": [
      "hotep",
      "mose",
      "ankh",
      "tari",
      "ret",
      "emhat",
      "ese",
      "kare",
      "ti",
      "nefer",
      "khet",
      "amun",
      "hor",
      "mut"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "tari",
      "ese",
      "et",
      "ti",
      "nefru",
      "iti"
    ],
    "male": [
      "hotep",
      "mose",
      "ankh",
      "kare",
      "amun",
      "khet",
      "hor"
    ],
    "seeds": [
      "Nefertari",
      "Ramose",
      "Amenhotep",
      "Hatshepsut",
      "Tutankhamun",
      "Ankhesenamun",
      "Senenmut",
      "Khaemwaset"
    ],
    "lore": "Egyptian names are sentences. <em>Tutankhamun</em> is 'living image of Amun', <em>Ramose</em> is 'born of Ra', <em>Nefertari</em> is 'the most beautiful' — each stacks a god's name or a virtue onto a short grammatical element like -mose (born of), -hotep (is satisfied) or ankh- (life). The written record kept no vowels, so the modern sound is a reconstruction: clipped consonant clusters (kh, nkh, pt) around long, open a and e."
  },
  "japanese": {
    "label": "Japanese",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "A",
      "Ha",
      "Hi",
      "Ka",
      "Ke",
      "Ki",
      "Ma",
      "Mi",
      "Na",
      "No",
      "Ri",
      "Sa",
      "Ta",
      "To",
      "Yo",
      "Yu",
      "Re",
      "Ko",
      "Ku",
      "Sho",
      "Chi",
      "Tsu",
      "Ge",
      "Ra",
      "I",
      "O",
      "Su",
      "Fu"
    ],
    "mid": [
      "ka",
      "ki",
      "ko",
      "ma",
      "mi",
      "na",
      "no",
      "ru",
      "sa",
      "shi",
      "ta",
      "to",
      "ra",
      "ri",
      "ge",
      "zu",
      "ne",
      "tsu",
      "chi"
    ],
    "coda": [
      "ko",
      "mi",
      "ka",
      "ro",
      "shi",
      "to",
      "ki",
      "na",
      "ru",
      "e",
      "o",
      "hiko",
      "hime",
      "maru",
      "suke",
      "tsu"
    ],
    "syl": [
      2,
      3,
      3,
      4
    ],
    "gendered": true,
    "female": [
      "ko",
      "mi",
      "ka",
      "na",
      "e",
      "hime",
      "ne"
    ],
    "male": [
      "ro",
      "shi",
      "to",
      "ki",
      "maru",
      "hiko",
      "suke"
    ],
    "seeds": [
      "Hiroshi",
      "Akira",
      "Sakura",
      "Yuki",
      "Kenji",
      "Haruka",
      "Takeshi",
      "Ayame"
    ],
    "lore": "Japanese names are strings of open syllables — consonant plus vowel, never a cluster, never a closed ending except -n — which is why they read so evenly to an English eye. Meaning lives in the kanji, not the sound: <em>Haruka</em> can be 'distant' or 'spring flower' depending on how it is written. Feminine names traditionally close on -ko (child), -mi (beauty) or -e; masculine names on -ro, -shi, -to or the samurai-flavoured -maru and -suke."
  },
  "genie": {
    "label": "Genie",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Ab",
      "Al",
      "Ash",
      "Az",
      "Da",
      "Fa",
      "Ha",
      "Ib",
      "Ja",
      "Kha",
      "Ma",
      "Na",
      "Qa",
      "Ra",
      "Sa",
      "Sha",
      "Su",
      "Ta",
      "Za",
      "Zu",
      "Om",
      "Ya",
      "Fir",
      "Mar"
    ],
    "mid": [
      "li",
      "ri",
      "ma",
      "di",
      "sa",
      "hi",
      "ra",
      "mi",
      "la",
      "ka"
    ],
    "coda": [
      "rah",
      "mir",
      "fir",
      "lim",
      "dir",
      "zad",
      "hab",
      "sim",
      "sul",
      "dun",
      "kar",
      "rim",
      "im",
      "ir",
      "id"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "rah",
      "ra",
      "ima",
      "ida",
      "ina",
      "iya",
      "la"
    ],
    "male": [
      "mir",
      "fir",
      "lim",
      "dir",
      "zad",
      "sim",
      "im"
    ],
    "seeds": [
      "Zafir",
      "Jamil",
      "Nadira",
      "Zahra",
      "Ashraf",
      "Kalila",
      "Sulayman",
      "Nasir"
    ],
    "lore": "Genie names draw on the Arabic and Persian sources of the <em>jinn</em>: the One Thousand and One Nights, the Qur'anic Sulayman who bound them, and the efreet and marid of D&D's elemental courts. The phonology is Semitic — a strong glottal or fricative opening (Kha-, Sha-, Az-), a rolling middle, and clipped endings in -ir, -im, -mir and -zad for males, -rah, -ida and -ima for females. Names sound like oaths because, in the stories, they usually were."
  },
  "svirfneblin": {
    "label": "Svirfneblin",
    "genre": [
      "dnd"
    ],
    "onset": [
      "Bel",
      "Bur",
      "Diss",
      "Fir",
      "Glim",
      "Kri",
      "Nib",
      "Pel",
      "Snik",
      "Trun",
      "Ulm",
      "Wurm",
      "Zig",
      "Krum",
      "Bril",
      "Grod",
      "Nyx",
      "Ort",
      "Pim",
      "Dun"
    ],
    "mid": [
      "war",
      "en",
      "ick",
      "ul",
      "ra",
      "ob",
      "ik",
      "el",
      "ur"
    ],
    "coda": [
      "war",
      "ble",
      "tick",
      "ger",
      "gulp",
      "bry",
      "mra",
      "nik",
      "dle",
      "dorn",
      "rick",
      "stock",
      "ip",
      "bur"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "bry",
      "mra",
      "la",
      "ik",
      "ra",
      "elle"
    ],
    "male": [
      "war",
      "tick",
      "ger",
      "gulp",
      "nik",
      "dorn",
      "rick"
    ],
    "seeds": [
      "Belwar",
      "Firble",
      "Krieger",
      "Ulmra",
      "Bilbry",
      "Dissengulp"
    ],
    "lore": "Svirfneblin — deep gnome — names keep the surface gnome's clattering consonants but strip out the whimsy: fewer -zz and -kin, more hard -ck, -gulp and -dorn, and a Germanic weight that suits a people who mine the Underdark beside the drow. The canonical <em>Belwar Dissengulp</em> sets the pattern: a two-syllable personal name and a surname that sounds like a rockfall. Female names soften to -bry, -mra and -elle without ever becoming pretty."
  },
  "monk": {
    "label": "Monk",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "A",
      "Ana",
      "Bha",
      "Bo",
      "Dha",
      "Ka",
      "Khe",
      "Ma",
      "Me",
      "Na",
      "Pu",
      "Ra",
      "Sa",
      "Si",
      "Su",
      "Ti",
      "Upa",
      "Vi",
      "Ja",
      "Go",
      "Ni",
      "Ya"
    ],
    "mid": [
      "nan",
      "mi",
      "ri",
      "da",
      "ka",
      "pa",
      "la",
      "va",
      "su",
      "ti"
    ],
    "coda": [
      "nanda",
      "mitta",
      "pala",
      "sena",
      "deva",
      "vira",
      "rata",
      "ka",
      "ma",
      "la",
      "ika",
      "vati",
      "ani",
      "ra",
      "dhi",
      "ita"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "ma",
      "la",
      "ika",
      "vati",
      "ani",
      "ra",
      "nanda"
    ],
    "male": [
      "nanda",
      "mitta",
      "pala",
      "sena",
      "deva",
      "vira",
      "ita"
    ],
    "seeds": [
      "Ananda",
      "Sariputta",
      "Upali",
      "Khema",
      "Sumedha",
      "Dhammika",
      "Nanda",
      "Mahapajapati"
    ],
    "lore": "Monk names in this generator follow the real <em>dharma name</em> tradition of Theravada Buddhism: a novice receives a new name in Pali at ordination, usually built from a virtue or teaching — Ananda (joy), Sumedha (wise), Khema (security). The sound is soft and syllabic, with aspirated dh and bh, open vowels and endings like -nanda, -pala and -mitta. It suits D&D's way-of-the-open-hand monk better than any surname: the old name is left at the monastery gate."
  },
  "barbarian": {
    "label": "Barbarian",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Al",
      "Ar",
      "Bor",
      "Brun",
      "Dag",
      "Gar",
      "Grim",
      "Hal",
      "Kor",
      "Rag",
      "Theud",
      "Gais",
      "Od",
      "Herm",
      "Arn",
      "Brand",
      "Gund",
      "Sig",
      "Rad",
      "Ulf",
      "Kon",
      "Thor",
      "Wal",
      "Ead",
      "Hild",
      "Gud",
      "Rot"
    ],
    "mid": [
      "a",
      "o",
      "e",
      "i"
    ],
    "coda": [
      "ric",
      "mund",
      "wulf",
      "bald",
      "hard",
      "gar",
      "ulf",
      "ald",
      "rak",
      "gund",
      "ar",
      "an",
      "hild",
      "run",
      "gard",
      "wyn",
      "a",
      "da",
      "ith"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "hild",
      "run",
      "gard",
      "wyn",
      "a",
      "da",
      "ith"
    ],
    "male": [
      "ric",
      "mund",
      "wulf",
      "bald",
      "hard",
      "gar",
      "ulf",
      "ald",
      "rak",
      "gund",
      "ar",
      "an"
    ],
    "seeds": [
      "Alaric",
      "Theodoric",
      "Gaiseric",
      "Brunhild",
      "Arminius",
      "Conan",
      "Gudrun",
      "Odoacer"
    ],
    "lore": "Barbarian names take their weight from the real <em>Germanic tribes</em> who broke Rome — Alaric the Goth, Gaiseric the Vandal, Odoacer, Theodoric — whose names were two welded words: <em>ric</em> (ruler), <em>mund</em> (protection), <em>wulf</em> (wolf), <em>hild</em> (battle). Robert E. Howard's Conan and D&D's rage-fuelled class kept that blunt two-beat sound: hard stops, short vowels, a final consonant you could swing like an axe."
  },
  "warlock": {
    "label": "Warlock",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Hex",
      "Mor",
      "Vex",
      "Sab",
      "Nyx",
      "Cor",
      "Ash",
      "Bel",
      "Dre",
      "Ez",
      "Gri",
      "Ith",
      "Lil",
      "Mal",
      "Nev",
      "Ori",
      "Rav",
      "Sil",
      "Tem",
      "Ul",
      "Vor",
      "Zeph",
      "Ka"
    ],
    "mid": [
      "a",
      "e",
      "i",
      "o",
      "ra",
      "le"
    ],
    "coda": [
      "rel",
      "wyn",
      "eth",
      "ane",
      "os",
      "ix",
      "ia",
      "iss",
      "ora",
      "rath",
      "eus",
      "ine",
      "ael",
      "oth",
      "ys"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "wyn",
      "ane",
      "ia",
      "iss",
      "ora",
      "ine",
      "ys"
    ],
    "male": [
      "rel",
      "eth",
      "os",
      "ix",
      "rath",
      "eus",
      "oth"
    ],
    "seeds": [
      "Morwen",
      "Hexley",
      "Saberine",
      "Vexander",
      "Isolde",
      "Nyxen",
      "Corvus",
      "Lilith"
    ],
    "lore": "Warlock comes from Old English <em>wǣrloga</em> — 'oath-breaker' — and warlock names keep that sense of a bargain made. In D&D a warlock's power is borrowed from a patron, and many take a pact name the way early-modern cunning folk and accused witches were recorded under aliases: short, sibilant, slightly too smooth. Hard x and v openings, liquid middles and endings like -iss, -rath and -wyn make a name that sounds like it was whispered back."
  },
  "greek": {
    "label": "Greek",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "Alex",
      "Ari",
      "Demetr",
      "Kall",
      "Theo",
      "Nik",
      "Phil",
      "Lys",
      "Kle",
      "Her",
      "Eu",
      "Peri",
      "Xenoph",
      "Them",
      "Dio",
      "Hyp",
      "Penel",
      "Iph",
      "Kas",
      "Menel",
      "Sop",
      "Agl",
      "Andr",
      "Tim"
    ],
    "mid": [
      "o",
      "e",
      "i",
      "a",
      "ist",
      "on"
    ],
    "coda": [
      "andros",
      "okles",
      "ippos",
      "on",
      "ias",
      "eus",
      "as",
      "ion",
      "ides",
      "a",
      "ia",
      "ope",
      "ine",
      "ike",
      "is",
      "ora"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "a",
      "ia",
      "ope",
      "ine",
      "ike",
      "is",
      "ora"
    ],
    "male": [
      "andros",
      "okles",
      "ippos",
      "on",
      "ias",
      "eus",
      "as",
      "ion",
      "ides"
    ],
    "seeds": [
      "Alexandros",
      "Themistokles",
      "Kallisto",
      "Penelope",
      "Lysandra",
      "Demetrios",
      "Hypatia",
      "Perikles"
    ],
    "lore": "Ancient Greek names were compounds of two meaningful elements, much like Norse ones: <em>Alexandros</em> is 'defender of men', <em>Perikles</em> 'surrounded by glory', <em>Philippos</em> 'lover of horses'. Endings carry the gender — -os, -es and -on for men, -a, -e and -is for women — and patronymics in -ides ('son of') mark lineage. The sound is crisp and vowel-rich, with k and ph and th clusters that Latin later softened into the forms we usually read."
  },
  "slavic": {
    "label": "Slavic",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "Vlad",
      "Bog",
      "Mir",
      "Rad",
      "Dob",
      "Svet",
      "Yaro",
      "Bor",
      "Lyud",
      "Stan",
      "Zla",
      "Mil",
      "Bole",
      "Dra",
      "Ka",
      "Vse",
      "Ole",
      "Zor",
      "Tvert",
      "Liu",
      "Ves",
      "Gor"
    ],
    "mid": [
      "o",
      "e",
      "i"
    ],
    "coda": [
      "slav",
      "mir",
      "dan",
      "gost",
      "bor",
      "mil",
      "vit",
      "rad",
      "slava",
      "mira",
      "mila",
      "dana",
      "na",
      "ka",
      "ta"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "slava",
      "mira",
      "mila",
      "dana",
      "na",
      "ka",
      "ta"
    ],
    "male": [
      "slav",
      "mir",
      "dan",
      "gost",
      "bor",
      "mil",
      "vit",
      "rad"
    ],
    "seeds": [
      "Vladimir",
      "Bogdan",
      "Lyudmila",
      "Svyatoslav",
      "Miroslava",
      "Dobromir",
      "Radomir",
      "Zlata"
    ],
    "lore": "Old Slavic names are two-part compounds with plain meanings: <em>Vladimir</em> is 'rule' + 'peace' or 'world', <em>Bogdan</em> 'given by God', <em>Lyudmila</em> 'dear to the people'. The productive endings — -slav (glory), -mir (peace), -gost (guest), -bor (fight) — took a final -a for women, so Miroslav and Miroslava are one name in two genders. Consonant clusters (sv, vl, zl) open the name; clear vowels close it."
  },
  "aztec": {
    "label": "Aztec",
    "genre": [
      "historical",
      "fantasy"
    ],
    "onset": [
      "Itz",
      "Xoch",
      "Cit",
      "Ix",
      "Tez",
      "Tla",
      "Ilhu",
      "Mix",
      "Ne",
      "Teo",
      "Cha",
      "Ma",
      "Yao",
      "Ehe",
      "Tona",
      "Oce",
      "Aca",
      "Cue",
      "Zol",
      "Hue",
      "Pil"
    ],
    "mid": [
      "ca",
      "za",
      "to",
      "li",
      "pa",
      "qui"
    ],
    "coda": [
      "coatl",
      "tzin",
      "itl",
      "alli",
      "oc",
      "catl",
      "tli",
      "pilli",
      "lin",
      "ehua",
      "mani",
      "tal",
      "zin",
      "mitl"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": false,
    "seeds": [
      "Itzcoatl",
      "Xochitl",
      "Citlali",
      "Moctezuma",
      "Cuauhtli",
      "Tlacaelel",
      "Nezahualcoyotl",
      "Xochiquetzal"
    ],
    "lore": "Aztec names are Nahuatl words used whole: <em>Xochitl</em> is 'flower', <em>Citlali</em> 'star', <em>Itzcoatl</em> 'obsidian serpent'. Many children were named for their day-sign in the 260-day ritual calendar, and nobles added the honorific <em>-tzin</em> ('revered'). The sound is unmistakable — the tl and tz clusters, x pronounced 'sh', and stress on the second-to-last syllable — and the meaning is always concrete: a creature, a stone, a sign in the sky."
  },
  "persian": {
    "label": "Persian",
    "genre": [
      "fantasy",
      "historical"
    ],
    "onset": [
      "Ard",
      "Dar",
      "Kho",
      "Shah",
      "Rox",
      "Far",
      "Bah",
      "Es",
      "Jam",
      "Kav",
      "Mith",
      "Nar",
      "Pari",
      "Ros",
      "Sor",
      "Tah",
      "Vish",
      "Xer",
      "Yaz",
      "Zar",
      "Bar",
      "Mehr",
      "Ar",
      "Fir",
      "Gol",
      "Hor",
      "Kam",
      "Lal",
      "Nus",
      "Pur"
    ],
    "mid": [
      "a",
      "i",
      "e",
      "u",
      "ya",
      "da",
      "van"
    ],
    "coda": [
      "shid",
      "ram",
      "yar",
      "van",
      "dad",
      "zad",
      "oush",
      "mehr",
      "an",
      "ana",
      "ine",
      "naz",
      "bano",
      "dokht",
      "rez",
      "ush"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "ana",
      "ine",
      "naz",
      "bano",
      "dokht",
      "gol",
      "ara"
    ],
    "male": [
      "shid",
      "ram",
      "yar",
      "van",
      "dad",
      "zad",
      "oush",
      "mehr",
      "rez"
    ],
    "seeds": [
      "Darius",
      "Cyrus",
      "Roxana",
      "Rostam",
      "Sohrab",
      "Esfandiar",
      "Jamshid",
      "Shirin"
    ],
    "lore": "Persian names run from the Achaemenid kings the Greeks wrote about — Cyrus, Darius, Xerxes, Roxana — to the heroes of Ferdowsi's <em>Shahnameh</em>, the Book of Kings: Rostam, Sohrab, Esfandiar. The real elements still show through: <em>-shid</em> (radiant, as in Jamshid), <em>-yar</em> (friend), <em>-zad</em> (born of), <em>-dokht</em> (daughter) and <em>-bano</em> (lady). The sound is courtly — long open vowels, soft <em>sh</em> and <em>kh</em>, a stress that falls late — and it suits any setting with a great king, a garden and a rival at the gate."
  },
  "mongol": {
    "label": "Mongol",
    "genre": [
      "fantasy",
      "historical"
    ],
    "onset": [
      "Tem",
      "Bor",
      "Sub",
      "Jo",
      "Og",
      "Tol",
      "Bat",
      "Chag",
      "Hul",
      "Kub",
      "Mon",
      "Ar",
      "Yes",
      "Oyu",
      "Tum",
      "Khas",
      "Nar",
      "Sar",
      "Alt",
      "Bay",
      "Dor",
      "Erd",
      "Gan",
      "Mun",
      "Zol",
      "Och",
      "Bul",
      "Ser"
    ],
    "mid": [
      "u",
      "a",
      "e",
      "o",
      "ge",
      "ba",
      "chi",
      "da"
    ],
    "coda": [
      "ujin",
      "te",
      "tai",
      "chi",
      "dei",
      "gei",
      "ghai",
      "khan",
      "bek",
      "tar",
      "un",
      "gan",
      "ulan",
      "gerel",
      "bold",
      "bat",
      "jargal",
      "tuya",
      "naran"
    ],
    "syl": [
      2,
      3,
      3
    ],
    "gendered": true,
    "female": [
      "te",
      "ujin",
      "gerel",
      "ulan",
      "tuya",
      "naran",
      "maa",
      "jin"
    ],
    "male": [
      "tai",
      "chi",
      "dei",
      "gei",
      "khan",
      "bek",
      "bold",
      "bat",
      "gan",
      "jargal"
    ],
    "seeds": [
      "Temujin",
      "Borte",
      "Subutai",
      "Jochi",
      "Ogedei",
      "Hulegu",
      "Khutulun",
      "Sorghaghtani"
    ],
    "lore": "Mongol names from the age of the Great Khans were plain words with the meaning left showing: <em>Temujin</em> is 'of iron', <em>Borte</em> 'grey-blue', <em>Subutai</em> from a word for the wild horse. Modern Mongolian keeps the habit — <em>Bold</em> (steel), <em>Gerel</em> (light), <em>Naran</em> (sun), <em>Tuya</em> (ray) — and favours two-part compounds. The sound is steppe-flat and consonant-rich: back vowels, <em>kh</em> and <em>ch</em>, endings like <em>-tai</em>, <em>-dei</em> and <em>-ujin</em>. It is the register for horse-lords, khanates and any empire built from the saddle."
  },
  "knight": {
    "label": "Knight",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Gal",
      "Lan",
      "Per",
      "Gaw",
      "Bed",
      "Tris",
      "Lio",
      "Bor",
      "Kay",
      "Ag",
      "Dag",
      "Pel",
      "Uri",
      "Ec",
      "Lam",
      "Sag",
      "Bal",
      "Gar",
      "Ger",
      "Flor",
      "Mel",
      "Ros",
      "Isol",
      "Eni",
      "Guin",
      "Lyn",
      "Mor",
      "Cal",
      "Bran",
      "Yv"
    ],
    "mid": [
      "a",
      "e",
      "i",
      "o",
      "ha",
      "ra",
      "li"
    ],
    "coda": [
      "ahad",
      "celot",
      "ival",
      "ain",
      "ivere",
      "tan",
      "eth",
      "hault",
      "ion",
      "ard",
      "amor",
      "ivale",
      "ien",
      "ant",
      "ette",
      "elle",
      "evere",
      "ia",
      "iene",
      "ide"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "ette",
      "elle",
      "evere",
      "ia",
      "iene",
      "ide",
      "isse",
      "ane"
    ],
    "male": [
      "ahad",
      "celot",
      "ival",
      "ain",
      "ivere",
      "tan",
      "eth",
      "hault",
      "ion",
      "ard",
      "amor",
      "ant"
    ],
    "seeds": [
      "Galahad",
      "Lancelot",
      "Percival",
      "Gawain",
      "Bedivere",
      "Tristan",
      "Guinevere",
      "Isolde"
    ],
    "lore": "Knightly names come from the Arthurian romances, and they are a blend by birth: Welsh heroes (<em>Gwalchmai</em>, <em>Bedwyr</em>, <em>Peredur</em>) were re-spelled by French poets into Gawain, Bedivere and Percival, then handed on to Malory and English. That is why the register mixes soft Welsh openings with French endings — <em>-celot</em>, <em>-ivere</em>, <em>-hault</em>, <em>-ette</em>. Two or three syllables, a liquid middle and an ending that could be sung by a troubadour: the sound of a name that belongs on a shield."
  },
  "giant": {
    "label": "Giant",
    "genre": [
      "dnd",
      "fantasy",
      "viking"
    ],
    "onset": [
      "Ym",
      "Thry",
      "Sur",
      "Ska",
      "Hrung",
      "Thja",
      "Gerd",
      "Aeg",
      "Bergel",
      "Hym",
      "Geir",
      "Ang",
      "Far",
      "Gym",
      "Hrym",
      "Jarn",
      "Mok",
      "Bel",
      "Sut",
      "Thok",
      "Vaf",
      "Bol",
      "Fenj",
      "Ut",
      "Lok",
      "Hrod",
      "Grid",
      "Rind",
      "Olv"
    ],
    "mid": [
      "a",
      "i",
      "u",
      "ur",
      "ga",
      "el"
    ],
    "coda": [
      "mir",
      "nir",
      "gard",
      "ur",
      "rokk",
      "nar",
      "mod",
      "gelmir",
      "thrym",
      "dis",
      "laug",
      "hild",
      "kel",
      "grim",
      "i",
      "a",
      "un",
      "ja"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "a",
      "dis",
      "laug",
      "hild",
      "un",
      "ja",
      "i"
    ],
    "male": [
      "mir",
      "nir",
      "ur",
      "rokk",
      "mod",
      "grim",
      "kel",
      "thrym",
      "nar"
    ],
    "seeds": [
      "Ymir",
      "Thrym",
      "Surtr",
      "Skadi",
      "Hrungnir",
      "Bergelmir",
      "Gerd",
      "Thiazi"
    ],
    "lore": "Giant names in D&D descend from the <em>jötnar</em> of Norse myth, the elder race the gods were born from and fought forever: <em>Ymir</em>, whose body became the world, <em>Thrym</em> who stole Thor's hammer, <em>Surtr</em> of the fire, <em>Skadi</em> of the snowshoes, <em>Hrungnir</em> with the stone heart. The register is Old Norse at its most massive — cluster openings like <em>Hr-</em>, <em>Thr-</em>, <em>Sk-</em>, dark vowels, and endings such as <em>-mir</em>, <em>-nir</em> and <em>-grim</em> that sound like rockfall. Fire, frost, storm and hill giants can all share it; the giantesses soften only at the very end."
  },
  "necromancer": {
    "label": "Necromancer",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Vec",
      "Mor",
      "Kel",
      "Thuz",
      "Nek",
      "Az",
      "Xan",
      "Vor",
      "Mal",
      "Zar",
      "Dra",
      "Sza",
      "Kha",
      "Ner",
      "Oth",
      "Gul",
      "Rha",
      "Sor",
      "Thal",
      "Ver",
      "Noc",
      "Ebon",
      "Ign",
      "Bal",
      "Lar",
      "Nag",
      "Acer",
      "Zol",
      "Ulr"
    ],
    "mid": [
      "a",
      "e",
      "o",
      "i",
      "ra",
      "ze",
      "ka",
      "lo"
    ],
    "coda": [
      "ath",
      "mor",
      "gul",
      "thas",
      "zuul",
      "ius",
      "oth",
      "ael",
      "ith",
      "ra",
      "ax",
      "mir",
      "rath",
      "is",
      "ek",
      "ora",
      "ia",
      "loch",
      "na"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "ra",
      "ora",
      "ia",
      "ith",
      "is",
      "ael",
      "na"
    ],
    "male": [
      "ath",
      "mor",
      "gul",
      "thas",
      "ius",
      "oth",
      "ek",
      "rath",
      "mir",
      "loch"
    ],
    "seeds": [
      "Vecna",
      "Kel'Thuzad",
      "Szass Tam",
      "Larloch",
      "Acererak",
      "Nagash",
      "Xykon",
      "Azalin"
    ],
    "lore": "Necromancer names are a fantasy invention with a consistent grammar, set by the great liches of the game: <em>Vecna</em>, <em>Acererak</em>, <em>Szass Tam</em>, <em>Larloch</em>, <em>Azalin</em>, and Warcraft's <em>Kel'Thuzad</em>. They open on a sound that scrapes — <em>Vec-</em>, <em>Thuz-</em>, <em>Xan-</em>, <em>Sza-</em> — and close on a dead-air ending: <em>-ath</em>, <em>-gul</em>, <em>-thas</em>, <em>-zuul</em>, <em>-loch</em>. Sibilants and <em>z</em> do most of the work, with the occasional Latinate <em>-ius</em> to suggest a scholar who read the wrong book. Short, dry and final, the way a name should be when it outlives its owner."
  },
  "bard": {
    "label": "Bard",
    "genre": [
      "dnd",
      "fantasy",
      "druid"
    ],
    "onset": [
      "Tal",
      "An",
      "Myr",
      "Am",
      "Os",
      "Cer",
      "Gwyd",
      "Rhi",
      "Bran",
      "Cath",
      "Fin",
      "Lleu",
      "Ael",
      "Daf",
      "Ior",
      "Eir",
      "Mab",
      "Nia",
      "Sef",
      "Car",
      "Gwen",
      "Hew",
      "Idr",
      "Oll",
      "Teg",
      "Ur",
      "Wyn",
      "Mer",
      "Ang",
      "Dyl"
    ],
    "mid": [
      "i",
      "a",
      "e",
      "wy",
      "ei",
      "y",
      "an"
    ],
    "coda": [
      "iesin",
      "eirin",
      "ddin",
      "wen",
      "ion",
      "an",
      "ydd",
      "gan",
      "wyn",
      "eth",
      "ith",
      "ys",
      "ai",
      "adoc",
      "wenna",
      "ella",
      "enwy",
      "ona"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "female": [
      "wen",
      "wenna",
      "ella",
      "enwy",
      "ith",
      "ys",
      "ona",
      "a"
    ],
    "male": [
      "iesin",
      "eirin",
      "ddin",
      "ion",
      "an",
      "ydd",
      "gan",
      "wyn",
      "adoc",
      "eth"
    ],
    "seeds": [
      "Taliesin",
      "Aneirin",
      "Myrddin",
      "Amergin",
      "Ossian",
      "Cathbad",
      "Llywarch",
      "Gwydion"
    ],
    "lore": "The bard was a real office before it was a class: in early Wales and Ireland the <em>bardd</em> and <em>fili</em> were trained poets who kept a lord's genealogy and reputation in verse. Their names are the oldest in the Celtic record — <em>Taliesin</em> ('radiant brow'), <em>Aneirin</em>, <em>Myrddin</em> (who became Merlin), <em>Amergin</em> who sang Ireland into being, <em>Llywarch Hen</em>. The sound is Welsh at heart: the <em>dd</em> and <em>ll</em>, the <em>-wyn</em> and <em>-wen</em> endings, vowels that glide. It suits a D&D bard better than a lute-shaped pun, and it sits naturally beside the Celtic and druid generators."
  },
  "paladin": {
    "label": "Paladin",
    "genre": [
      "dnd",
      "fantasy",
      "historical"
    ],
    "onset": [
      "Hrod",
      "Ragin",
      "Adal",
      "Bern",
      "Gisel",
      "Ermen",
      "Wil",
      "Ger",
      "Lud",
      "Theod",
      "Od",
      "Rich",
      "Hug",
      "Amal",
      "Bald",
      "Ead",
      "Folc",
      "Gund",
      "Hild",
      "Ing",
      "Lamb",
      "Mein",
      "Sieg",
      "Wal",
      "Ber",
      "Rot",
      "Ans",
      "Frid"
    ],
    "mid": [
      "e",
      "o",
      "i",
      "a"
    ],
    "coda": [
      "bert",
      "ric",
      "wald",
      "hard",
      "mund",
      "land",
      "win",
      "olf",
      "ier",
      "ald",
      "fried",
      "garde",
      "hild",
      "trude",
      "burga",
      "gund",
      "linde",
      "swinth"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "male": [
      "bert",
      "ric",
      "wald",
      "hard",
      "mund",
      "land",
      "win",
      "olf",
      "ier",
      "ald",
      "fried"
    ],
    "female": [
      "garde",
      "hild",
      "trude",
      "burga",
      "gund",
      "linde",
      "swinth",
      "ard",
      "ais"
    ],
    "seeds": [
      "Roland",
      "Oliver",
      "Ogier",
      "Turpin",
      "Renaud",
      "Naimes",
      "Aude",
      "Bradamante"
    ],
    "lore": "The original paladins were the Twelve Peers of Charlemagne in the <em>Matter of France</em> — Roland, Oliver, Ogier the Dane, Archbishop Turpin — and their names are Frankish compounds under a French coat: Roland is Old Frankish <em>Hrodland</em>, 'famous land', and Renaud is <em>Raginwald</em>, 'counsel-ruler'. The elements are Germanic and martial: <em>-bert</em> (bright), <em>-ric</em> (ruler), <em>-wald</em> (power), <em>-mund</em> (protection), with <em>-garde</em> and <em>-hild</em> (battle) for women. It is a sterner register than the Arthurian knight: oath, crusade and a horn blown too late at Roncevaux."
  },
  "ranger": {
    "label": "Ranger",
    "genre": [
      "dnd",
      "fantasy",
      "lotr"
    ],
    "onset": [
      "Ar",
      "Ara",
      "Hal",
      "Bar",
      "Dir",
      "Mal",
      "Cal",
      "Gil",
      "Tar",
      "Bel",
      "Dag",
      "Eld",
      "Fal",
      "Hir",
      "Ior",
      "Mor",
      "Or",
      "Val",
      "Cir",
      "Thal",
      "Nar",
      "Ost",
      "Ber",
      "Dae",
      "Lin",
      "Mir"
    ],
    "mid": [
      "a",
      "e",
      "o",
      "go",
      "ha",
      "da",
      "va"
    ],
    "coda": [
      "gorn",
      "thorn",
      "dor",
      "bad",
      "nui",
      "vegil",
      "ador",
      "ion",
      "ast",
      "hir",
      "ond",
      "dir",
      "wen",
      "iel",
      "eth",
      "ril",
      "wyn",
      "ien",
      "ael"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "male": [
      "gorn",
      "thorn",
      "dor",
      "bad",
      "nui",
      "vegil",
      "ador",
      "ion",
      "ast",
      "hir",
      "ond",
      "dir"
    ],
    "female": [
      "wen",
      "iel",
      "eth",
      "ril",
      "wyn",
      "ien",
      "ael"
    ],
    "seeds": [
      "Aragorn",
      "Arathorn",
      "Halbarad",
      "Arador",
      "Argonui",
      "Gilraen",
      "Dirhael",
      "Ivorwen"
    ],
    "lore": "Ranger names follow Tolkien's Dunedain, the wandering heirs of Arnor who guarded the North in secret. Their chieftains kept a royal habit from the old kingdom: almost every name opens on <em>Ar-</em> (royal, noble) — Aragorn, Arathorn, Arador, Argonui — while companions like Halbarad carry plainer Sindarin forms. The endings are weathered and short: <em>-gorn</em>, <em>-thorn</em> (eagle), <em>-dor</em>, <em>-bad</em>, with <em>-wen</em> and <em>-iel</em> for women such as Gilraen and Ivorwen. The sound sits between the elves and men: Elvish roots worn down by long years in the wild."
  },
  "witch": {
    "label": "Witch",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Morg",
      "Grim",
      "Hec",
      "Circ",
      "Med",
      "Bab",
      "Agn",
      "Bel",
      "Cor",
      "Ezr",
      "Gael",
      "Hag",
      "Isk",
      "Lil",
      "Mab",
      "Nyx",
      "Ors",
      "Rav",
      "Sab",
      "Tam",
      "Ulr",
      "Vesp",
      "Wyl",
      "Yag",
      "Zel",
      "Ebb",
      "Mald",
      "Sorc"
    ],
    "mid": [
      "a",
      "e",
      "i",
      "o",
      "ra",
      "na",
      "da"
    ],
    "coda": [
      "ga",
      "ith",
      "wyn",
      "antha",
      "elda",
      "rune",
      "ate",
      "ea",
      "ira",
      "oth",
      "isse",
      "mire",
      "ella",
      "ix",
      "ara",
      "ess",
      "anne",
      "ova",
      "andra",
      "elle"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Baba Yaga",
      "Morgan le Fay",
      "Circe",
      "Medea",
      "Hecate",
      "Grimhild",
      "Ceridwen",
      "Morgause"
    ],
    "lore": "Witch names are drawn from the old stories rather than from history's real victims: <em>Circe</em> and <em>Medea</em> of Greek myth, <em>Hecate</em> of the crossroads, Slavic <em>Baba Yaga</em> in her hut on hen's legs, <em>Morgan le Fay</em> of the Arthurian cycle and <em>Grimhild</em> of the Norse sagas. They share a sound: a hard or hissing opening (Morg-, Grim-, Hec-, Sab-), a dark vowel, and an ending that lingers — <em>-ith</em>, <em>-antha</em>, <em>-elda</em>, <em>-ga</em>. Witches in folklore are usually women, but the names work for any hedge-mage, coven-mother or hag in the deep woods."
  },
  "chinese": {
    "label": "Chinese",
    "genre": [
      "fantasy",
      "historical"
    ],
    "onset": [
      "Zhi",
      "Xiao",
      "Jia",
      "Hong",
      "Yu",
      "Wen",
      "Chen",
      "Shu",
      "Zi",
      "Hai",
      "Tian",
      "Guo",
      "Qing",
      "Ming",
      "Jun",
      "An",
      "Bao",
      "De",
      "Rui",
      "Yong",
      "Zhen",
      "Hui",
      "Kai",
      "Le",
      "Si",
      "Xin",
      "Ya",
      "Shan",
      "Lian",
      "Feng"
    ],
    "mid": [
      ""
    ],
    "coda": [
      "wei",
      "jun",
      "hao",
      "ming",
      "qiang",
      "jian",
      "long",
      "tao",
      "feng",
      "gang",
      "bo",
      "kang",
      "mei",
      "ling",
      "xiu",
      "hua",
      "lan",
      "jing",
      "fang",
      "xia",
      "ting",
      "na",
      "xue",
      "qin"
    ],
    "syl": [
      2
    ],
    "gendered": true,
    "male": [
      "wei",
      "jun",
      "hao",
      "ming",
      "qiang",
      "jian",
      "long",
      "tao",
      "feng",
      "gang",
      "bo",
      "cheng",
      "kang",
      "peng"
    ],
    "female": [
      "mei",
      "ling",
      "xiu",
      "ying",
      "hua",
      "lan",
      "jing",
      "fang",
      "xia",
      "ting",
      "na",
      "xue",
      "qin",
      "rong"
    ],
    "seeds": [
      "Zhiwei",
      "Xiaoming",
      "Meiling",
      "Jiahui",
      "Haoran",
      "Xiulan",
      "Guanyu",
      "Mulan"
    ],
    "lore": "A Chinese name puts the family name first — Wang, Li, Zhang, Liu, Chen — followed by a given name of one or two syllables, and each syllable is a character chosen for its meaning. Given names are wishes: <em>wei</em> (great), <em>qiang</em> (strong), <em>long</em> (dragon) and <em>jun</em> (handsome, or a gentleman) lean masculine; <em>mei</em> (beautiful), <em>ling</em> (bell or spirit), <em>hua</em> (flower) and <em>xiu</em> (elegant) lean feminine. The generator builds two-syllable given names in pinyin, the standard romanisation; add a surname in front and a courtesy name for a scholar or general and the character is ready for a wuxia court."
  },
  "indian": {
    "label": "Indian",
    "genre": [
      "fantasy",
      "historical"
    ],
    "onset": [
      "Raj",
      "Dev",
      "Rav",
      "Vik",
      "Arj",
      "Ad",
      "Sur",
      "Har",
      "Nar",
      "Mah",
      "Prem",
      "San",
      "Kav",
      "Anj",
      "Lak",
      "Priy",
      "Ash",
      "Am",
      "Ish",
      "Mad",
      "Kir",
      "Shan",
      "Vas",
      "Jag",
      "Gan",
      "Nik",
      "Ved",
      "Ush"
    ],
    "mid": [
      "a",
      "i",
      "u",
      "ra",
      "ma",
      "na"
    ],
    "coda": [
      "endra",
      "esh",
      "ish",
      "am",
      "an",
      "ant",
      "ik",
      "nath",
      "deep",
      "veer",
      "un",
      "a",
      "ika",
      "ita",
      "ini",
      "ani",
      "ya",
      "shri",
      "mala",
      "lata",
      "vati"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": true,
    "male": [
      "endra",
      "esh",
      "ish",
      "am",
      "an",
      "ant",
      "ik",
      "nath",
      "deep",
      "veer",
      "un"
    ],
    "female": [
      "a",
      "ika",
      "ita",
      "ini",
      "ani",
      "ya",
      "shri",
      "mala",
      "lata",
      "vati"
    ],
    "seeds": [
      "Arjuna",
      "Vikram",
      "Aditya",
      "Rajesh",
      "Lakshmi",
      "Draupadi",
      "Kavita",
      "Priya"
    ],
    "lore": "Most traditional Indian given names are Sanskrit, and many are compounds that can still be read: <em>Devendra</em> joins <em>deva</em> (god) to <em>Indra</em>, <em>Rajesh</em> is 'lord of kings', <em>Vikram</em> means valour. The great epics, the <em>Mahabharata</em> and <em>Ramayana</em>, supplied names that are still given today — Arjuna, Bhima, Sita, Draupadi. Masculine names often close on <em>-endra</em>, <em>-esh</em>, <em>-ish</em> or <em>-nath</em> (lord); feminine names on <em>-a</em>, <em>-ika</em>, <em>-ita</em>, <em>-ini</em> or <em>-vati</em>. The register is rich and rhythmic, and it carries well into any setting with epic heroes, river kingdoms and sages in the forest."
  },
  "satyr": {
    "label": "Satyr",
    "genre": [
      "dnd",
      "fantasy"
    ],
    "onset": [
      "Mar",
      "Sil",
      "Kro",
      "Amp",
      "Lyk",
      "Dap",
      "Thy",
      "Pho",
      "Kom",
      "Bak",
      "Oin",
      "Myr",
      "Pan",
      "Fau",
      "Sky",
      "Kal",
      "Nom",
      "Ter",
      "Ast",
      "Hyl",
      "Pet",
      "Ech",
      "Mel",
      "Tel",
      "Gel",
      "Dor"
    ],
    "mid": [
      "o",
      "e",
      "a",
      "i",
      "y"
    ],
    "coda": [
      "syas",
      "enus",
      "otos",
      "elos",
      "ax",
      "on",
      "is",
      "yx",
      "eus",
      "os",
      "ias",
      "ion",
      "ope",
      "ia",
      "ale",
      "ys",
      "ippe"
    ],
    "syl": [
      2,
      2,
      3
    ],
    "gendered": false,
    "seeds": [
      "Silenus",
      "Marsyas",
      "Krotos",
      "Ampelos",
      "Pan",
      "Faunus",
      "Komos",
      "Daphnis"
    ],
    "lore": "Satyr names come from the woods and vineyards of Greek myth. <em>Silenus</em> was the drunken old tutor of Dionysus, <em>Marsyas</em> the piper who challenged Apollo to a contest and lost, <em>Krotos</em> the satyr placed among the stars as Sagittarius, and <em>Ampelos</em> a youth turned into the first vine; the Romans added <em>Faunus</em>. The sound is rustic Greek: short bright openings, a vowel that skips, and an ending like <em>-os</em>, <em>-yx</em>, <em>-enus</em> or <em>-ias</em> that could be shouted across a revel. It suits D&D's fey satyrs, Feywild bards and any goat-legged rogue with a set of pipes."
  },
};

// 2026-12-29 additions from GSC gap analysis: astral elf + harengon demand, no pages existed.
const RACES4 = {
  astral_elf: { label:"Astral Elf", genre:["dnd","fantasy"],
    onset:["Ael","Cael","El","Gal","Ith","Lael","Mir","Nael","Ori","Sael","Thal","Vael","Astra","Cel","Lum","Stel"],
    mid:["a","ae","ia","il","or","en","al"], coda:["ndor","riel","thil","mir","las","ion","ara","eth","une","oril"],
    syl:[2,3,3], gendered:true, female:["a","ia","elle","ara"], male:["ion","or","eth","il"],
    seeds:["Aelion","Caelara","Ithmir","Laelune","Orieth","Saelara"],
    lore:"Astral elf names blend high-elven musicality with star, light and void imagery: long vowels, liquid consonants and celestial roots. They sound older and more distant than wood-elf names, as if spoken slowly across centuries in the Astral Sea." },
  harengon: { label:"Harengon", genre:["dnd","fantasy"],
    onset:["Bri","Clo","Fen","Haz","Jun","Lap","Mar","Pop","Ros","Sor","Tim","Wil","Bram","Cott","Fern","Holl"],
    mid:["a","e","i","o","er","en"], coda:["ble","wick","foot","hop","tail","burrow","meadow","thistle","clover","warren"],
    syl:[2,2,3], gendered:false,
    seeds:["Briarwick","Cloverfoot","Fennhop","Hazelburrow","Juniper","Poppythistle"],
    lore:"Harengon names are quick, warm and burrow-born: hedgerow plants, meadow words and soft hopping rhythms. They favour short bright openings and nature-compound family names that sound like a home address in the Feywild." },
};

// Month-2 generator TYPES: places and establishments rather than characters.
// Same schema as data/races.js, but `sep: " "` switches the engine into
// compound-word mode: onset and coda are whole words joined with a space
// ("Prancing" + "Pony"), each word is checked for pronounceability on its own,
// and the length ceiling is per-word rather than per-name. No gender pages.
const PLACES = {
  tavern: {
    label: "Tavern", genre: ["place"], sep: " ",
    onset: ["Golden","Prancing","Drunken","Rusty","Laughing","Silver","Crooked","Wandering","Sleeping","Broken",
      "Salty","Merry","Weary","Dancing","Howling","Gilded","Leaky","Jolly","Roaring","Hidden",
      "Crimson","Copper","Iron","Grinning","Lucky","Hungry","Thirsty","Blind","Crowned","Bearded",
      "Tipsy","Whistling","Old","Black","Red","Green","White","Velvet","Emerald","Amber",
      "Oaken","Winking","Frosted","Hollow","Yawning","Quiet","Noble","Purple","Painted","Lonely",
      "Lazy","Mossy","Toothless","Gentle","Wicked","Burning","Smiling","Weeping","Restless","Twisted",
      "Dusty","Moonlit","Sunken","Wayward","Vagabond","Stumbling","Kindly","Bawdy","Battered","Uneven",
      "Faithful","Nodding","Eager","Ancient","Idle","Jaded","Knotted","Jeweled","Zealous","Quarrelsome"],
    mid: ["and"],
    coda: ["Pony","Dragon","Stag","Boar","Griffin","Anchor","Tankard","Cauldron","Lantern","Flagon",
      "Goblet","Oak","Raven","Kraken","Unicorn","Minstrel","Goblin","Knight","Rooster","Fox",
      "Wyvern","Barrel","Hound","Lion","Mermaid","Ogre","Owl","Serpent","Wolf","Hart",
      "Falcon","Badger","Bard","Pilgrim","Troll","Wizard","Sailor","Piper","Fiddler","Dwarf",
      "Harpy","Gargoyle","Hedgehog","Toad","Basilisk","Phoenix","Bell","Keg","Kettle","Hearth",
      "Candle","Boot","Crown","Sword","Shield","Helm","Coin","Compass","Wheel","Wagon",
      "Mule","Goose","Swan","Crow","Bear","Otter","Cat","Ferret","Pelican","Sparrow"],
    syl: [2], gendered: false,
    seeds: ["The Prancing Pony","The Green Dragon","The Leaky Cauldron","The Yawning Portal","The Slaughtered Lamb","The Admiral Benbow","The Eolian","The Drunken Huntsman"],
    lore: "Tavern names follow the oldest formula in English signage: an adjective and a creature or object, painted on a board for customers who couldn't read. <em>The Prancing Pony</em>, <em>The Green Dragon</em>, <em>The Leaky Cauldron</em> — the pattern is medieval and real. Colours (Red, Green, Golden), states of drink (Drunken, Tipsy, Weary) and heraldic beasts (Stag, Lion, Griffin) dominate because that's what a sign-painter could draw. Put <em>The</em> in front of any name below and it is ready for a signboard.",
    anatomyNote: "Colour and creature is the commonest pairing, object and state of repair the second.",
    descNote: "built from real signboard conventions",
    tones: ["a classic roadside inn", "a dockside dive", "a respectable coaching house",
      "a hidden back-alley bar", "a rowdy soldiers' tavern", "a quiet scholars' haunt",
      "a frontier waystation", "the finest inn in the capital"],
  },
  guild: {
    label: "Guild", genre: ["place"], sep: " ",
    onset: ["Amber","Ashen","Argent","Azure","Brazen","Bronze","Burnished","Bitter","Crimson","Cobalt",
      "Copper","Crooked","Dusty","Darkened","Diligent","Ember","Emerald","Eastern","Exalted","Fallow",
      "Faithful","Forged","Gilded","Golden","Granite","Hollow","Hidden","Honest","Hammered","Iron",
      "Ivory","Indigo","Jade","Jeweled","Jasper","Keen","Kindled","Knotted","Leaden","Lowland",
      "Loyal","Marble","Mended","Midnight","Moonlit","Nameless","Northern","Nimble","Noble","Oaken",
      "Obsidian","Onyx","Patient","Pewter","Prudent","Quiet","Quickened","Quartered","Ribboned","Russet",
      "Ruthless","Silent","Silver","Slate","Steadfast","Tempered","Threadbare","Tallow","Umber","Unbroken",
      "Upright","Unseen","Velvet","Verdant","Vigilant","Violet","Weathered","Whetted","Winding","Yellow",
      "Yielding","Zealous"],
    mid: ["Quill","Hammer","Anvil","Compass","Key","Flame","Coin","Rose","Owl","Thorn",
      "Blade","Chain","Crown","Fang","Harp","Lamp","Loom","Mask","Oath","Rune",
      "Sail","Scale","Torch","Vine","Ward","Star","Moth","Gate","Bell","Bone",
      "Dagger","Feather","Ladder","Needle","Ring","Shield","Sickle","Spindle","Tome","Wheel",
      "Wing","Cog","Kiln","Oar","Pike","Rope","Shears","Sigil","Tongs","Vial",
      "Yoke","Arrow","Basin","Candle","Dice","Ledger","Cipher","Mortar","Sable","Ingot"],
    coda: ["Order","Lodge","Guild","Circle","League","Company","Conclave","Covenant","Chapter","College",
      "Union","Fellowship","Syndicate","Compact","Assembly","Cabal","Charter","Collective","Society","Brotherhood",
      "Sisterhood","Council","Court","Consortium","Coterie","Concord","Accord","Bureau","Trust","House",
      "Hall","Alliance","Chamber","Bench","Corps","Fraternity","Legion","Mission","Retinue","School",
      "Sodality","Troupe","Wardens","Workshop","Academy","Brigade","Coalition","Commune","Congress","Enclave",
      "Faction","Federation","Forum","Guildhall","Hanse","Institute","Lyceum","Militia","Movement","Network",
      "Quorum","Regiment","Seminary","Senate","Service","Stewards","Synod","Tribunal","Vanguard","Watch"],
    syl: [2, 2, 3], gendered: false,
    seeds: ["The Gilded Quill Society","The Silent Compact","The Order of the Iron Ledger","The Argent Vanguard","The Weathered Compass Company","The Bronze Hammer Lodge"],
    lore: "Guild names are the one fantasy register borrowed almost intact from real history. Medieval and early-modern trade bodies named themselves for their emblem and their legal form: the <em>Worshipful Company of Mercers</em>, the <em>Hanse</em>, the <em>Sodality of the Blessed Sacrament</em>. The emblem carried the trade for members who couldn't read a charter — a quill for scriveners, shears for cloth-cutters, a hammer for smiths — and the ending declared what kind of body it was in law: a <em>Company</em> was chartered, an <em>Order</em> was sworn, a <em>Circle</em> answered to nobody. Fantasy keeps both halves, which is why a good guild name tells you the trade and the politics in three words.",
    anatomyNote: "Emblem-and-charter is the commonest pairing, virtue-and-body the second; put <em>The</em> or <em>The Order of the</em> in front and the name is charter-ready.",
    descNote: "built from the real emblem-and-charter conventions of medieval trade guilds",
    tones: ["a chartered trade guild", "a sworn martial order", "a scholars' or scribes' college",
      "a thieves' guild operating in plain sight", "an artisans' company with a monopoly",
      "a secretive magical conclave", "a merchant consortium with a fleet",
      "an old order in genteel decline"],
  },
  city: {
    label: "City", genre: ["place"], sep: " ", fuse: true,
    onset: ["Amber","Ash","Alder","Black","Bright","Bramble","Cold","Crow","Copper","Cinder",
      "Dark","Deep","Dun","Dragon","Elder","Elm","East","Ever","Fair","Fern",
      "Frost","Gold","Grey","Glen","Green","High","Hazel","Holly","Iron","Ivy",
      "Isen","Juniper","King","Kestrel","Long","Lark","Low","Mist","Moon","Mill",
      "North","Never","Night","Oak","Old","Otter","Pine","Pike","Queen","Quarry",
      "Raven","Red","River","Rook","Salt","Silver","Stone","Storm","Sun","Swan",
      "Thorn","Tin","Umber","Under","Vale","Water","West","White","Winter","Wolf",
      "Yew","Yarrow","Wild","Ember","Hart"],
    mid: ["and"],
    coda: ["ford","bury","ton","ham","wick","holm","mouth","minster","chester","caster",
      "dale","mere","haven","gate","hold","deep","fell","forge","wind","run",
      "garden","bridge","port","watch","keep","march","moor","stead","thorpe","field",
      "brook","cliff","combe","crest","crag","cross","fall","fen","firth","grove",
      "hall","hearth","heath","helm","hill","hithe","hurst","kirk","landing","lea",
      "ley","mark","ness","reach","rest","ridge","rock","shaw","spire","stow",
      "strand","tor","tower","wall","well","wood","worth","wold","barrow","borough",
      "burgh","cairn","mead","pool","spring"],
    syl: [2], gendered: false,
    seeds: ["Waterdeep","Neverwinter","Winterfell","Ironforge","Stormwind","Highgarden","Riverrun","Silverymoon"],
    lore: "Fantasy city names are English place-names with the dragons left in. Real towns were named by welding a descriptive word onto a settlement element from Old English or Norse: <em>-ford</em> (a river crossing), <em>-bury</em> (a fortified place), <em>-ton</em> (a farmstead), <em>-wick</em> (a trading post), <em>-chester</em> (an old Roman fort), <em>-holm</em> (an island). That is exactly how <em>Waterdeep</em>, <em>Winterfell</em> and <em>Ironforge</em> are built — a landscape or material word, then the kind of place it is. Read any name below as a sentence about the city's origin and the map starts to explain itself.",
    anatomyNote: "Unlike taverns and guilds, the two halves are welded into a single word, the way real toponyms fuse — Ox + ford became Oxford. Landscape-and-crossing is the commonest pairing, material-and-fortress the second.",
    descNote: "built from the real Old English and Norse place-name elements behind every -ford, -bury and -wick",
    tones: ["a walled trading city", "a market town at a river crossing", "a mountain stronghold",
      "a fishing port", "a frontier fort-town", "a cathedral city",
      "an ancient capital", "a mining boomtown"],
  },
  ship: {
    label: "Ship", genre: ["place"], sep: " ",
    onset: ["Amber","Ashen","Azure","Black","Bold","Brave","Bright","Crimson","Cobalt","Copper",
      "Coral","Dark","Dawn","Drifting","Dusky","Eager","Ember","Emerald","Errant","Evening",
      "Fair","Fearless","Flying","Free","Gallant","Golden","Grey","Gilded","Howling","Hidden",
      "Honest","Iron","Ivory","Idle","Jade","Jolly","Keen","Kingly","Lucky","Laughing",
      "Lonely","Merry","Midnight","Moonlit","Night","Noble","Northern","Ocean","Old","Painted",
      "Proud","Quiet","Quick","Restless","Red","Rolling","Royal","Running","Salt","Scarlet",
      "Sea","Silent","Silver","Storm","Swift","Sunlit","True","Undaunted","Valiant","Velvet",
      "Wandering","Western","White","Wild","Winged","Yellow","Young","Zealous"],
    mid: ["and"],
    coda: ["Hind","Pearl","Venture","Revenge","Fortune","Promise","Gull","Albatross","Maiden","Wanderer",
      "Treader","Cloud","Swallow","Pelican","Heron","Petrel","Cormorant","Osprey","Kestrel","Falcon",
      "Dolphin","Marlin","Narwhal","Serpent","Kraken","Wolf","Fox","Hare","Stag","Lady",
      "Mistress","Bride","Widow","Duchess","Queen","Rose","Lily","Star","Comet","Horizon",
      "Tide","Wave","Gale","Squall","Tempest","Thunder","Spirit","Ghost","Wraith","Endeavour",
      "Discovery","Resolution","Defiance","Victory","Adventure","Fancy","Dream","Hope","Mercy","Grace",
      "Glory","Destiny","Courage","Arrow","Lance","Cutlass","Anchor","Compass","Lantern","Bounty",
      "Crown","Rover","Corsair","Runner","Raider","Seeker","Voyager","Unicorn","Mermaid","Sparrow"],
    syl: [2], gendered: false,
    seeds: ["Golden Hind","Black Pearl","Dawn Treader","Sea Venture","Flying Cloud","Mary Rose","Queen Anne's Revenge","Flying Dutchman"],
    lore: "Ship names have followed the same two-word grammar for five centuries: a quality and a thing the ship is meant to be. Drake's <em>Golden Hind</em> was renamed mid-voyage for the golden hind on his patron Christopher Hatton's crest; the <em>Sea Venture</em> wrecked on Bermuda in 1609; the clipper <em>Flying Cloud</em> set a New York to San Francisco record in 1851. Navies favoured virtues (<em>Resolution</em>, <em>Endeavour</em>, <em>Victory</em>), merchants and pirates favoured luck, birds and women (<em>Fancy</em>, <em>Swallow</em>, <em>Mary Rose</em>), and fiction inherited all of it — the <em>Black Pearl</em> and the <em>Dawn Treader</em> are built exactly the same way.",
    anatomyNote: "Colour and seabird is the classic merchant pairing, a fighting quality and a virtue the naval one; a ship is traditionally <em>she</em>, which is why women's titles — Lady, Maiden, Duchess, Widow — sit among the second words.",
    descNote: "built from five centuries of real naval, merchant and pirate naming conventions",
    tones: ["a pirate sloop", "a navy ship of the line", "a merchant galleon",
      "a smuggler's cutter", "an exploration vessel", "a whaling ship",
      "a river barge", "a ghost ship"],
  },
  kingdom: {
    label: "Kingdom", genre: ["place"], sep: " ", fuse: true,
    onset: ["Ald","Arn","Ash","Aur","Ast","Bel","Bran","Bor","Cael","Cal","Cor","Cas",
      "Dal","Dun","Dor","East","Eld","Elm","Est","Ever","Fal","Fen","Frost","Gal","Gold","Gar",
      "Hal","Hart","Hild","Iron","Ild","Ith","Jar","Jor","Kal","Kar","Kel","Lor","Lun","Lir",
      "Mar","Mer","Mor","Moon","Nor","North","Nar","Oak","Ost","Orn","Pel","Pal","Pen","Quel","Quar",
      "Rav","Ros","Ral","Rhun","Sal","Sel","Sil","Sol","Storm","Sun","South","Tal","Thal","Thar","Tor","Thorn",
      "Umb","Uld","Ulv","Val","Vald","Var","Ver","Vol","West","Win","Wyn","Wyr","Yar","Yor","Zan","Zar"],
    mid: ["and"],
    coda: ["land","mark","march","gard","garde","heim","holm","reach","wold","moor",
      "dale","vale","fell","dor","dar","dur","mir","myr","mar","ania",
      "enia","onia","aria","eria","oria","avia","ovia","thia","nia","dia",
      "ria","lia","sia","tia","via","ium","ica","ara","ora","eth",
      "ath","oth","ith","eros","andor","endor","ador","idor","rath","roth",
      "wen","ren","rim","stan","hold","lund","lind","ion","eon","inor",
      "anor","emar","shire","dun"],
    syl: [2], gendered: false,
    seeds: ["Gondor","Rohan","Westeros","Narnia","Cormyr","Northumbria","Mercia","Westmarch"],
    lore: "Real kingdoms are named for the people who held them or the ground they held, and the name usually says which. <em>England</em> is the land of the Angles, <em>Northumbria</em> the realm north of the Humber, <em>Mercia</em> the kingdom of the border-folk, and the Latin <em>-ia</em> of Francia, Hibernia and Lusitania simply means \"country of\". Fantasy kept the grammar and changed the roots: Tolkien's <em>-dor</em> is the Sindarin word for land (Gondor, stone-land; Mordor, black land), Rohan is the Riddermark to its own riders, and Westeros and Narnia wear the Latin ending like a crown. Every name below is a root for a people, a landscape or a founder welded to an ending that means realm.",
    anatomyNote: "Like city names the halves fuse into one word, but the endings are different: a city ends in a settlement element (-ford, -bury), a kingdom in a territory element — Germanic <em>-land</em>, <em>-mark</em>, <em>-gard</em>, Latin <em>-ania</em>, <em>-oria</em>, <em>-eria</em>, or the invented-language <em>-dor</em>, <em>-mir</em>, <em>-inor</em>. Root-and-Latin is the classic high-fantasy pairing, root-and-Germanic the frontier one.",
    descNote: "built from the real ethnonym and territory elements behind England, Mercia, Francia and Gondor",
    tones: ["an ancient high kingdom", "a frontier march", "a seafaring island realm",
      "a mountain principality", "a fallen empire's successor state", "a holy kingdom",
      "a steppe khanate", "a drowned or lost kingdom"],
  },
};






const RACES = { ...CORE, ...RACES2, ...RACES3, ...RACES4, ...PLACES };

// Deterministic PRNG (mulberry32) — the same URL always renders the same names, so
// pages stay stable across rebuilds. Google distrusts content that churns every crawl.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const isVowel = c => "aeiouy".includes(c);

// Glue two parts together, dissolving collisions at the seam so we don't emit
// Ilv+vaiss -> "Ilvvaiss" or Sea+aine -> "Seaaine".
function join(a, b) {
  if (!a) return b;
  if (!b) return a;
  const al = a[a.length - 1].toLowerCase(), bf = b[0].toLowerCase();
  if (al === bf) return a + b.slice(1);
  if (isVowel(al) && isVowel(bf) && a.length > 2) return a.slice(0, -1) + b;
  return a + b;
}

// Reject names that read as noise rather than language.
function pronounceable(n) {
  const s = n.toLowerCase();
  if (/(.)\1\1/.test(s))                   return false; // Xullryynn
  if (/[bcdfghjklmnpqrstvwxz]{4}/.test(s)) return false; // 4+ consonants
  if (/[aeiou]{3}/.test(s))                return false; // Eaioaine
  if (!/[aeiouy]/.test(s))                 return false;
  if (/(...)\1/.test(s))                   return false; // repeated trigram
  if (/(..)\1/.test(s))                    return false; // thethe
  if ((s.match(/[aeiou]{2}/g) || []).length > 2) return false;
  // reject stem echo: Pounce+pounce, Thistle+thistle
  if (s.length > 6 && s.slice(0, 4) === s.slice(-4)) return false;
  const half = Math.floor(s.length / 2);
  if (half >= 4 && s.slice(0, half) === s.slice(half, half * 2)) return false;
  // must alternate enough to be sayable: at least one vowel in the first 4 chars
  if (!/[aeiouy]/.test(s.slice(0, 4)))     return false;
  return true;
}

// Compound-word mode (places): whole words joined with R.sep, each word checked
// on its own, so "Prancing Pony" passes where a 13-letter name would not.
function generateCompound(R, r) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const syl = pick(r, R.syl);
    const parts = [pick(r, R.onset)];
    for (let i = 0; i < syl - 2; i++) parts.push(pick(r, R.mid));
    parts.push(pick(r, R.coda));
    const words = parts.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    if (words[0].toLowerCase() === words[words.length - 1].toLowerCase()) continue;
    if (!words.every(w => w.length >= 3 && w.length <= 11 && pronounceable(w))) continue;
    // fuse: English toponym style — elements welded into one word ("Waterdeep"),
    // rejecting doubled seams ("Frostton") and capping length so it reads as a name.
    if (R.fuse) {
      if (words.some((w, i) => i && words[i - 1].slice(-1).toLowerCase() === w[0].toLowerCase())) continue;
      const f = words[0] + words.slice(1).join("").toLowerCase();
      if (f.length <= 14 && !/(.)\1\1/.test(f.toLowerCase())) return f;
      continue;
    }
    const n = words.join(R.sep);
    if (n.length <= 24) return n;
  }
  return null;
}

function generateName(raceKey, gender, seedStr) {
  const R = RACES[raceKey];
  const r = rng(hash(seedStr));
  if (R.sep) return generateCompound(R, r);
  for (let attempt = 0; attempt < 60; attempt++) {
    const syl = pick(r, R.syl);
    let n = pick(r, R.onset);
    for (let i = 0; i < syl - 2; i++) n = join(n, pick(r, R.mid));
    let tail;
    if (R.gendered && gender === "female")    tail = pick(r, R.female);
    else if (R.gendered && gender === "male") tail = pick(r, R.male);
    else                                      tail = pick(r, R.coda);
    n = join(n, tail);
    n = n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
    if (n.length >= 4 && n.length <= 12 && pronounceable(n)) return n;
  }
  return null;
}

function generateSet(raceKey, gender, seedStr, count) {
  const out = new Set();
  let i = 0;
  while (out.size < count && i < count * 80) {
    const n = generateName(raceKey, gender, seedStr + ":" + i);
    if (n) out.add(n);
    i++;
  }
  return [...out];
}



// Pure command logic — no discord.js import, so every command is unit-testable
// with a plain object. index.js adapts real Discord interactions to this shape:
//   handle({ command, subcommand, options, guildId, userId, bank })
// and returns { content, embeds?, ephemeral? } for interaction.reply().


const SITE = "https://dndnamer.com";
const utm = (campaign) =>
  `${SITE}/?utm_source=discord&utm_medium=bot&utm_campaign=${campaign}`;
const cultureUrl = (key) =>
  `${SITE}/${key.replaceAll("_", "-")}-name-generator/?utm_source=discord&utm_medium=bot&utm_campaign=name`;

const PLACE_KEYS = ["tavern", "guild", "city", "ship", "kingdom"];
const CULTURES = Object.keys(RACES).filter((k) => !PLACE_KEYS.includes(k));
const PLACE_TYPES = PLACE_KEYS;

const label = (key) => RACES[key]?.label ?? key;
const clampCount = (n) => Math.min(20, Math.max(1, Math.floor(n) || 5));
// Fresh entropy per call so repeat commands differ; seed stays reproducible in tests.
const seed = (opts) => opts.seed ?? `${Date.now()}-${Math.random()}`;

function nameList(key, gender, count, opts) {
  const names = generateSet(key, gender ?? null, seed(opts), count);
  const title = `${label(key)}${gender ? ` (${gender})` : ""} names`;
  return {
    embeds: [{
      title,
      description: names.map((n, i) => `${i + 1}. **${n}**`).join("\n"),
      color: 0xc9a227,
      footer: { text: "DnDNamer — names built on each tradition's real phonetics" },
      url: cultureUrl(key),
    }],
    names,
  };
}

const NPC_ROLES = ["innkeeper", "blacksmith", "guard captain", "merchant", "priest",
  "thief", "bard", "farmer", "noble", "hermit", "sailor", "scholar"];
const NPC_HOOKS = ["owes a debt to the wrong guild", "collects maps of places that do not exist",
  "never removes their gloves", "is saving to buy back the family farm",
  "recognises one of the party and will not say from where", "keeps a locked box they refuse to open",
  "hums a song nobody else remembers", "is quietly training a successor",
  "lost a bet and is working it off in secret", "writes letters they never send"];

function handle(input) {
  const { command, subcommand, options = {}, guildId = "dm", userId = "user", bank } = input;
  switch (command) {
    case "name": {
      const culture = options.culture ?? "elf";
      if (!RACES[culture]) return { content: `Unknown culture. Try /cultures.`, ephemeral: true };
      return nameList(culture, options.gender, clampCount(options.count), options);
    }
    case "tavern": case "guild": case "city": case "ship": case "kingdom":
      return nameList(command, null, clampCount(options.count), options);
    case "npc": {
      const culture = options.culture ?? CULTURES[Math.floor(Math.random() * CULTURES.length)];
      const [name] = generateSet(culture, options.gender ?? null, seed(options), 1);
      const role = options.role ?? NPC_ROLES[Math.floor(Math.random() * NPC_ROLES.length)];
      const hook = NPC_HOOKS[Math.floor(Math.random() * NPC_HOOKS.length)];
      return {
        embeds: [{
          title: `${name} — ${label(culture)} ${role}`,
          description: `Hook: ${hook}.`,
          color: 0xc9a227,
          footer: { text: "DnDNamer NPC — save it with /bank save" },
          url: cultureUrl(culture),
        }],
        names: [name],
      };
    }
    case "cultures": {
      const list = CULTURES.map((k) => `\`${k}\` ${label(k)}`).join(" · ");
      return { content: `**${CULTURES.length} cultures:** ${list}\nPlaces: ${PLACE_KEYS.join(", ")}`, ephemeral: true };
    }
    case "bank": {
      if (!bank) return { content: "Bank unavailable.", ephemeral: true };
      const scope = guildId === "dm" ? `user:${userId}` : `guild:${guildId}`;
      if (subcommand === "save") {
        const name = String(options.name ?? "").trim().slice(0, 80);
        if (!name) return { content: "Give me a name to save.", ephemeral: true };
        const added = bank.save(scope, { name, note: String(options.note ?? "").slice(0, 200), by: userId });
        return { content: added ? `Saved **${name}** to the bank.` : `**${name}** is already in the bank.`, ephemeral: true };
      }
      if (subcommand === "list") {
        const rows = bank.list(scope);
        return {
          content: rows.length
            ? `**Name bank (${rows.length})**\n` + rows.map((r, i) => `${i + 1}. **${r.name}**${r.note ? ` — ${r.note}` : ""}`).join("\n")
            : "Bank is empty. Save one with /bank save.",
          ephemeral: true,
        };
      }
      if (subcommand === "remove") {
        const ok = bank.remove(scope, String(options.name ?? ""));
        return { content: ok ? "Removed." : "Not in the bank.", ephemeral: true };
      }
      if (subcommand === "export") {
        const rows = bank.list(scope);
        const md = rows.map((r) => `- ${r.name}${r.note ? ` — ${r.note}` : ""}`).join("\n");
        return { content: rows.length ? "```md\n" + md + "\n```" : "Bank is empty.", ephemeral: true };
      }
      return { content: "Use /bank save, list, remove or export.", ephemeral: true };
    }
    case "about":
      return {
        content: `**DnDNamer** generates fantasy names from each tradition's documented phonetics — 71 cultures, taverns, guilds, cities, ships and kingdoms.\nFull generators, guides and free printables: ${utm("about")}`,
        ephemeral: true,
      };
    default:
      return { content: "Unknown command. Try /about.", ephemeral: true };
  }
}

// Autocomplete source for the culture option (Discord caps at 25 choices).
function cultureChoices(query = "") {
  const q = query.toLowerCase();
  return CULTURES
    .filter((k) => k.includes(q) || label(k).toLowerCase().includes(q))
    .slice(0, 25)
    .map((k) => ({ name: label(k), value: k }));
}

// Slash-command definitions in Discord's raw JSON shape (no discord.js needed
// to register or validate). deploy-commands.js PUTs these to Discord.
const culture = {
  name: "culture", description: "Naming culture (start typing to search 66 cultures)",
  type: 3, required: false, autocomplete: true,
};
const gender = {
  name: "gender", description: "Gendered endings where the tradition uses them",
  type: 3, required: false,
  choices: [
    { name: "Female", value: "female" },
    { name: "Male", value: "male" },
    { name: "Any", value: "any" },
  ],
};
const count = {
  name: "count", description: "How many names (1-20, default 5)",
  type: 4, required: false, min_value: 1, max_value: 20,
};
const place = (name, description) => ({ name, description, options: [count] });

const COMMANDS = [
  { name: "name", description: "Generate fantasy names from a culture's real phonetics",
    options: [{ ...culture, required: true }, gender, count] },
  { name: "npc", description: "One NPC: name, role and a story hook",
    options: [culture, gender,
      { name: "role", description: "Role, e.g. innkeeper (random if blank)", type: 3, required: false }] },
  place("tavern", "Generate tavern and inn names"),
  place("guild", "Generate guild names"),
  place("city", "Generate city and town names"),
  place("ship", "Generate ship names"),
  place("kingdom", "Generate kingdom names"),
  { name: "cultures", description: "List every culture the bot can name from" },
  { name: "bank", description: "This server's saved name bank",
    options: [
      { name: "save", description: "Save a name to the bank", type: 1, options: [
        { name: "name", description: "The name to save", type: 3, required: true },
        { name: "note", description: "Optional note, e.g. who they are", type: 3, required: false }] },
      { name: "list", description: "Show the bank", type: 1 },
      { name: "remove", description: "Remove a name from the bank", type: 1, options: [
        { name: "name", description: "The name to remove", type: 3, required: true }] },
      { name: "export", description: "Export the bank as Markdown", type: 1 },
    ] },
  { name: "about", description: "About DnDNamer and the full generators" },
];

// DnDNamer Discord interactions endpoint for Cloudflare Workers (free tier,
// no card). No bot token lives here: Discord signs every interaction with
// Ed25519 and we verify against the app's public key (not a secret).
// Optional KV binding BANK stores /bank saves; without it bank replies
// explain it is not enabled yet, everything else works.


const hexToBytes = (hex) => {
  const clean = String(hex || "").trim();
  if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length % 2) return null;
  return Uint8Array.from(clean.match(/../g).map((b) => parseInt(b, 16)));
};

async function verifySignature(publicKeyHex, signatureHex, timestamp, bodyText) {
  const keyBytes = hexToBytes(publicKeyHex);
  const sigBytes = hexToBytes(signatureHex);
  if (!keyBytes || keyBytes.length !== 32 || !sigBytes || sigBytes.length !== 64 || !timestamp) return false;
  try {
    const key = await crypto.subtle.importKey("raw", keyBytes, { name: "Ed25519" }, false, ["verify"]);
    const data = new TextEncoder().encode(timestamp + bodyText);
    return await crypto.subtle.verify("Ed25519", key, sigBytes, data);
  } catch { return false; }
}

function parseOptions(options = []) {
  const out = {}; let subcommand = null;
  for (const o of options) {
    if (o.type === 1) { subcommand = o.name; Object.assign(out, parseOptions(o.options).options); }
    else out[o.name] = o.value;
  }
  return { subcommand, options: out };
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
const reply = (r) => json({ type: 4, data: {
  ...(r.content ? { content: r.content.slice(0, 2000) } : {}),
  ...(r.embeds ? { embeds: r.embeds } : {}),
  ...(r.ephemeral ? { flags: 64 } : {}),
}});

// KV-backed bank adapted to handlers.js sync interface: preload scope rows,
// run handler, persist if mutated.
async function withBank(env, scope, fn) {
  if (!env.BANK) return null;
  let rows = [];
  try { rows = JSON.parse((await env.BANK.get(scope)) || "[]"); } catch { rows = []; }
  const before = JSON.stringify(rows);
  const bank = {
    save: (s, entry) => {
      if (rows.some((r) => r.name.toLowerCase() === entry.name.toLowerCase())) return false;
      if (rows.length >= 500) return false;
      rows.push({ ...entry, at: new Date().toISOString() }); return true;
    },
    list: () => [...rows],
    remove: (s, name) => {
      const i = rows.findIndex((r) => r.name.toLowerCase() === name.toLowerCase());
      if (i < 0) return false; rows.splice(i, 1); return true;
    },
  };
  const result = fn(bank);
  if (JSON.stringify(rows) !== before) await env.BANK.put(scope, JSON.stringify(rows));
  return result;
}

async function handleInteraction(interaction, env) {
  if (interaction.type === 1) return json({ type: 1 }); // PING -> PONG
  const data = interaction.data || {};
  if (interaction.type === 4) { // autocomplete
    const focused = (data.options || []).find((o) => o.focused);
    return json({ type: 8, data: { choices: cultureChoices(focused?.value || "") } });
  }
  if (interaction.type !== 2) return json({ error: "unsupported interaction type" }, 400);
  const { subcommand, options } = parseOptions(data.options);
  const guildId = interaction.guild_id || "dm";
  const userId = interaction.member?.user?.id || interaction.user?.id || "user";
  const input = { command: data.name, subcommand, options, guildId, userId };
  if (data.name === "bank") {
    const scope = guildId === "dm" ? `user:${userId}` : `guild:${guildId}`;
    const result = await withBank(env, scope, (bank) => handle({ ...input, bank }));
    if (!result) return reply({ content: "Name bank storage is not enabled on this deployment yet. Generators all work — try /name.", ephemeral: true });
    return reply(result);
  }
  return reply(handle(input));
}

const __worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return json({ service: "DnDNamer Discord interactions", site: "https://dndnamer.com", commands: ["/name", "/npc", "/tavern", "/guild", "/city", "/ship", "/kingdom", "/cultures", "/bank", "/about"] });
    }
    if (request.method === "POST" && url.pathname === "/register") {
      const token = request.headers.get("x-bot-token");
      if (!token) return json({ error: "missing token" }, 400);
      const commands = await (await fetch("https://dndnamer.com/discord-commands.json")).json();
      const r = await fetch("https://discord.com/api/v10/applications/1587605022500458519/commands", { method: "PUT", headers: { authorization: "Bot " + token.trim(), "content-type": "application/json" }, body: JSON.stringify(commands) });
      return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json", "access-control-allow-origin": "https://dndnamer.com" } });
    }
    if (request.method === "OPTIONS" && url.pathname === "/register") return new Response(null, { headers: { "access-control-allow-origin": "https://dndnamer.com", "access-control-allow-headers": "x-bot-token", "access-control-allow-methods": "POST" } });
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
    const body = await request.text();
    const ok = await verifySignature(
      env.DISCORD_PUBLIC_KEY,
      request.headers.get("x-signature-ed25519"),
      request.headers.get("x-signature-timestamp"),
      body,
    );
    if (!ok) return new Response("invalid request signature", { status: 401 });
    let interaction;
    try { interaction = JSON.parse(body); } catch { return json({ error: "bad json" }, 400); }
    return handleInteraction(interaction, env);
  },
};

export default __worker;