"use strict";
/* DnD Namer tools — standalone, no dependencies. Data + generators + UI. */
const $=(s,r=document)=>r.querySelector(s);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;
const int=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const sample=(a,n)=>{const c=[...a],o=[];while(o.length<Math.min(n,c.length)){o.push(c.splice(Math.floor(Math.random()*c.length),1)[0]);}return o;};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Names ---------- */
const NAMES={
 human:{a:["Bran","Cas","Del","Ed","Fen","Gar","Hal","Is","Jor","Kat","Lor","Mar","Nor","Os","Pet","Quin","Ros","Sil","Tam","Ul","Ver","Wil","Yar","Al","Ber","Cor","Dan","El","Fre","Gil"],b:["a","an","en","ia","ic","in","is","on","or","us","ette","ina","mund","ric","win","da","la","na","ra","ta"],s:["Ashford","Barrow","Copperfield","Dunmore","Eastvale","Fairwind","Grimsby","Halloway","Ironwood","Kestrel","Lantern","Millbrook","Northgate","Oakenshield","Proudfoot","Quill","Ravensworth","Stonebridge","Thornbury","Underhill","Vale","Westmarch","Yarrow","Amberly","Blackwood","Crowley","Duskhaven","Emberton","Frost","Goldleaf"]},
 elf:{a:["Ae","Ara","Cael","El","Faen","Gal","Ith","Lae","Lor","Mira","Nae","Oen","Syl","Thal","Vael","Ael","Bel","Cele","Dae","Ere","Fin","Gala","Hala","Ila","Kae","Lia","Mae","Nia","Ora","Rae"],b:["ndra","lith","mir","niel","riel","thas","wyn","ara","eth","iel","ion","is","or","une","ya","las","lin","mar","nas","ril"],s:["Moonwhisper","Starweaver","Silverleaf","Dawnblade","Nightbreeze","Thistledown","Windrider","Amberglade","Brightwater","Cloudsong","Deeproot","Evenstar","Frostpetal","Goldensong","Highgrove","Ivyveil","Lakesong","Mistral","Oakheart","Riverglade","Suncrest","Thornveil","Willowshade","Yewbranch"]},
 dwarf:{a:["Bal","Bor","Dag","Dur","Far","Gim","Har","Kaz","Mor","Nor","Or","Rag","Thar","Thor","Ul","Var","Ad","Bel","Brun","Dol","Eik","Fen","Glo","Hel","Ing","Kor","Lok","Mag","Nar","Ott"],b:["in","or","ur","ak","ek","ik","on","und","grim","din","far","gar","lin","mund","nar","rik","sten","var","wyn","da"],s:["Ironfist","Stonebeard","Goldvein","Hammerfall","Deepdelver","Forgeheart","Granitejaw","Oathkeeper","Runehammer","Steelbraid","Thundervein","Anvilborn","Barrelhelm","Coalbeard","Earthshaker","Fireforge","Grimstone","Hardhelm","Ironvein","Kegbreaker","Longbeard","Mountainborn","Oakenshield","Rockfist"]},
 halfling:{a:["Bil","Cor","Dob","Eld","Fal","Gam","Hob","Lan","Mer","Nib","Os","Per","Ros","Sam","Tob","Wil","Ada","Bel","Cal","Dil","Elb","Fen","Gil","Hal","Ivy","Jas","Kel","Lil","Mil","Nel"],b:["bo","do","go","lo","mo","no","po","ro","so","to","by","dy","fy","gy","ly","my","ny","ry","sy","ty"],s:["Bramblefoot","Copperkettle","Dandelion","Fairmeadow","Goldberry","Honeypot","Juniper","Kettlebrook","Littlefoot","Merryweather","Nettlefield","Oatcake","Puddifoot","Quickstep","Rumblebelly","Shortcrust","Tealeaf","Underbough","Warmhearth","Yellowleaf","Appleby","Barleycorn","Cloverfield","Dewberry"]},
 tiefling:{a:["Ak","Ama","Bar","Cal","Dam","Ek","Far","Gal","Hes","Ish","Kal","Ler","Mal","Mor","Nym","Ori","Pel","Rav","Sel","Tha","Val","Zar","Ash","Bel","Cor","Dev","Em","Fen","Gor","Hel"],b:["akos","ara","ek","ias","iel","ion","is","or","oth","us","aia","ea","ia","ina","ira","ora","ula","yra","eth","ith"],s:["Hope","Mercy","Ruin","Sorrow","Virtue","Creed","Despair","Exile","Fable","Grace","Havoc","Ink","Justice","Kindred","Lament","Mirth","Nemesis","Omen","Poetry","Quest","Reverie","Silence","Tempest","Umbra","Vigil","Woe"]},
 orc:{a:["Bag","Brak","Dak","Gar","Ghor","Grok","Harg","Karg","Korg","Lok","Mog","Nar","Og","Rag","Shag","Thok","Ugl","Varg","Warg","Yag","Zag","Az","Bol","Drog","Farg","Gul","Hruk","Krul","Murg","Naz"],b:["ak","ash","ek","ok","uk","ag","eg","og","ug","ath","eth","oth","uth","arg","erg","org","urg","ashk","oshk","ushk"],s:["Skullsplitter","Bonecrusher","Bloodaxe","Doomhammer","Fleshrender","Gorefang","Ironjaw","Kneebreaker","Longtusk","Mudstomper","Nightstalker","One-Eye","Rageborn","Scarface","Throatcutter","Warbringer","Ashwalker","Battleborn","Cragfist","Deathhowl","Fangbearer","Grimjaw","Hordebreaker","Ironhide"]},
 gnome:{a:["Al","Bar","Bim","Cal","Dim","El","Fen","Gil","Hob","Ilo","Jib","Kip","Lim","Mim","Nib","Olo","Pim","Quil","Rim","Sim","Tim","Ulo","Vim","Wil","Xan","Yim","Zim","Ari","Bel","Cor"],b:["bert","ble","dle","fle","gle","kle","mle","nle","ple","rle","sle","tle","wick","wickle","bertle","dink","fink","gink","link","mink"],s:["Fizzlebang","Geargrinder","Nackle","Pock","Raulnor","Scheppen","Timbers","Beren","Daffodil","Filchbatter","Garrick","Higglebottom","Knickknack","Loopmottin","Murnig","Nackle","Oneshoe","Pock","Raulnor","Scheppen","Timbers","Bafflestone","Cogwhistle","Dabblebrook","Fiddlefern"]},
 dragonborn:{a:["Ar","Bal","Dra","Fen","Gar","Hes","Ith","Kav","Lor","Mer","Nar","Oth","Per","Rav","Sar","Tha","Tor","Uth","Val","Vor","Xan","Yar","Zar","Aka","Bra","Cor","Dax","Ere","Fyr","Gor"],b:["ash","ek","esh","ik","ish","ok","osh","uk","ush","ath","eth","ith","oth","uth","ax","ex","ix","ox","ux","yx"],s:["Clethtinthiallor","Daardendrian","Delmirev","Drachedandion","Fenkenkabradon","Kepeshkmolik","Kerrhylon","Kimbatuul","Linxakasendalor","Myastan","Nemmonis","Norixius","Ophinshtalajiir","Prexijandilin","Shestendeliath","Turnuroth","Verthisathurgiesh","Yarjerit"]}
};
function personName(ancestry){
  const key=ancestry&&NAMES[ancestry]?ancestry:pick(Object.keys(NAMES));
  const n=NAMES[key];
  return {name:cap(pick(n.a)+pick(n.b))+" "+pick(n.s),ancestry:key};
}

