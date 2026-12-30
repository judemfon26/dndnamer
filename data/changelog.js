// Public release history. Every entry corresponds to a real commit in this
// repository, and every claim about how a generator works was checked against
// the phonotactic table that actually ships.
export const CHANGELOG = [
  {
    date: "2026-12-30",
    title: "Foundry VTT v0.2.0, Discord bot server bank, Data Report charts and 15 custom social cards",
    body: `Synced both the offline <a href="/foundry/">Foundry VTT module (v0.2.0)</a> and the <a href="/discord/">Discord bot</a> to all 89 naming traditions (73 character cultures and 16 place &amp; item generators). Added the missing stylesheet and MIT license to the Foundry package, enabled Cloudflare KV storage for Discord's <code>/bank</code> commands, rebuilt <code>/discord/</code> with full site navigation and command docs, added three interactive-free SVG charts plus a downloadable 1800&times;1200 CC BY 4.0 infographic to <a href="/data-report/">The Sound of Fantasy Names</a>, and shipped 15 custom Open Graph cards for our newest generators and integrations.`,
  },
  {
    date: "2026-12-30",
    title: "10 new generators, inline generator filters, homepage search and 50 flagship gender pages",
    body: `Ten high-demand generators join the site — Human, High Elf, Wood Elf, Rogue, Cleric, Druid, Deity, Magic Item, Fantasy World and Fantasy Shop — bringing the library to 89 phonetically grounded traditions. Every character generator now includes live inline Gender, Format (first name or full name) and Length controls right inside the tool with zero page reloads, and the homepage adds instant search and category tabs. We also upgraded and indexed 50 flagship male and female naming pages across our top 25 races with pronunciation tables, surname guidance and FAQs, split letter pages into their own sitemap, and linked both the Foundry VTT module and Discord bot directly from site navigation.`,
  },
  {
    date: "2026-12-29",
    title: "Village, dungeon, castle, forest, mountain, island, temple and river generators, plus Premium waitlist",
    body: `Eight place generators join the <a href="/place-name-generator/">place hub</a>, each built on its own naming grammar: <a href="/village-name-generator/">villages</a> fuse crop, animal and clearing elements like real hamlets; <a href="/dungeon-name-generator/">dungeons</a> pair a condition with a structure; <a href="/castle-name-generator/">castles</a> carry heraldry and stone; <a href="/forest-name-generator/">forests</a>, <a href="/mountain-name-generator/">mountains</a>, <a href="/island-name-generator/">islands</a> and <a href="/river-name-generator/">rivers</a> follow landscape description; <a href="/temple-name-generator/">temples</a> declare a patron, relic or miracle. Every page documents the convention, and the new generators flow into the free API, embed widget and data report automatically. We also opened a <a href="/premium/">Premium waitlist</a> to test demand for synced Name Bank collections, campaign workspaces, bulk generation and commercial licensing. Joining is free, charges nothing, and every generator stays free either way.`,
  },
  {
    date: "2026-12-29",
    title: "Google Analytics 4 measurement",
    body: `The site now measures traffic with Google Analytics 4 so we can see which generators, guides and tools people actually use and whether the book and printables are being found. The privacy policy describes exactly what is collected and how to opt out. Names you generate or save, collections, notes, tags and email addresses are not sent to Analytics, and bank share-link contents are stripped from the page address before any analytics hit. The embed widget remains analytics-free.`,
  },
  {
    date: "2026-12-29",
    title: "The Sound of Fantasy Names data report",
    body: `We measured 26,237 generated names across all 71 traditions and published the results at <a href="/data-report/">The Sound of Fantasy Names</a>: average length and syllables, vowel share, first-letter diversity and signature endings for every generator, with the full dataset free to download as CSV and JSON under CC BY 4.0. Headlines: the average fantasy name is 7.7 letters and 2.7 syllables, elf names are 42.2% vowels against 35.6% for orc names, and 63% of angel names end in -el. The report is computed at build time from the same engine the generators ship, so the page and the datasets cannot drift apart.`,
  },
  {
    date: "2026-12-29",
    title: "Free name API and embed widget v2",
    body: `Every generator now ships as free static JSON at <a href="/api/">the DnD Namer API</a>: a culture catalogue, pre-generated name pools for all 71 traditions, curated meanings for the priority cultures, and an OpenAPI description. No key and no signup; fetch a culture file once, cache it, and sample locally, with a visible attribution link. The <a href="/embed/">embed widget</a> was rebuilt on the same pools, so it finally shows the culture it was asked for, with re-roll, tap-to-copy, star-to-save, gender, count, theme and culture-picker options. Older embed snippets keep working unchanged.`,
  },
  {
    date: "2026-12-29",
    title: "Saved Name Bank with collections, session draw, export and share links",
    body: `Starred names now have a proper home at <a href="/bank/">the Saved Name Bank</a>. Organise them into campaign collections, add notes and tags, mark names used as they enter play, and draw an unused name mid-session when the party asks for someone unplanned. The bank exports to JSON, CSV, Markdown and a print sheet, imports those formats back, and creates share links that carry a filtered collection to a co-game-master or writing partner. Everything remains local to your browser with no account; names starred before this release migrate automatically.`,
  },
  {
    date: "2026-12-29",
    title: "Giant, necromancer, bard, paladin, ranger, witch, Chinese, Indian and satyr generators",
    body: `Nine more traditions join the set, each with its own phonotactic table and editorial. Giant names follow the Norse jotnar register; necromancer, bard, paladin, ranger and witch cover the class-flavoured searches players actually make; Chinese and Indian generators add meaningful-element naming beyond the European defaults; satyr names bring the Dionysian revel register. The DM tools also gained canonical tags, structured data and sitemap entries so NPC, tavern, loot, quest and town generators are discoverable as first-class pages.`,
  },
  {
    date: "2026-11-24",
    title: "Persian, Mongol and Knight generators",
    body: `Three more traditions join the set. Persian names pair openings like <em>Shah-</em>, <em>Dar-</em> and <em>Rox-</em> with masculine endings such as <em>-shid</em>, <em>-yar</em> and <em>-zad</em>, or feminine ones such as <em>-bano</em>, <em>-dokht</em> and <em>-gol</em>. Mongol names use steppe openings like <em>Tem-</em> and <em>Bat-</em>, closing on <em>-tai</em>, <em>-khan</em> and <em>-bold</em> for men and <em>-ujin</em>, <em>-tuya</em> and <em>-naran</em> for women. The Knight generator follows the Arthurian blend of Welsh openings and French romance endings: <em>-celot</em>, <em>-ivere</em> and <em>-hault</em> for knights, <em>-ette</em>, <em>-iene</em> and <em>-ide</em> for ladies.`,
  },
  {
    date: "2026-11-10",
    title: "Greek, Slavic and Aztec generators",
    body: `Three historical traditions join the set, each with its own phonotactic table. Greek names are gendered by their endings: <em>-andros</em>, <em>-okles</em>, <em>-ippos</em> and the patronymic <em>-ides</em> for men, <em>-a</em>, <em>-ope</em>, <em>-ine</em> and <em>-ora</em> for women, spelled with <em>k</em> as the Greeks wrote them. Slavic names weld a root to an ending through a linking vowel — <em>Bog-</em>, <em>Rad-</em>, <em>Yaro-</em> onto <em>-slav</em>, <em>-mir</em>, <em>-gost</em> — with feminine forms in <em>-slava</em>, <em>-mira</em> and <em>-mila</em>. Aztec names close on real Nahuatl noun endings such as <em>-coatl</em>, <em>-tli</em>, <em>-pilli</em> and the honorific <em>-tzin</em>, and are not split by gender because Nahuatl does not mark it.`,
  },
  {
    date: "2026-10-21",
    title: "Monk, barbarian and warlock generators, plus kingdom names",
    body: `Three class-flavoured traditions join the race set. Monk names follow the Theravada <em>dharma name</em> practice: open Pali syllables with aspirated <em>Bha-</em> and <em>Dha-</em> openings, closing on <em>-nanda</em>, <em>-pala</em> and <em>-mitta</em> for men and <em>-vati</em>, <em>-ika</em> and <em>-ani</em> for women. Barbarian names are built the way the Goths and Vandals built theirs, two elements welded together — <em>Al-</em>, <em>Theud-</em>, <em>Gais-</em> onto <em>-ric</em>, <em>-mund</em>, <em>-wulf</em>, <em>-hild</em>. Warlock names open sharp (<em>Hex-</em>, <em>Vex-</em>, <em>Nyx-</em>) and close whispered (<em>-iss</em>, <em>-rath</em>, <em>-wyn</em>). The kingdom generator completes the Month-2 place set: it fuses a root onto a territory ending — Germanic <em>-land</em> and <em>-mark</em>, Latin <em>-ania</em> and <em>-oria</em>, Tolkien's <em>-dor</em>.`,
  },
  {
    date: "2026-10-06",
    title: "Japanese, genie and svirfneblin generators, plus ship names",
    body: `The Japanese set is built strictly from open syllables — consonant plus vowel, no clusters — and closes on the real gendered endings: <em>-ko</em>, <em>-mi</em> and <em>-hime</em> for women, <em>-ro</em>, <em>-shi</em>, <em>-maru</em> and <em>-suke</em> for men. Genie names open on Arabic-register fricatives (<em>Kha-</em>, <em>Sha-</em>, <em>Az-</em>) and close short on <em>-ir</em>, <em>-mir</em> and <em>-zad</em>. Svirfneblin get their own table rather than the gnome one because deep-gnome names land hard: <em>-tick</em>, <em>-gulp</em>, <em>-dorn</em>, after Belwar Dissengulp. A ship-name generator joins the place tools, pairing a quality with a namesake the way real ships from the <em>Golden Hind</em> onward were named.`,
  },
  {
    date: "2026-10-02",
    title: "Wizard, Roman and Egyptian generators, plus city names",
    body: `Three new traditions, each with its own phonotactic table rather than a reskin of an existing one. The Egyptian set is built from theophoric compounds — the god-elements that most real Egyptian personal names were assembled around, which is why it opens on <em>Amen-</em>, <em>Hor-</em> and <em>Ankh-</em> and closes on <em>-hotep</em>, <em>-mose</em> and <em>-tari</em>. The Roman set uses the Latin nomen endings (<em>-us</em>, <em>-ius</em>, <em>-ianus</em>, <em>-a</em>) that mark grammatical gender, so masculine and feminine forms differ the way they actually did. The wizard set is reverse-engineered from the endings that carry the archetype in fiction — <em>-dalf</em>, <em>-lin</em>, <em>-ster</em>, <em>-kainen</em>. A compound city-name generator shipped alongside them.`,
  },
  {
    date: "2026-09-22",
    title: "Demon, angel and samurai generators, plus guild names",
    body: `Angel names are composed rather than shuffled: a stem carries the attribute and a theophoric suffix (<em>-el</em>, <em>-iel</em>, <em>-ael</em>) carries the divine part, which is the pattern behind Ariel, Gabriel and Michael. Demon names take the opposite register — hard stops and back-of-the-throat codas like <em>-goth</em>, <em>-zul</em> and <em>-rax</em>. The samurai set is built from Japanese name elements (<em>Aka-</em>, <em>Kuro-</em>, <em>Ishi-</em> against <em>-moto</em>, <em>-shige</em>, <em>-hiro</em>) so the halves combine the way real compounds do. A guild-name generator was added for the organisations characters belong to.`,
  },
  {
    date: "2026-09-17",
    title: "Half-elf, duergar and dragon generators, plus tavern names",
    body: `Half-elf names got their own table rather than being pointed at the elf one: the openings stay elvish but the endings widen to include human-register forms, so the output sits between the two cultures instead of inside one. Duergar split from dwarf because grey-dwarf names take a harsher turn — <em>Khazgrim</em>, <em>Morzur</em>, <em>Thurdun</em> against the rounder dwarven set. The dragon generator covers true draconic names, which run longer and more ceremonial than dragonborn ones. The tavern generator was the site's first compound place-name tool.`,
  },
  {
    date: "2026-09-08",
    title: "Bugbear, hobgoblin and half-orc generators",
    body: `The goblinoid family had been collapsed into one orc-shaped table, which was wrong. Bugbear names are now locked to two blunt syllables; hobgoblin names allow a third and resolve on ordered, harder codas; half-orc names are gendered and include an empty ending, so some come out as bare human-length stems and others carry orcish weight. Each page documents the difference rather than asserting it.`,
  },
  {
    date: "2026-09-02",
    title: "Changeling, triton and githyanki generators",
    body: `Three races whose conventions are genuinely unusual. Changelings take a new name with each new face, so the generator is capped at a single syllable and produces short borrowed-sounding words — <em>Ash</em>, <em>Fei</em>, <em>Gray</em> — rather than a fixed tradition. Triton names are assembled from Greek sea-roots (<em>Coral-</em>, <em>Delph-</em>, <em>Nerei-</em>) on classical endings. Githyanki names keep the glottal breaks that mark the race in print: <em>B'rak</em>, <em>Kar'i</em>, <em>Quith</em>.`,
  },
  {
    date: "2026-08-30",
    title: "Editorial overhaul: every race page documents its tradition",
    body: `The largest single change to the site. Every race generator gained hand-written sections on where its naming tradition comes from, how to build a name in that tradition by hand, and how to use it at the table — roughly 150 to 400 words per race, written individually rather than templated. Four long-form naming guides were added at the same time, and a build-time quality gate was introduced that fails the deploy if any page falls below its word floor, if any internal link is dead, or if any race is missing its editorial.`,
  },
  {
    date: "2026-08-26",
    title: "Aarakocra, minotaur and centaur generators",
    body: `Minotaur and centaur names come straight from the Greek sources the creatures do — Asterion, Brontes, Chiron, Pholus, Nessus — so both tables are built on Greek stems and the <em>-on</em>, <em>-os</em>, <em>-us</em>, <em>-ios</em> endings that carry them. Aarakocra went the other way: open vowel endings (<em>-a</em>, <em>-ee</em>, <em>-ra</em>) and sharp k sounds, for names meant to come out of a beak.`,
  },
  {
    date: "2026-08-21",
    title: "Lizardfolk, kenku and tortle generators",
    body: `The first expansion past the core races. Kenku are the genuinely odd one: they speak in mimicry, so their names are onomatopoeic compounds — <em>Clatterbeak</em>, <em>Rattlewing</em>, <em>Echocall</em> — and the generator joins a sound to a body part rather than running syllables together. Lizardfolk and tortle use conventional phonotactic tables with their own sibilant and open-vowel registers.`,
  },
  {
    date: "2026-08-21",
    title: "DnD Namer launches",
    body: `The site went live with generators for the core D&D races, each built from a hand-written phonotactic table — the openings, syllable patterns and endings that make a name belong to its tradition — rather than a shuffled syllable list. Letter pages, gender variants and a saved-names bank shipped with it.`,
  },
];