/* ---------- NPC ---------- */
const NPC={
 role:["innkeeper","blacksmith","herbalist","town guard","merchant","priest","bard","farmer","fisher","scribe","stablehand","midwife","hunter","ferry keeper","tax collector","gravedigger","cartographer","beekeeper","librarian","smuggler","retired soldier","wandering tinker","milliner","locksmith"],
 trait:["laughs before finishing their own jokes","never sits with their back to a door","collects other people's lost buttons","speaks to animals as equals","keeps immaculate ledgers in three colours of ink","hums sea shanties while working","always offers food before business","remembers every face, forgets every name","polishes a lucky coin when nervous","argues with the weather like it owes money","writes letters they never send","counts exits in every room","gives blunt advice, kindly meant","trades gossip like currency","is gentle with children and terrifying to bullies","never quite meets your eye — always watching the street"],
 want:["to retire somewhere the bells ring on time","to pay off a family debt before winter","to be remembered for one brave thing","to find a lost sibling last seen on the coast road","to buy back the family farm","to learn to read before their grandchild does","to prove the old mine is not haunted","to get one song sung in the capital","to keep the shop open one more year","to see the sea before they die","to clear their name after an old accusation","to marry for love, not arrangement"],
 secret:["owes money to someone dangerous","once deserted a post and never told anyone","is hiding a fugitive in the cellar","can read a language they claim not to know","swapped identities with a sibling years ago","found something buried and told no one","is quietly informing for the watch","is the anonymous donor keeping the shrine lit","forged one signature, once, for a good reason","knows who really started the fire"],
 manner:["taps two fingers when thinking","finishes sentences with '…you see?'","stands too close, warmly","whispers even when alone","gestures with whatever tool is in hand","bows slightly to everyone, even dogs","speaks in lists of three","pauses long before answering, then answers fully"],
 line:["“You look like trouble that pays. Sit.”","“I don't know anything. Ask me again slower.”","“Everything here has a price. Some of it is even money.”","“Mind the step. It minds you back.”","“I've buried better liars than you, friend.”","“Tea first. Truth after.”","“That road? Folks come back different.”","“I keep what people leave behind. Mostly stories.”"],
 hook:["asks the party to carry a sealed letter — and not open it","will trade a map for one night's guard duty","needs an escort before dawn, no questions","offers a discount if the party settles a local dispute","begs help finding a missing apprentice","warns the party someone has been asking about them by name"]
};
function genNPC(o){
  const p=personName(o.ancestry==="any"?null:o.ancestry);
  const role=o.role==="any"?pick(NPC.role):o.role;
  const vibe=o.vibe||"any";
  const ages={young:"young adult",adult:"in their prime",elder:"grey at the temples"};
  const age=vibe==="elder"?"elder":vibe==="young"?"young":"adult";
  return {kind:"NPC Card",title:p.name,sub:`${cap(p.ancestry)} ${role} — ${ages[age]}`,
    fields:[["Personality",cap(pick(NPC.trait))],["Wants",cap(pick(NPC.want))],
      ["Secret",cap(pick(NPC.secret))],["Mannerism",cap(pick(NPC.manner))],
      ["At the table",cap(pick(NPC.hook))]],
    quote:pick(NPC.line)};
}

/* ---------- Tavern ---------- */
const TAVERN={
 adj:["Gilded","Sleepy","Crooked","Amber","Merry","Silent","Copper","Velvet","Rusty","Golden","Wandering","Howling","Tipsy","Lantern","Mossy","Brass","Crimson","Hollow","Jolly","Lucky","Midnight","Prancing","Salty","Thirsty","Weary","Winking"],
 noun:["Stag","Boar","Dragon","Fox","Owl","Raven","Badger","Goat","Mermaid","Knight","Wizard","Fiddler","Tankard","Barrel","Anvil","Crown","Moon","Star","Bridge","Lantern","Kettle","Sparrow","Wolf","Bear","Serpent","Unicorn"],
 styleNames:{cozy:["Hearth","Nook","Corner","Cottage"],rough:["Pit","Den","Scar","Knuckle"],fancy:["Crown","Peacock","Marble","Velvet"],spooky:["Crypt","Gallows","Widow","Shroud"],sailor:["Anchor","Tide","Gull","Harbour"]},
 sign:["a painted sign that creaks in a key nobody can name","a real antler chandelier, dusted weekly","a sign repainted every spring, slightly wrong each time","a carved figure whose eyes follow the door","a brass bell guests ring for luck — and rounds","a sign hung upside down since a famous brawl"],
 dish:["pepper stew with dumplings the size of fists","roast boar with honeyed parsnips","mushroom pie under a flaky golden lid","salt fish, brown bread, and pickled eggs","lamb shanks braised in dark ale","cheese-and-leek pasties, still steaming","river trout with sorrel butter","black pudding, fried apples, and strong tea"],
 drink:["smoked porter","honey mead with a kick","cider that tastes of orchards and trouble","spiced wine served in pewter","small ale, honest and cheap","plum brandy in thimble glasses","ginger beer with real fire in it","a house ale named after a local scandal"],
 vibe:{cozy:"low beams, woodsmoke, and a cat asleep on the best chair",rough:"sawdust floors, loud dice, and a bouncer named Mercy",fancy:"crystal, quiet strings, and prices whispered, not listed",spooky:"candlelight, cold spots, and portraits that get moved",sailor:"nets on the walls, sea songs, and boots by the fire",any:"woodsmoke, low talk, and a fire that never quite dies"},
 rumor:["the cellar connects to tunnels older than the town","a guest upstairs never checks out and never ages","the well water turned sweet the night of the comet","someone pays the keeper in ancient coins","the third stair groans only for liars","a map is carved under the corner table"],
 trouble:["a rival inn is poaching the cook","the ale delivery is three days late","a wedding and a wake booked the same night","the chimney smokes and nobody will climb up","a beloved regular has stopped coming","the cellar door was found open at dawn"]
};
function genTavern(o){
  const style=o.style||"any";
  const pair=sample(TAVERN.noun,2);
  const name=chance(.55)?`The ${pick(TAVERN.adj)} ${pick(TAVERN.noun)}`
    :`The ${pair[0]} & ${pair[1]}`;
  const keeper=personName(o.keeper==="any"||!o.keeper?null:o.keeper);
  return {kind:"Tavern",title:name,sub:cap(TAVERN.vibe[style]||TAVERN.vibe.any),
    fields:[["Sign",cap(pick(TAVERN.sign))],
      ["Keeper",`${keeper.name} (${keeper.ancestry}) — ${pick(NPC.trait)}`],
      ["House specialty",cap(pick(TAVERN.dish))],["Pour",cap(pick(TAVERN.drink))],
      ["Rooms",`${int(3,14)} rooms, ${int(3,25)} sp a night, bath ${int(1,5)} sp extra`],
      ["Rumor at the bar",cap(pick(TAVERN.rumor))],["Tonight's trouble",cap(pick(TAVERN.trouble))]]};
}

/* ---------- Loot ---------- */
const LOOT={
 tier:{common:{rarity:"Common",value:()=>[int(5,80),"gp"],power:"a small, reliable convenience"},
   uncommon:{rarity:"Uncommon",value:()=>[int(100,600),"gp"],power:"a real edge, once a day"},
   rare:{rarity:"Rare",value:()=>[int(800,5000),"gp"],power:"the kind of power people scheme for"},
   legendary:{rarity:"Legendary",value:()=>[int(10000,90000),"gp"],power:"history will argue about this"}} ,
 type:{weapon:["longsword","shortbow","warhammer","dagger","spear","handaxe","rapier","quarterstaff"],
   armor:["shield","breastplate","leather armour","helm","cloak","boots","gauntlets","bracers"],
   wondrous:["lantern","key","mirror","compass","quill","teapot","music box","hourglass","mask","rope","flask","bell"],
   jewellery:["ring","amulet","circlet","brooch","torc","earring","bracelet","pendant"]},
 material:["moon-silver","blackened steel","rowan and brass","dragon-scale inlay","frost-glass","obsidian","warm copper","pale gold","ironwood","pearl and jet","star-metal","bone and amber"],
 epithet:["the Patient","the Last Word","of the Ninth Bell","the Borrowed","of Small Mercies","the Unfinished","of the Deep Road","the Twice-Lost","of Winter's End","the Honest","of the Hollow King","the Returning"],
 nameA:["Thorn","Ember","Frost","Storm","Gloom","Dawn","Dusk","Star","Moon","Blood","Stone","Wind","Wave","Ash","Gold","Iron","Night","Sun","Mist","Raven"],
 nameB:["fall","brand","song","keeper","caller","bite","ward","light","shard","heart","tongue","walker","maker","seeker","binder","speaker"],
 property:["glows faintly near lies told with intent","is always the right temperature to hold","points toward the nearest clean water","lets the bearer hear whispers through one wall","never gets wet, muddy, or lost for long","mends one small broken thing at dawn","stores one spoken sentence to replay later","makes the bearer's shadow lag a heartbeat behind","sings softly before danger, in tune","opens one lock that was made to be opened","keeps food fresh and drink cold","shows the last face that looked into it"],
 quirk:["hums when its owner is lying","must be thanked after use, politely","grows heavier near buried gold","smells faintly of rain and libraries","attracts moths, harmlessly","whispers the names of the dead nearby","only works for someone who has been lost","leaves faint golden footprints for an hour"],
 lore:["carried by a cartographer who mapped a country that no longer exists","won in a wager against a very patient devil","forged for a wedding that became a war","lost three times, found three times, by the same family","the last work of a smith who swore off metal","kept in a shrine until the shrine asked it to leave"]
};
function genLoot(o){
  const tier=o.tier==="any"?pick(Object.keys(LOOT.tier)):o.tier;
  const type=o.type==="any"?pick(Object.keys(LOOT.type)):o.type;
  const item=pick(LOOT.type[type]);
  const [amount,unit]=LOOT.tier[tier].value();
  const coins=`${int(2,40)*10} gp in mixed coin, ${int(1,6)} gems worth ${int(10,100)} gp each`;
  return {kind:"Loot",title:`${pick(LOOT.nameA)}${pick(LOOT.nameB)}, ${pick(LOOT.epithet)}`,
    sub:`${LOOT.tier[tier].rarity} ${item} — ${LOOT.tier[tier].power}`,
    fields:[["Made of",cap(pick(LOOT.material))],["Property",cap(pick(LOOT.property))],
      ["Quirk",cap(pick(LOOT.quirk))],["Value",`About ${amount.toLocaleString()} ${unit}`],
      ["Also in the haul",cap(coins)],["Lore",cap(pick(LOOT.lore))]]};
}

/* ---------- Quest hooks ---------- */
const QUEST={
 patron:["a retired adventurer who swore they'd never hire adventurers","the town's youngest-ever mayor","a merchant whose caravan vanished twice on the same road","a priest who has stopped hearing answers","a child with a map drawn in crayon — accurate crayon","a rival guildmaster, smiling too much","a ghost who can only appear at market noon","a dragon in human shape, doing their own errands badly"],
 objective:["escort a sealed wagon that must not be opened, weighed, or sung to","find why the river now flows uphill on holy days","recover a stolen wedding gift before the ceremony at dusk","clear a mine where the knocking answers back","deliver a ransom — and bring the hostage home instead","map a tower that appears only in fog","guard a lighthouse for one night, whatever knocks","find the singer whose song is making the town forget"],
 place:["a drowned chapel under the reservoir","the old toll bridge, now held by polite bandits","a forest where the paths rearrange at night","the salt flats and the ship wrecked impossibly inland","a festival town in the middle of its biggest week","the undercroft beneath the market square","a mountain pass closing with the first snow","an island that is on no chart but every sailor knows"],
 twist:["the patron is the one who caused the problem","the monster is protecting the town from something worse","the treasure was already spent — on the party's reward","two patrons hired two parties for the same job","the missing person does not want to be found","the curse is a contract, and someone is still paying it","the map is right; the town moved","helping openly will start the war everyone fears"],
 complication:["a storm cuts the road home","a witness will only talk to someone unarmed","the reward is real but in very old coin","a rival party is one day ahead","the locals have a festival the party must not ruin","time runs differently where you're going"],
 reward:{low:"50–150 gp, a warm welcome, and free lodging in town",mid:"500–1,500 gp, a minor magic item, and a favour owed",high:"5,000+ gp, land or title, and songs in three taverns"},
 opening:["It starts with a knock at the inn door, after midnight.","It starts at market noon, with everyone suddenly silent.","It starts with a letter delivered by a very tired bird.","It starts with the party being thanked for something they haven't done.","It starts with a map seller who refuses their coin."]
};
function genQuest(o){
  const band=o.band==="any"?pick(Object.keys(QUEST.reward)):o.band;
  const tone=o.tone||"any";
  const parts={heroic:[["The Bell","The Oath","The Banner","The Last Light","The Dawn Watch"],["That Must Ring","at Dawn","Against the Dark","Reclaimed","Held"]],
    grim:[["What the River","What the Mine","What the Fog","What the Winter"],["Keeps","Took","Buried","Will Not Return","Demands"]],
    comic:[["The Goat","The Wedding","The Mayor's Hat","The Prize Pig","The Banquet"],["Situation","Problem","Incident","Emergency","Catastrophe"]],
    mystery:[["The Ninth","The Thirteenth","The Missing","The Silent","The Borrowed"],["Door","Bell","Name","Hour","Face"]],
    any:[["The Sealed","The Sunken","The Wandering","The Hollow","The Twice-Lost"],["Wagon","Tower","Crown","Road","Key"]]};
  const tp=parts[tone]||parts.any;
  return {kind:"Quest Hook",title:`${pick(tp[0])} ${pick(tp[1])}`,
    sub:pick(QUEST.opening),
    fields:[["Patron",cap(pick(QUEST.patron))],["Objective",cap(pick(QUEST.objective))],
      ["Where",cap(pick(QUEST.place))],["The twist",cap(pick(QUEST.twist))],
      ["Complication",cap(pick(QUEST.complication))],["Reward",cap(QUEST.reward[band])]]};
}

/* ---------- Towns ---------- */
const TOWN={
 a:["Ash","Briar","Cinder","Dun","Elm","Fen","Gold","Hallow","Iron","Kestrel","Lark","Mill","North","Oak","Raven","Stone","Thorn","West","Willow","Ember","Frost","Grim","Haven","Kings","Low","Marsh","New","Old","Port","Red"],
 b:["ford","bridge","haven","wick","stead","thorpe","mouth","gate","field","brook","bury","chester","fell","gard","helm","holm","keep","marsh","moor","port","ridge","shore","ton","vale","watch","wood","cross","dale","haven","rest"],
 epithet:["where the bells ring backwards","the town that never locks its doors","last stop before the wilds","famous for soup and secrets","built on older, stranger stone","where every road is a shortcut","the market at the edge of the map","where the river pays its toll"],
 size:{hamlet:[40,300],village:[300,1500],town:[1500,8000],city:[8000,60000]},
 ruler:["a mayor elected by lottery, currently a very capable baker","a retired knight who judges disputes from a rocking chair","twin siblings who share one office and disagree in public","a council of guildmasters who meet over breakfast","an appointed reeve nobody remembers appointing","a druid circle that mostly leaves people alone"],
 industry:["river trade and rope-making","orchards, cider, and barrel staves","quarrying pale stone for distant temples","wool, dye-works, and one famous blue","fishing, smoking sheds, and salt","caravan rest-stop: stables, baths, and news","mining tin and arguing about it","paper, ink, and a surprising number of poets"],
 landmark:["a leaning bell tower with a resident owl parliament","a market cross carved with forgotten kings","a well that echoes a second too late","an ancient gate standing alone in a field","a lighthouse far from any sea","a tree older than the town, with doors in it","a statue whose sword points a new way each year"],
 custom:["first loaf of every batch goes to the river","nobody whistles after dark — nobody explains why","weddings end with a race to the bridge","the mayor must be insulted, ritually, at midsummer","lost things are left on the market cross for a year","every household keeps one chair empty for guests"],
 problem:["the mill wheel stopped and nobody knows why","wolves have learned the shepherds' schedules","a new road threatens to bypass the town entirely","the well water has started tasting of iron","two families both claim the same orchard","something is buying up houses, quietly, in cash"],
 shop:["a general store that stocks one of everything","a smith who only works at night","an apothecary with a garden of labelled poisons","a bookbinder who asks no questions","a stable with one horse nobody can buy","a bakery with a queue before dawn","a tailor who measures shadows too","a chandler selling candles that burn blue"]
};
function genTown(o){
  const size=o.size==="any"?pick(Object.keys(TOWN.size)):o.size;
  const [lo,hi]=TOWN.size[size];
  const terrain=o.terrain&&o.terrain!=="any"?o.terrain:pick(["river","coast","forest","hills","plains","mountains","marsh"]);
  return {kind:"Town",title:pick(TOWN.a)+pick(TOWN.b),
    sub:`A ${terrain} ${size} — ${pick(TOWN.epithet)}`,
    fields:[["Population",`About ${int(lo,hi).toLocaleString()} souls`],
      ["Ruled by",cap(pick(TOWN.ruler))],["Known for",cap(pick(TOWN.industry))],
      ["Landmark",cap(pick(TOWN.landmark))],["Local custom",cap(pick(TOWN.custom))],
      ["Shops to visit",sample(TOWN.shop,3).map(cap).join("; ")],
      ["Current problem",cap(pick(TOWN.problem))],
      ["Rumor",cap(pick(TAVERN.rumor))]]};
}

const GENERATORS={npc:genNPC,tavern:genTavern,loot:genLoot,quest:genQuest,town:genTown};

/* ---------- Copy / save (localStorage) ---------- */
const STORE_KEY="dndnamer.tools.saved.v1";
function loadSaved(){try{const v=JSON.parse(localStorage.getItem(STORE_KEY));return Array.isArray(v)?v:[];}catch(e){return[];}}
function storeSaved(list){try{localStorage.setItem(STORE_KEY,JSON.stringify(list));return true;}catch(e){return false;}}
function resultText(r){
  const lines=[`${r.title} — ${r.kind}`,r.sub,""];
  r.fields.forEach(([k,v])=>lines.push(`${k}: ${v}`));
  if(r.quote)lines.push("",r.quote);
  lines.push("","Generated with DnD Namer tools");
  return lines.join("\n");
}
async function copyText(text){
  if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return;}
  const ta=document.createElement("textarea");ta.value=text;ta.setAttribute("readonly","");
  ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);
  ta.select();document.execCommand("copy");ta.remove();
}

/* ---------- Page wiring ---------- */
function initTool(){
  const root=$("[data-tool]");if(!root)return;
  const tool=root.dataset.tool,gen=GENERATORS[tool];if(!gen)return;
  const out=$("#result"),status=$("#status"),savedList=$("#saved-list");
  let current=null;
  const say=m=>{status.textContent=m;};
  function options(){const o={};root.querySelectorAll("select[data-opt]").forEach(s=>{o[s.dataset.opt]=s.value;});return o;}
  function render(){
    current=gen(options());
    out.innerHTML=`<p class="kind">${esc(current.kind)}</p><h2>${esc(current.title)}</h2>`+
      `<p class="sub">${esc(current.sub)}</p><dl>`+
      current.fields.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")+
      `</dl>`+(current.quote?`<p class="quote">${esc(current.quote)}</p>`:"");
    say(`${current.kind} generated: ${current.title}`);
  }
  function renderSaved(){
    const list=loadSaved();
    if(!list.length){savedList.innerHTML=`<li class="empty">Nothing saved yet. Generate something you like and tap “Save to bank”.</li>`;return;}
    savedList.innerHTML=list.map((it,i)=>
      `<li><div class="meta">${esc(it.tool)} · ${esc(new Date(it.ts).toLocaleDateString())}</div>`+
      `<div class="title">${esc(it.title)}</div><pre>${esc(it.text)}</pre>`+
      `<div class="row"><button type="button" class="btn small" data-act="copy" data-i="${i}">Copy</button>`+
      `<button type="button" class="btn small danger" data-act="del" data-i="${i}">Delete</button></div></li>`).join("");
  }
  $("#generate").addEventListener("click",render);
  root.querySelectorAll("select[data-opt]").forEach(s=>s.addEventListener("change",render));
  $("#copy").addEventListener("click",async()=>{if(!current)return;
    try{await copyText(resultText(current));say("Copied to clipboard.");}
    catch(e){say("Copy failed — select the card text manually.");}});
  $("#save").addEventListener("click",()=>{if(!current)return;
    const list=loadSaved();
    list.unshift({tool:current.kind,title:current.title,text:resultText(current),ts:Date.now()});
    say(storeSaved(list)?`Saved “${current.title}” to your bank (this browser).`:"Save failed — browser storage is unavailable.");
    renderSaved();});
  $("#print").addEventListener("click",()=>window.print());
  savedList.addEventListener("click",async e=>{
    const btn=e.target.closest("button[data-act]");if(!btn)return;
    const list=loadSaved(),i=Number(btn.dataset.i);
    if(btn.dataset.act==="del"){list.splice(i,1);storeSaved(list);renderSaved();say("Deleted from bank.");}
    if(btn.dataset.act==="copy"&&list[i]){try{await copyText(list[i].text);say("Copied saved card.");}catch(err){say("Copy failed.");}}
  });
  const clearBtn=$("#clear-saved"),exportBtn=$("#export-saved");
  if(clearBtn)clearBtn.addEventListener("click",()=>{
    if(!loadSaved().length){say("Bank is already empty.");return;}
    if(window.confirm("Delete every saved card in this browser?")){storeSaved([]);renderSaved();say("Bank cleared.");}});
  if(exportBtn)exportBtn.addEventListener("click",()=>{
    const list=loadSaved();if(!list.length){say("Nothing to export yet.");return;}
    const blob=new Blob([list.map(it=>it.text).join("\n\n---\n\n")],{type:"text/plain"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="dndnamer-saved-cards.txt";a.click();URL.revokeObjectURL(a.href);say("Exported saved cards as a text file.");});
  render();renderSaved();
}
document.addEventListener("DOMContentLoaded",initTool);
