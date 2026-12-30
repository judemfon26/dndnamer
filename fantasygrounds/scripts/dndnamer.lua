-- DnD Namer for Fantasy Grounds Unity (CoreRPG / 5E / PF2E) — v1.0.0
-- Auto-synced from https://dndnamer.com (89 traditions: 73 cultures, 16 places)
-- MIT License — Copyright (c) 2026 Jude Akpan (https://dndnamer.com)

local RACES = {
  ["elf"]={label="Elf",onset={"Ae","Ael","Al","Ar","Cel","Ela","El","Fae","Fi","Gal","Il","Lae","Leg","Lin","Lor","Mel","Mir","Nae","Nim","Ri","Sil","Tha","Thra","Va","Ya"},mid={"la","ri","the","na","do","li","ra","ni","va","lo","me","se","ya","wen","dre","ith"},coda={"riel","wen","dir","las","ion","eth","iel","ien","aur","or","ara","ael","yn","il","ath"},syl={2,3,3,4},gendered=true,female={"riel","wen","eth","ara","iel","yn","ien"},male={"dir","las","ion","aur","or","ath","il"}},
  ["dwarf"]={label="Dwarf",onset={"Bal","Bar","Bof","Bom","Dur","Dwa","Far","Gim","Glo","Gro","Kil","Nal","Nor","Oin","Thor","Thra","Tho","Dain","Bru","Kaz","Mor","Grim"},mid={"in","ur","ar","or","um","ok","ad","un","ig","ral"},coda={"in","li","ur","ain","ki","rim","din","grim","borg","nar","dan","rok","mir"},syl={2,2,3},gendered=true,female={"a","dis","hild","ra","na","wyn"},male={"in","li","ur","ain","rim","din","nar"}},
  ["orc"]={label="Orc",onset={"Az","Bol","Dur","Gor","Gru","Gul","Kra","Lug","Mog","Naz","Ok","Rag","Sha","Thok","Ug","Ur","Var","Zag","Grish","Muz"},mid={"ga","ru","na","du","mo","ka","zu","gra","bu","tha"},coda={"nak","gash","dush","rak","muk","zog","tar","gul","hai","kar","thak","grum","luk"},syl={2,2,3},gendered=true,female={"ga","sha","na","ka","ra","zha"},male={"nak","gash","rak","zog","thak","grum","luk"}},
  ["dragonborn"]={label="Dragonborn",onset={"Arj","Bal","Bhar","Don","Ghes","Hesk","Kris","Med","Mehen","Nad","Pand","Patr","Rhog","Sham","Tor","Turn","Vash","Zek","Kepesh","Ophin"},mid={"ha","as","rin","es","ka","ash","in","ur","ath"},coda={"ar","ash","inn","kar","rash","thar","ax","ion","aan","esh","urn","oth"},syl={2,3,3},gendered=true,female={"ann","ala","ira","esh","ith","ara"},male={"ar","ash","kar","thar","ax","urn","oth"}},
  ["tiefling"]={label="Tiefling",onset={"Ak","Am","Bar","Cri","Dam","Ea","Hel","Iad","Kai","Lea","Mel","Mor","Nem","Ori","Pel","Rie","Sko","Ther","Val","Zar","Mal","Xa"},mid={"me","na","ri","tha","lo","se","va","kri","zi","mo"},coda={"nos","kos","ris","thus","zar","iel","eth","ax","or","ia","us","yn"},syl={2,3,3},gendered=true,female={"ia","eth","ris","iel","ana","yn"},male={"nos","kos","thus","zar","ax","or","us"}},
  ["halfling"]={label="Halfling",onset={"Al","Bil","Ban","Cor","Dro","Eve","Fro","Ger","Hil","Lid","Mer","Mil","Nes","Ose","Per","Pip","Rose","Sam","Ted","Wil","Bung","Fal"},mid={"do","de","li","bo","ri","ge","co","mi","fa"},coda={"ic","o","le","by","don","wise","foot","buck","tuck","ger","win","cot"},syl={2,3},gendered=true,female={"a","ie","y","lda","rose","na"},male={"o","ic","by","don","ger","win"}},
  ["human_nordic"]={label="Nordic",onset={"Ast","Bjor","Ei","Erl","Frey","Gun","Hal","Har","Ing","Jor","Kje","Leif","Mag","Ol","Rag","Sig","Skj","Sten","Thor","Ulf","Vig","Ylv"},mid={"var","dis","borg","gar","hild","mund","stein","valdr","rik"},coda={"ar","son","sen","dis","hild","borg","gard","ulf","rik","mund","stein","var","ny"},syl={2,3},gendered=true,female={"dis","hild","borg","ny","rid","veig","run"},male={"ar","son","ulf","rik","mund","stein","var"}},
  ["human_celtic"]={label="Celtic",onset={"Aed","Aoi","Bran","Bri","Cael","Cia","Con","Dei","Don","Ea","Fin","Gwe","Ir","Lio","Mae","Mor","Nia","Oi","Rho","Ron","Sea","Tea"},mid={"dh","gh","bh","nn","ll","rr","ai","ea","io"},coda={"an","in","ach","aid","aine","wen","rid","gan","ath","eth","nn","agh"},syl={2,3},gendered=true,female={"aine","wen","id","a","na","eth"},male={"an","in","ach","gan","ath","aid"}},
  ["drow"]={label="Drow",onset={"Ala","Bri","Dri","Ely","Fae","Ilv","Jhael","Mal","Nal","Phar","Qui","Ril","Sza","Tri","Vier","Xull","Yas","Zar","Vel","Nym"},mid={"za","ry","thi","na","ael","in","ra","va","ss"},coda={"ice","iss","ryn","dra","zzt","une","ael","yl","ath","kra","ynn","ara"},syl={2,3,3},gendered=true,female={"ice","iss","ynn","ara","dra","une"},male={"zzt","ryn","ael","yl","ath","kra"}},
  ["gnome"]={label="Gnome",onset={"Alv","Bim","Boddy","Ceb","Dim","Erky","Fon","Fro","Gim","Glim","Gerb","Jeb","Kel","Nam","Ori","Qua","Roon","Sep","Tor","Wren","Zook","Fizz"},mid={"ble","dle","gle","kin","nock","ple","tle","wid","zzle","bit"},coda={"nock","bles","kin","wocket","gen","dle","fizz","spark","cog","widget","bit","top"},syl={2,3,3},gendered=true,female={"a","ella","ina","ie","enn","bell"},male={"nock","kin","gen","o","us","ble"}},
  ["tabaxi"]={label="Tabaxi",onset={"Cloud","Claw","Cinder","Crest","Jade","Skit","Whis","Purr","Mist","Swift","Night","Sand","Dust","Ember","Quick","Silent","Shadow","Amber","Rust","Flick","Pounce"},mid={"on","er","ing","le","a","i","o"},coda={"paw","claw","tail","whisker","step","leap","pounce","song","dancer","chaser","stalker","prowl","purr","hunter"},syl={2},gendered=false},
  ["goblin"]={label="Goblin",onset={"Gnar","Snik","Riz","Grib","Zek","Krik","Nub","Skab","Wort","Yip","Gob","Snag","Fizz","Grit","Blik","Murk","Skig","Nix"},mid={"ik","ub","az","it","og","ug","er","ib"},coda={"nose","tooth","snik","gob","nak","zit","grub","wart","fang","rot","skab","bug","git","zap"},syl={2,2,3},gendered=true,female={"ga","iz","na","zi","ka","itch"},male={"nose","tooth","nak","grub","wart","git","zap"}},
  ["kobold"]={label="Kobold",onset={"Ark","Dek","Gar","Kip","Meep","Nal","Orn","Rask","Sniv","Tik","Vok","Yip","Zar","Grik","Skiv","Deth"},mid={"ik","ar","el","ir","ok","ur","an"},coda={"tik","nar","rik","ok","ith","az","ux","esk","ar","ip","ekk","olt"},syl={2,2,3},gendered=true,female={"ka","ni","sa","ith","la","ee"},male={"tik","nar","rik","ok","az","ux","olt"}},
  ["aasimar"]={label="Aasimar",onset={"Ara","Cael","Dawn","Eli","Gab","Hal","Isra","Lum","Mika","Nath","Ori","Rae","Sera","Thal","Uri","Zeph","Sol","Aur"},mid={"ri","tha","el","na","mi","la","se","va"},coda={"iel","ael","riel","phon","dawn","light","eth","ara","ion","us","aim","ora"},syl={2,3,3},gendered=true,female={"iel","ara","eth","ora","ael","ina"},male={"iel","ion","us","phon","aim","ael"}},
  ["firbolg"]={label="Firbolg",onset={"Bram","Caer","Cairn","Clay","Dun","Fal","Gorm","Hae","Loch","Mor","Nuall","Oak","Rowan","Tarn","Thal","Wyn","Bir","Fen"},mid={"a","o","ea","ui","ea","ar","en"},coda={"wood","moss","stone","root","glen","fell","holt","mire","bark","thorn","brook","hollow","dale"},syl={2},gendered=false},
  ["genasi"]={label="Genasi",onset={"Ash","Cin","Ember","Flint","Gale","Ig","Pyr","Quar","Sear","Tor","Zeph","Bris","Cur","Ond","Tide","Vor","Terra","Cael"},mid={"a","i","el","ar","on","ur","ia"},coda={"ara","ith","on","ax","ire","us","ana","eth","or","ya","al","ux"},syl={2,3,3},gendered=true,female={"ara","ana","ya","ith","ia","eth"},male={"on","ax","us","or","al","ux"}},
  ["goliath"]={label="Goliath",onset={"Aukan","Eglath","Gae","Ilikan","Kavaki","Keo","Lo","Manneo","Nalla","Orilo","Paavu","Tha","Uthal","Vaunea","Thotham","Kuhrin"},mid={"ki","tha","va","na","lo","ku","ra"},coda={"kan","thal","vak","nea","tham","lo","rin","ath","uma","ki","van"},syl={2},gendered=false},
  ["warforged"]={label="Warforged",onset={"Bul","Crag","Cog","Clank","Dent","Ferro","Gird","Hammer","Iron","Lock","Mend","Nail","Plate","Rivet","Sever","Tor","Vault","Wrench","Bolt","Anvil"},mid={"er","on","ic","al","um","ard"},coda={"wall","edge","hammer","bolt","gear","plate","forge","shard","spike","clamp","vice","brand","strike"},syl={2},gendered=false},
  ["yuan-ti"]={label="Yuan-ti",onset={"Ss","Sith","Zass","Ssa","Hiss","Ophi","Ssur","Vess","Zeh","Ssla","Nax","Sesh","Ssz","Vipe","Zar"},mid={"ss","zi","tha","ss","ar","eh","is"},coda={"issk","assh","ath","sik","eth","ora","uss","iss","akk","zeh","ith"},syl={2,3,3},gendered=true,female={"issa","ora","eth","ith","assa"},male={"issk","assh","ath","uss","akk"}},
  ["vampire"]={label="Vampire",onset={"Vlad","Lucre","Dra","Mor","Cas","Vesp","Noct","Sang","Lil","Ras","Or","Bel","Stri","Vel","Alu","Carm"},mid={"is","ti","es","or","an","el","ia"},coda={"cula","ith","essa","ard","aine","ius","ora","vane","mir","ella","oth","asz"},syl={3,3,4},gendered=true,female={"essa","ora","ella","aine","ith","ia"},male={"ard","ius","mir","oth","asz","van"}},
  ["fairy"]={label="Fairy",onset={"Pip","Thistle","Dew","Blos","Peri","Twin","Glim","Mote","Nix","Fern","Wren","Cob","Mab","Puck","Til","Bram","Lark","Sil"},mid={"le","er","a","i","en","ow"},coda={"wing","dew","blossom","thistle","spark","wisp","down","fern","bell","glow","frost","petal","song"},syl={2},gendered=false},
  ["pirate"]={label="Pirate",onset={"Black","Red","One","Bloody","Salt","Iron","Mad","Dead","Bones","Grim","Storm","Cut","Crow","Cannon","Bar","Rack","Scur","Hook"},mid={"y","ie","er","a","o"},coda={"beard","eye","hand","jack","tooth","bones","hook","sail","anne","morgan","rackham","flint","teach"},syl={2},gendered=true,female={"anne","mary","bonny","read","jenny","kate"},male={"beard","eye","hand","jack","bones","hook","flint"}},
  ["lizardfolk"]={label="Lizardfolk",onset={"Ach","Aryte","Bael","Dret","Gart","Hiss","Kass","Kecht","Lith","Mez","Ossk","Rasp","Sauriv","Ssin","Thess","Vex","Xath","Zesk"},mid={"uk","ath","ess","ir","osk","ut","ash"},coda={"uk","yss","ith","osk","ex","ash","ket","iss","ux","eth","ak"},syl={2,2,3},gendered=false},
  ["kenku"]={label="Kenku",onset={"Clatter","Creak","Whistle","Rattle","Chime","Click","Snap","Echo","Rasp","Hush","Patter","Ding","Crackle","Murmur","Squeak","Thud"},mid={"ing","er","le"},coda={"wing","beak","claw","feather","call","song","cry","step","shadow","glide","hop","eye"},syl={2},gendered=false},
  ["tortle"]={label="Tortle",onset={"Bao","Dam","Gar","Kel","Krull","Lum","Nort","Ol","Ploq","Quee","Sun","Tib","Ulp","Wab","Xel","Yog"},mid={"a","o","u","ee","ah"},coda={"mo","ku","pa","to","sha","ba","lo","qua","wu","ni","ga"},syl={2,2,3},gendered=false},
  ["aarakocra"]={label="Aarakocra",onset={"Aera","Aial","Aur","Deka","Err","Heeo","Ikki","Kleeck","Oorr","Ouss","Quaf","Quierk","Salee","Urree","Zeed","Kree"},mid={"ee","aa","ii","rr","kk"},coda={"a","ee","ik","ra","li","rri","ss","ka","o"},syl={2,3,3},gendered=false},
  ["minotaur"]={label="Minotaur",onset={"Aster","Bront","Dael","Ghor","Kalk","Mavr","Rovag","Sten","Taur","Ther","Vrak","Zurr","Gor","Makh","Bhal","Dror"},mid={"an","ok","ar","ion","es","ur"},coda={"ios","on","os","ax","yr","es","ion","us","ar","or"},syl={2,3,3},gendered=true,female={"a","ia","essa","yra","ione"},male={"ios","on","os","ax","us","or"}},
  ["centaur"]={label="Centaur",onset={"Chir","Phol","Ness","Eury","Hyl","Kryt","Lonn","Melan","Ocyr","Pher","Rhoe","Thess","Xanth","Bianor","Ael","Doral"},mid={"o","e","ia","yt","an"},coda={"on","us","os","ippe","ia","ios","eus","oe","ion","es"},syl={2,3,3},gendered=true,female={"ippe","ia","oe","eia","essa"},male={"on","us","os","ios","eus","ion"}},
  ["changeling"]={label="Changeling",onset={"Ash","Bin","Cas","Dor","Fei","Gray","Hazel","Jin","Lark","Mist","Nell","Pale","Quill","Rue","Sable","Vey","Wisp","Sel"},mid={"a","e","i","o"},coda={"en","a","ien","iel","wyn","ey","o","ette","yn","ara"},syl={2},gendered=false},
  ["triton"]={label="Triton",onset={"Coral","Delph","Aqua","Mar","Nerei","Ond","Pelag","Thal","Tris","Vell","Zar","Cor","Nautil","Sirr","Okean","Tyde"},mid={"a","ei","io","al","en"},coda={"on","us","ia","yn","eus","is","ea","or","ios","ene"},syl={2,3,3},gendered=true,female={"ia","ea","ene","yn","is"},male={"on","us","eus","or","ios"}},
  ["githyanki"]={label="Githyanki",onset={"B'rak","Duurth","Gith","Kar'i","Quith","Rak","Sith","Vlaak","Xam","Yrlakka","Zar","Kessh","Tropos","Nakvi","Dak"},mid={"'a","ith","ak","ur","esh"},coda={"ath","esh","ik","ur","aak","ith","ss","ka","ek"},syl={2,2,3},gendered=false},
  ["bugbear"]={label="Bugbear",onset={"Brug","Dhurg","Gnash","Grol","Hark","Klarg","Morg","Rukh","Skarr","Thokk","Urgh","Vrash","Yeek","Zogg","Drenz","Mosk"},mid={"ug","ar","ok","ur"},coda={"mash","gor","tusk","nak","rot","bash","guz","ruk","fang","gob","dur"},syl={2,2},gendered=false},
  ["hobgoblin"]={label="Hobgoblin",onset={"Azrok","Drak","Ghor","Julk","Kavv","Margr","Norr","Ozzok","Rhukar","Skorv","Tharn","Vorr","Zanth","Krev","Durn","Molgr"},mid={"ar","ok","ur","an","ez"},coda={"ash","gar","ek","orn","uz","ath","ir","ok","an","ust"},syl={2,2,3},gendered=false},
  ["half_orc"]={label="Half-Orc",onset={"Brug","Dench","Feng","Gell","Henk","Holg","Imsh","Keth","Krusk","Mhurren","Ront","Shump","Thokk","Ovak","Grash","Varg"},mid={"a","e","u","ar"},coda={"","a","en","uk","ar","esh","o","ash","ek"},syl={2,2},gendered=true,female={"a","en","esh","ovak","anna"},male={"","uk","ar","o","ek","ash"}},
  ["half_elf"]={label="Half-Elf",onset={"Aer","Bre","Cor","Dae","Elu","Fen","Gal","Ilm","Jor","Kae","Lia","Mel","Ner","Riel","Sar","Thal","Vae","Wyn"},mid={"a","e","ri","la","the","ma"},coda={"iel","an","wen","ar","is","ora","yn","dris"},syl={2,2,3},gendered=true,female={"a","ia","wen","riel","ine","lyn","ara","eth"},male={"an","ion","dor","ric","us","iel","ard","en"}},
  ["duergar"]={label="Duergar",onset={"Bru","Dorn","Grum","Hrag","Khaz","Mor","Nul","Skor","Thur","Ulg","Vorn","Zar","Drak","Grim","Muz","Harn"},mid={"un","ar","or","az","ul"},coda={"dar","grim","nak","thak","dun","mor","zur","gral","bek","rund","kar"},syl={2,2,3},gendered=false},
  ["dragon"]={label="Dragon",onset={"Aur","Bala","Cala","Dree","Emb","Faer","Ghaz","Igni","Kal","Mal","Nyx","Oro","Pyr","Ryth","Sar","Tia","Vor","Zar"},mid={"a","o","az","ir","ath","en"},coda={"rax","gos","thyx","ion","mir","xis","goth","zar","drex","yss","thra"},syl={2,2,3},gendered=false},
  ["demon"]={label="Demon",onset={"Az","Bel","Cruo","Dag","Gor","Hazz","Kal","Mal","Nekh","Orn","Paz","Rham","Sam","Tha","Ulz","Vex","Xaph","Zeph"},mid={"a","o","az","el","ur","ith"},coda={"goth","zul","rax","phel","moth","kar","rion","thul","zeb","nak"},syl={2,2,3},gendered=false},
  ["angel"]={label="Angel",onset={"Ari","Cam","Dum","Gab","Han","Ioph","Jeh","Kush","Mik","Nath","Orph","Raph","Sar","Uri","Zad","Ser","Ith","Veh"},mid={"a","e","i","ha","ri"},coda={"el","iel","ael","phon","oth","im","niel","riel"},syl={2,2,3},gendered=false},
  ["samurai"]={label="Samurai",onset={"Aka","Hara","Ishi","Kane","Kuro","Mina","Naga","Oda","Saka","Take","Toku","Ume","Yama","Yoshi","Shira","Hoso"},mid={"no","da","mo","ka","ri"},coda={"moto","shige","hiro","kado","zaki","mura","tada","nari","yuki","masa"},syl={2,2,3},gendered=false},
  ["wizard"]={label="Wizard",onset={"Al","Ar","Bel","Cas","Dra","El","Elm","Gan","Kel","Mal","Mer","Mor","Nyd","Or","Pel","Rai","Sar","Tas","Ul","Vel","Xan","Zal","Ig","Oth","Rin"},mid={"da","mi","ra","en","li","so","tha","vo","ke","ur","is"},coda={"dalf","lin","ster","kainen","mund","thar","gast","wynd","dor","eus","ion","orn","ath","ius"},syl={2,3,3},gendered=true,female={"a","ra","wyn","ia","is","ella"},male={"dalf","lin","ster","gast","dor","ius","ath"}},
  ["roman"]={label="Roman",onset={"Jul","Luc","Marc","Corn","Oct","Publ","Quint","Sept","Serv","Tib","Val","Vib","Ael","Ant","Hor","Liv","Dom","Cass","Dec","Flav","Max","Aur","Claud","Tull","Fab","Sext"},mid={"i","e","eli","eri","av","ent","on","il","ul","emi"},coda={"us","ius","ianus","inus","a","ia","illa","ina","o","ix","ax","ilius","imus","ella"},syl={2,2,3,3},gendered=true,female={"a","ia","illa","ina","ella","itia"},male={"us","ius","ianus","inus","ix","imus"}},
  ["egyptian"]={label="Egyptian",onset={"Ah","Amen","Ankh","Hat","Hor","Kha","Meri","Neb","Nefer","Pta","Ra","Sen","Set","Tut","Ahm","Kam","Men","Nakht","Sob","Ti","Us","Ini","Bak"},mid={"em","ho","nef","ka","ra","tep","mo","se","en","ipt"},coda={"hotep","mose","ankh","tari","ret","emhat","ese","kare","ti","nefer","khet","amun","hor","mut"},syl={2,3,3},gendered=true,female={"tari","ese","et","ti","nefru","iti"},male={"hotep","mose","ankh","kare","amun","khet","hor"}},
  ["japanese"]={label="Japanese",onset={"A","Ha","Hi","Ka","Ke","Ki","Ma","Mi","Na","No","Ri","Sa","Ta","To","Yo","Yu","Re","Ko","Ku","Sho","Chi","Tsu","Ge","Ra","I","O","Su","Fu"},mid={"ka","ki","ko","ma","mi","na","no","ru","sa","shi","ta","to","ra","ri","ge","zu","ne","tsu","chi"},coda={"ko","mi","ka","ro","shi","to","ki","na","ru","e","o","hiko","hime","maru","suke","tsu"},syl={2,3,3,4},gendered=true,female={"ko","mi","ka","na","e","hime","ne"},male={"ro","shi","to","ki","maru","hiko","suke"}},
  ["genie"]={label="Genie",onset={"Ab","Al","Ash","Az","Da","Fa","Ha","Ib","Ja","Kha","Ma","Na","Qa","Ra","Sa","Sha","Su","Ta","Za","Zu","Om","Ya","Fir","Mar"},mid={"li","ri","ma","di","sa","hi","ra","mi","la","ka"},coda={"rah","mir","fir","lim","dir","zad","hab","sim","sul","dun","kar","rim","im","ir","id"},syl={2,3,3},gendered=true,female={"rah","ra","ima","ida","ina","iya","la"},male={"mir","fir","lim","dir","zad","sim","im"}},
  ["svirfneblin"]={label="Svirfneblin",onset={"Bel","Bur","Diss","Fir","Glim","Kri","Nib","Pel","Snik","Trun","Ulm","Wurm","Zig","Krum","Bril","Grod","Nyx","Ort","Pim","Dun"},mid={"war","en","ick","ul","ra","ob","ik","el","ur"},coda={"war","ble","tick","ger","gulp","bry","mra","nik","dle","dorn","rick","stock","ip","bur"},syl={2,2,3},gendered=true,female={"bry","mra","la","ik","ra","elle"},male={"war","tick","ger","gulp","nik","dorn","rick"}},
  ["monk"]={label="Monk",onset={"A","Ana","Bha","Bo","Dha","Ka","Khe","Ma","Me","Na","Pu","Ra","Sa","Si","Su","Ti","Upa","Vi","Ja","Go","Ni","Ya"},mid={"nan","mi","ri","da","ka","pa","la","va","su","ti"},coda={"nanda","mitta","pala","sena","deva","vira","rata","ka","ma","la","ika","vati","ani","ra","dhi","ita"},syl={2,3,3},gendered=true,female={"ma","la","ika","vati","ani","ra","nanda"},male={"nanda","mitta","pala","sena","deva","vira","ita"}},
  ["barbarian"]={label="Barbarian",onset={"Al","Ar","Bor","Brun","Dag","Gar","Grim","Hal","Kor","Rag","Theud","Gais","Od","Herm","Arn","Brand","Gund","Sig","Rad","Ulf","Kon","Thor","Wal","Ead","Hild","Gud","Rot"},mid={"a","o","e","i"},coda={"ric","mund","wulf","bald","hard","gar","ulf","ald","rak","gund","ar","an","hild","run","gard","wyn","a","da","ith"},syl={2,2,3},gendered=true,female={"hild","run","gard","wyn","a","da","ith"},male={"ric","mund","wulf","bald","hard","gar","ulf","ald","rak","gund","ar","an"}},
  ["warlock"]={label="Warlock",onset={"Hex","Mor","Vex","Sab","Nyx","Cor","Ash","Bel","Dre","Ez","Gri","Ith","Lil","Mal","Nev","Ori","Rav","Sil","Tem","Ul","Vor","Zeph","Ka"},mid={"a","e","i","o","ra","le"},coda={"rel","wyn","eth","ane","os","ix","ia","iss","ora","rath","eus","ine","ael","oth","ys"},syl={2,2,3},gendered=true,female={"wyn","ane","ia","iss","ora","ine","ys"},male={"rel","eth","os","ix","rath","eus","oth"}},
  ["greek"]={label="Greek",onset={"Alex","Ari","Demetr","Kall","Theo","Nik","Phil","Lys","Kle","Her","Eu","Peri","Xenoph","Them","Dio","Hyp","Penel","Iph","Kas","Menel","Sop","Agl","Andr","Tim"},mid={"o","e","i","a","ist","on"},coda={"andros","okles","ippos","on","ias","eus","as","ion","ides","a","ia","ope","ine","ike","is","ora"},syl={2,2,3},gendered=true,female={"a","ia","ope","ine","ike","is","ora"},male={"andros","okles","ippos","on","ias","eus","as","ion","ides"}},
  ["slavic"]={label="Slavic",onset={"Vlad","Bog","Mir","Rad","Dob","Svet","Yaro","Bor","Lyud","Stan","Zla","Mil","Bole","Dra","Ka","Vse","Ole","Zor","Tvert","Liu","Ves","Gor"},mid={"o","e","i"},coda={"slav","mir","dan","gost","bor","mil","vit","rad","slava","mira","mila","dana","na","ka","ta"},syl={2,2,3},gendered=true,female={"slava","mira","mila","dana","na","ka","ta"},male={"slav","mir","dan","gost","bor","mil","vit","rad"}},
  ["aztec"]={label="Aztec",onset={"Itz","Xoch","Cit","Ix","Tez","Tla","Ilhu","Mix","Ne","Teo","Cha","Ma","Yao","Ehe","Tona","Oce","Aca","Cue","Zol","Hue","Pil"},mid={"ca","za","to","li","pa","qui"},coda={"coatl","tzin","itl","alli","oc","catl","tli","pilli","lin","ehua","mani","tal","zin","mitl"},syl={2,3,3},gendered=false},
  ["persian"]={label="Persian",onset={"Ard","Dar","Kho","Shah","Rox","Far","Bah","Es","Jam","Kav","Mith","Nar","Pari","Ros","Sor","Tah","Vish","Xer","Yaz","Zar","Bar","Mehr","Ar","Fir","Gol","Hor","Kam","Lal","Nus","Pur"},mid={"a","i","e","u","ya","da","van"},coda={"shid","ram","yar","van","dad","zad","oush","mehr","an","ana","ine","naz","bano","dokht","rez","ush"},syl={2,2,3},gendered=true,female={"ana","ine","naz","bano","dokht","gol","ara"},male={"shid","ram","yar","van","dad","zad","oush","mehr","rez"}},
  ["mongol"]={label="Mongol",onset={"Tem","Bor","Sub","Jo","Og","Tol","Bat","Chag","Hul","Kub","Mon","Ar","Yes","Oyu","Tum","Khas","Nar","Sar","Alt","Bay","Dor","Erd","Gan","Mun","Zol","Och","Bul","Ser"},mid={"u","a","e","o","ge","ba","chi","da"},coda={"ujin","te","tai","chi","dei","gei","ghai","khan","bek","tar","un","gan","ulan","gerel","bold","bat","jargal","tuya","naran"},syl={2,3,3},gendered=true,female={"te","ujin","gerel","ulan","tuya","naran","maa","jin"},male={"tai","chi","dei","gei","khan","bek","bold","bat","gan","jargal"}},
  ["knight"]={label="Knight",onset={"Gal","Lan","Per","Gaw","Bed","Tris","Lio","Bor","Kay","Ag","Dag","Pel","Uri","Ec","Lam","Sag","Bal","Gar","Ger","Flor","Mel","Ros","Isol","Eni","Guin","Lyn","Mor","Cal","Bran","Yv"},mid={"a","e","i","o","ha","ra","li"},coda={"ahad","celot","ival","ain","ivere","tan","eth","hault","ion","ard","amor","ivale","ien","ant","ette","elle","evere","ia","iene","ide"},syl={2,2,3},gendered=true,female={"ette","elle","evere","ia","iene","ide","isse","ane"},male={"ahad","celot","ival","ain","ivere","tan","eth","hault","ion","ard","amor","ant"}},
  ["giant"]={label="Giant",onset={"Ym","Thry","Sur","Ska","Hrung","Thja","Gerd","Aeg","Bergel","Hym","Geir","Ang","Far","Gym","Hrym","Jarn","Mok","Bel","Sut","Thok","Vaf","Bol","Fenj","Ut","Lok","Hrod","Grid","Rind","Olv"},mid={"a","i","u","ur","ga","el"},coda={"mir","nir","gard","ur","rokk","nar","mod","gelmir","thrym","dis","laug","hild","kel","grim","i","a","un","ja"},syl={2,2,3},gendered=true,female={"a","dis","laug","hild","un","ja","i"},male={"mir","nir","ur","rokk","mod","grim","kel","thrym","nar"}},
  ["necromancer"]={label="Necromancer",onset={"Vec","Mor","Kel","Thuz","Nek","Az","Xan","Vor","Mal","Zar","Dra","Sza","Kha","Ner","Oth","Gul","Rha","Sor","Thal","Ver","Noc","Ebon","Ign","Bal","Lar","Nag","Acer","Zol","Ulr"},mid={"a","e","o","i","ra","ze","ka","lo"},coda={"ath","mor","gul","thas","zuul","ius","oth","ael","ith","ra","ax","mir","rath","is","ek","ora","ia","loch","na"},syl={2,2,3},gendered=true,female={"ra","ora","ia","ith","is","ael","na"},male={"ath","mor","gul","thas","ius","oth","ek","rath","mir","loch"}},
  ["bard"]={label="Bard",onset={"Tal","An","Myr","Am","Os","Cer","Gwyd","Rhi","Bran","Cath","Fin","Lleu","Ael","Daf","Ior","Eir","Mab","Nia","Sef","Car","Gwen","Hew","Idr","Oll","Teg","Ur","Wyn","Mer","Ang","Dyl"},mid={"i","a","e","wy","ei","y","an"},coda={"iesin","eirin","ddin","wen","ion","an","ydd","gan","wyn","eth","ith","ys","ai","adoc","wenna","ella","enwy","ona"},syl={2,2,3},gendered=true,female={"wen","wenna","ella","enwy","ith","ys","ona","a"},male={"iesin","eirin","ddin","ion","an","ydd","gan","wyn","adoc","eth"}},
  ["paladin"]={label="Paladin",onset={"Hrod","Ragin","Adal","Bern","Gisel","Ermen","Wil","Ger","Lud","Theod","Od","Rich","Hug","Amal","Bald","Ead","Folc","Gund","Hild","Ing","Lamb","Mein","Sieg","Wal","Ber","Rot","Ans","Frid"},mid={"e","o","i","a"},coda={"bert","ric","wald","hard","mund","land","win","olf","ier","ald","fried","garde","hild","trude","burga","gund","linde","swinth"},syl={2,2,3},gendered=true,female={"garde","hild","trude","burga","gund","linde","swinth","ard","ais"},male={"bert","ric","wald","hard","mund","land","win","olf","ier","ald","fried"}},
  ["ranger"]={label="Ranger",onset={"Ar","Ara","Hal","Bar","Dir","Mal","Cal","Gil","Tar","Bel","Dag","Eld","Fal","Hir","Ior","Mor","Or","Val","Cir","Thal","Nar","Ost","Ber","Dae","Lin","Mir"},mid={"a","e","o","go","ha","da","va"},coda={"gorn","thorn","dor","bad","nui","vegil","ador","ion","ast","hir","ond","dir","wen","iel","eth","ril","wyn","ien","ael"},syl={2,2,3},gendered=true,female={"wen","iel","eth","ril","wyn","ien","ael"},male={"gorn","thorn","dor","bad","nui","vegil","ador","ion","ast","hir","ond","dir"}},
  ["witch"]={label="Witch",onset={"Morg","Grim","Hec","Circ","Med","Bab","Agn","Bel","Cor","Ezr","Gael","Hag","Isk","Lil","Mab","Nyx","Ors","Rav","Sab","Tam","Ulr","Vesp","Wyl","Yag","Zel","Ebb","Mald","Sorc"},mid={"a","e","i","o","ra","na","da"},coda={"ga","ith","wyn","antha","elda","rune","ate","ea","ira","oth","isse","mire","ella","ix","ara","ess","anne","ova","andra","elle"},syl={2,2,3},gendered=false},
  ["chinese"]={label="Chinese",onset={"Zhi","Xiao","Jia","Hong","Yu","Wen","Chen","Shu","Zi","Hai","Tian","Guo","Qing","Ming","Jun","An","Bao","De","Rui","Yong","Zhen","Hui","Kai","Le","Si","Xin","Ya","Shan","Lian","Feng"},mid={""},coda={"wei","jun","hao","ming","qiang","jian","long","tao","feng","gang","bo","kang","mei","ling","xiu","hua","lan","jing","fang","xia","ting","na","xue","qin"},syl={2},gendered=true,female={"mei","ling","xiu","ying","hua","lan","jing","fang","xia","ting","na","xue","qin","rong"},male={"wei","jun","hao","ming","qiang","jian","long","tao","feng","gang","bo","cheng","kang","peng"}},
  ["indian"]={label="Indian",onset={"Raj","Dev","Rav","Vik","Arj","Ad","Sur","Har","Nar","Mah","Prem","San","Kav","Anj","Lak","Priy","Ash","Am","Ish","Mad","Kir","Shan","Vas","Jag","Gan","Nik","Ved","Ush"},mid={"a","i","u","ra","ma","na"},coda={"endra","esh","ish","am","an","ant","ik","nath","deep","veer","un","a","ika","ita","ini","ani","ya","shri","mala","lata","vati"},syl={2,2,3},gendered=true,female={"a","ika","ita","ini","ani","ya","shri","mala","lata","vati"},male={"endra","esh","ish","am","an","ant","ik","nath","deep","veer","un"}},
  ["satyr"]={label="Satyr",onset={"Mar","Sil","Kro","Amp","Lyk","Dap","Thy","Pho","Kom","Bak","Oin","Myr","Pan","Fau","Sky","Kal","Nom","Ter","Ast","Hyl","Pet","Ech","Mel","Tel","Gel","Dor"},mid={"o","e","a","i","y"},coda={"syas","enus","otos","elos","ax","on","is","yx","eus","os","ias","ion","ope","ia","ale","ys","ippe"},syl={2,2,3},gendered=false},
  ["astral_elf"]={label="Astral Elf",onset={"Ael","Cael","El","Gal","Ith","Lael","Mir","Nael","Ori","Sael","Thal","Vael","Astra","Cel","Lum","Stel"},mid={"a","ae","ia","il","or","en","al"},coda={"ndor","riel","thil","mir","las","ion","ara","eth","une","oril"},syl={2,3,3},gendered=true,female={"a","ia","elle","ara"},male={"ion","or","eth","il"}},
  ["harengon"]={label="Harengon",onset={"Bri","Clo","Fen","Haz","Jun","Lap","Mar","Pop","Ros","Sor","Tim","Wil","Bram","Cott","Fern","Holl"},mid={"a","e","i","o","er","en"},coda={"ble","wick","foot","hop","tail","burrow","meadow","thistle","clover","warren"},syl={2,2,3},gendered=false},
  ["human"]={label="Human",onset={"Ald","Al","Ben","Bran","Cal","Ced","Cor","Dan","Ed","El","Gar","Gav","Hal","Hen","Jon","Jul","Kev","Leo","Luc","Mar","Mat","Nat","Oliv","Row","Sam","Seb","Thor","Val","Wil","Wyl"},mid={"a","e","i","o","en","ar","el","or","an","in"},coda={"en","an","ic","on","er","in","us","a","ia","ina","eth","yn","ara","ora","elle","ard","or","ed","en","al"},syl={2,2,3},gendered=true,female={"a","ia","ina","eth","yn","ara","ora","elle","ine","al"},male={"en","an","ic","on","er","in","ard","or","ed","us"}},
  ["high_elf"]={label="High Elf",onset={"Ael","Al","An","Ar","Cael","Cal","Cel","Eil","El","Fael","Gal","Il","Ith","Lael","Lir","Lor","Mir","Nael","Sael","Ser","Syl","Thal","Vael","Val"},mid={"a","ae","e","i","ia","il","or","an","en","al"},coda={"dor","ion","is","las","mir","nor","or","riel","thil","ven","ara","eth","iel","ina","lyn","ora","une","wen"},syl={2,3,3},gendered=true,female={"ara","eth","iel","ina","lyn","ora","riel","une","wen","ia"},male={"dor","ion","is","las","mir","nor","or","thil","ven","anor"}},
  ["wood_elf"]={label="Wood Elf",onset={"Aer","Al","Ar","Bel","Bri","Cae","Eir","El","Fae","Fen","Gal","Hal","Lir","Lor","Mael","Nae","Oir","Ril","Sae","Syl","Tae","Thal","Val","Wyn"},mid={"a","e","i","o","an","el","en","il","ir","or"},coda={"an","el","en","il","in","ir","is","on","or","yn","a","ia","iel","is","la","lyn","ra","wen"},syl={2,2,3},gendered=true,female={"a","ia","iel","la","lyn","ra","wen","eth","is","yn"},male={"an","el","en","il","in","ir","on","or","ar","as"}},
  ["rogue"]={label="Rogue",onset={"Ash","Bram","Cas","Cor","Dax","Dex","Fen","Fin","Gav","Jex","Jor","Kaz","Kel","Kip","Lock","Mal","Nyx","Pip","Ren","Rix","Sab","Sly","Tam","Tav","Vex","Vyn","Wren","Zan"},mid={"a","e","i","o","ar","en","er","in","or"},coda={"an","en","er","ic","ik","in","is","ix","on","or","a","ia","in","is","ra","sa","ta","yn"},syl={1,2,2},gendered=true,female={"a","ia","in","is","ra","sa","ta","yn","eth","ix"},male={"an","en","er","ic","ik","in","ix","on","or","ek"}},
  ["cleric"]={label="Cleric",onset={"Ab","Al","Am","Au","Ben","Cas","Cel","Cor","Dam","El","Eud","Gab","Ign","Jo","Jul","Luc","Mal","Mar","Mat","Mir","Nic","Or","Raph","Sam","Seb","Ser","Sim","Theo","Val","Zach"},mid={"a","e","i","o","an","el","en","er","in","or"},coda={"an","el","en","er","ian","ic","iel","in","is","on","us","a","ia","iel","ina","ora","eth","elle"},syl={2,3,3},gendered=true,female={"a","ia","ina","ora","eth","elle","iel","is","ene","ara"},male={"an","el","ian","ic","iel","in","on","us","er","or"}},
  ["druid"]={label="Druid",onset={"Ail","Al","Bram","Bran","Bren","Cael","Cer","Cor","Daire","Eir","El","Elow","Fael","Fen","Fin","Gwen","Lir","Mael","Mor","Niam","Or","Rhian","Row","Syl","Tal","Tor","Wyn"},mid={"a","e","i","o","an","el","en","er","in","or"},coda={"an","en","er","in","ir","on","or","un","yn","a","ia","en","eth","is","na","ra","wen"},syl={2,2,3},gendered=true,female={"a","ia","en","eth","is","na","ra","wen","yn","ora"},male={"an","en","er","in","ir","on","or","un","yn","ar"}},
  ["deity"]={label="Deity",onset={"Ael","Aet","Al","An","Ar","Ast","Aur","Az","Bal","Cael","Cer","Cor","Cy","Drak","El","Er","Hel","Hyper","Il","Is","Kal","Kor","Lum","Mal","Mor","Nyx","Or","Oth","Pel","Sel","Sol","Syl","Thal","Tyr","Ul","Vael","Val","Vor","Xan","Zar"},mid={"a","ae","e","i","o","u","an","ar","el","en","er","il","or","ur"},coda={"ael","an","ar","ath","eon","eus","ion","is","on","or","os","oth","us","a","ae","ara","ea","ia","iel","ira","is","ora","ys"},syl={2,3,3},gendered=true,female={"a","ae","ara","ea","ia","iel","ira","is","ora","ys"},male={"ael","an","ar","ath","eon","eus","ion","on","or","os","oth","us"}},
  ["tavern"]={label="Tavern",onset={"Golden","Prancing","Drunken","Rusty","Laughing","Silver","Crooked","Wandering","Sleeping","Broken","Salty","Merry","Weary","Dancing","Howling","Gilded","Leaky","Jolly","Roaring","Hidden","Crimson","Copper","Iron","Grinning","Lucky","Hungry","Thirsty","Blind","Crowned","Bearded","Tipsy","Whistling","Old","Black","Red","Green","White","Velvet","Emerald","Amber","Oaken","Winking","Frosted","Hollow","Yawning","Quiet","Noble","Purple","Painted","Lonely","Lazy","Mossy","Toothless","Gentle","Wicked","Burning","Smiling","Weeping","Restless","Twisted","Dusty","Moonlit","Sunken","Wayward","Vagabond","Stumbling","Kindly","Bawdy","Battered","Uneven","Faithful","Nodding","Eager","Ancient","Idle","Jaded","Knotted","Jeweled","Zealous","Quarrelsome"},mid={"and"},coda={"Pony","Dragon","Stag","Boar","Griffin","Anchor","Tankard","Cauldron","Lantern","Flagon","Goblet","Oak","Raven","Kraken","Unicorn","Minstrel","Goblin","Knight","Rooster","Fox","Wyvern","Barrel","Hound","Lion","Mermaid","Ogre","Owl","Serpent","Wolf","Hart","Falcon","Badger","Bard","Pilgrim","Troll","Wizard","Sailor","Piper","Fiddler","Dwarf","Harpy","Gargoyle","Hedgehog","Toad","Basilisk","Phoenix","Bell","Keg","Kettle","Hearth","Candle","Boot","Crown","Sword","Shield","Helm","Coin","Compass","Wheel","Wagon","Mule","Goose","Swan","Crow","Bear","Otter","Cat","Ferret","Pelican","Sparrow"},syl={2},gendered=false,sep=" "},
  ["guild"]={label="Guild",onset={"Amber","Ashen","Argent","Azure","Brazen","Bronze","Burnished","Bitter","Crimson","Cobalt","Copper","Crooked","Dusty","Darkened","Diligent","Ember","Emerald","Eastern","Exalted","Fallow","Faithful","Forged","Gilded","Golden","Granite","Hollow","Hidden","Honest","Hammered","Iron","Ivory","Indigo","Jade","Jeweled","Jasper","Keen","Kindled","Knotted","Leaden","Lowland","Loyal","Marble","Mended","Midnight","Moonlit","Nameless","Northern","Nimble","Noble","Oaken","Obsidian","Onyx","Patient","Pewter","Prudent","Quiet","Quickened","Quartered","Ribboned","Russet","Ruthless","Silent","Silver","Slate","Steadfast","Tempered","Threadbare","Tallow","Umber","Unbroken","Upright","Unseen","Velvet","Verdant","Vigilant","Violet","Weathered","Whetted","Winding","Yellow","Yielding","Zealous"},mid={"Quill","Hammer","Anvil","Compass","Key","Flame","Coin","Rose","Owl","Thorn","Blade","Chain","Crown","Fang","Harp","Lamp","Loom","Mask","Oath","Rune","Sail","Scale","Torch","Vine","Ward","Star","Moth","Gate","Bell","Bone","Dagger","Feather","Ladder","Needle","Ring","Shield","Sickle","Spindle","Tome","Wheel","Wing","Cog","Kiln","Oar","Pike","Rope","Shears","Sigil","Tongs","Vial","Yoke","Arrow","Basin","Candle","Dice","Ledger","Cipher","Mortar","Sable","Ingot"},coda={"Order","Lodge","Guild","Circle","League","Company","Conclave","Covenant","Chapter","College","Union","Fellowship","Syndicate","Compact","Assembly","Cabal","Charter","Collective","Society","Brotherhood","Sisterhood","Council","Court","Consortium","Coterie","Concord","Accord","Bureau","Trust","House","Hall","Alliance","Chamber","Bench","Corps","Fraternity","Legion","Mission","Retinue","School","Sodality","Troupe","Wardens","Workshop","Academy","Brigade","Coalition","Commune","Congress","Enclave","Faction","Federation","Forum","Guildhall","Hanse","Institute","Lyceum","Militia","Movement","Network","Quorum","Regiment","Seminary","Senate","Service","Stewards","Synod","Tribunal","Vanguard","Watch"},syl={2,2,3},gendered=false,sep=" "},
  ["city"]={label="City",onset={"Amber","Ash","Alder","Black","Bright","Bramble","Cold","Crow","Copper","Cinder","Dark","Deep","Dun","Dragon","Elder","Elm","East","Ever","Fair","Fern","Frost","Gold","Grey","Glen","Green","High","Hazel","Holly","Iron","Ivy","Isen","Juniper","King","Kestrel","Long","Lark","Low","Mist","Moon","Mill","North","Never","Night","Oak","Old","Otter","Pine","Pike","Queen","Quarry","Raven","Red","River","Rook","Salt","Silver","Stone","Storm","Sun","Swan","Thorn","Tin","Umber","Under","Vale","Water","West","White","Winter","Wolf","Yew","Yarrow","Wild","Ember","Hart"},mid={"and"},coda={"ford","bury","ton","ham","wick","holm","mouth","minster","chester","caster","dale","mere","haven","gate","hold","deep","fell","forge","wind","run","garden","bridge","port","watch","keep","march","moor","stead","thorpe","field","brook","cliff","combe","crest","crag","cross","fall","fen","firth","grove","hall","hearth","heath","helm","hill","hithe","hurst","kirk","landing","lea","ley","mark","ness","reach","rest","ridge","rock","shaw","spire","stow","strand","tor","tower","wall","well","wood","worth","wold","barrow","borough","burgh","cairn","mead","pool","spring"},syl={2},gendered=false,sep=" ",fuse=true},
  ["ship"]={label="Ship",onset={"Amber","Ashen","Azure","Black","Bold","Brave","Bright","Crimson","Cobalt","Copper","Coral","Dark","Dawn","Drifting","Dusky","Eager","Ember","Emerald","Errant","Evening","Fair","Fearless","Flying","Free","Gallant","Golden","Grey","Gilded","Howling","Hidden","Honest","Iron","Ivory","Idle","Jade","Jolly","Keen","Kingly","Lucky","Laughing","Lonely","Merry","Midnight","Moonlit","Night","Noble","Northern","Ocean","Old","Painted","Proud","Quiet","Quick","Restless","Red","Rolling","Royal","Running","Salt","Scarlet","Sea","Silent","Silver","Storm","Swift","Sunlit","True","Undaunted","Valiant","Velvet","Wandering","Western","White","Wild","Winged","Yellow","Young","Zealous"},mid={"and"},coda={"Hind","Pearl","Venture","Revenge","Fortune","Promise","Gull","Albatross","Maiden","Wanderer","Treader","Cloud","Swallow","Pelican","Heron","Petrel","Cormorant","Osprey","Kestrel","Falcon","Dolphin","Marlin","Narwhal","Serpent","Kraken","Wolf","Fox","Hare","Stag","Lady","Mistress","Bride","Widow","Duchess","Queen","Rose","Lily","Star","Comet","Horizon","Tide","Wave","Gale","Squall","Tempest","Thunder","Spirit","Ghost","Wraith","Endeavour","Discovery","Resolution","Defiance","Victory","Adventure","Fancy","Dream","Hope","Mercy","Grace","Glory","Destiny","Courage","Arrow","Lance","Cutlass","Anchor","Compass","Lantern","Bounty","Crown","Rover","Corsair","Runner","Raider","Seeker","Voyager","Unicorn","Mermaid","Sparrow"},syl={2},gendered=false,sep=" "},
  ["kingdom"]={label="Kingdom",onset={"Ald","Arn","Ash","Aur","Ast","Bel","Bran","Bor","Cael","Cal","Cor","Cas","Dal","Dun","Dor","East","Eld","Elm","Est","Ever","Fal","Fen","Frost","Gal","Gold","Gar","Hal","Hart","Hild","Iron","Ild","Ith","Jar","Jor","Kal","Kar","Kel","Lor","Lun","Lir","Mar","Mer","Mor","Moon","Nor","North","Nar","Oak","Ost","Orn","Pel","Pal","Pen","Quel","Quar","Rav","Ros","Ral","Rhun","Sal","Sel","Sil","Sol","Storm","Sun","South","Tal","Thal","Thar","Tor","Thorn","Umb","Uld","Ulv","Val","Vald","Var","Ver","Vol","West","Win","Wyn","Wyr","Yar","Yor","Zan","Zar"},mid={"and"},coda={"land","mark","march","gard","garde","heim","holm","reach","wold","moor","dale","vale","fell","dor","dar","dur","mir","myr","mar","ania","enia","onia","aria","eria","oria","avia","ovia","thia","nia","dia","ria","lia","sia","tia","via","ium","ica","ara","ora","eth","ath","oth","ith","eros","andor","endor","ador","idor","rath","roth","wen","ren","rim","stan","hold","lund","lind","ion","eon","inor","anor","emar","shire","dun"},syl={2},gendered=false,sep=" ",fuse=true},
  ["village"]={label="Village",onset={"Alder","Ash","Barley","Birch","Black","Bramble","Brook","Butter","Clover","Copper","Corn","Cow","Daisy","Dun","East","Elder","Elm","Fair","Fern","Field","Fox","Goat","Golden","Goose","Green","Hare","Hazel","Heather","Hedge","Hen","High","Hill","Holly","Honey","Hop","Horn","Lamb","Lark","Little","Long","Lower","Mallow","Maple","Marsh","Meadow","Mill","Moss","New","North","Nut","Oak","Oat","Old","Otter","Ox","Pig","Plum","Quince","Raven","Red","Reed","Rook","Rose","Rye","Sheep","South","Stone","Thorn","Upper","West","Wheat","White","Willow","Wind","Wool","Yew"},mid={"and"},coda={"brook","bury","by","combe","cot","dale","den","don","field","ford","gate","ham","holt","hope","hurst","ley","marsh","mere","mill","moor","more","ness","over","shaw","stead","stow","thorpe","ton","tree","wick","wood","worth","fell","fen","grove","haven","heath","hill","lea","mead","pool","ridge","spring","well","cliff","cross","end","farm","fold","green","hall","head","holm","house","land","lane","low","mouth","park","row","side","top","wall","way","yard"},syl={2},gendered=false,sep=" ",fuse=true},
  ["dungeon"]={label="Dungeon",onset={"Ashen","Black","Blood","Bone","Broken","Buried","Burning","Crimson","Cursed","Dark","Dead","Deep","Desolate","Doomed","Drowned","Echoing","Empty","Fallen","Forgotten","Frozen","Gloomy","Grave","Grim","Hollow","Howling","Hungry","Iron","Lost","Mad","Nameless","Obsidian","Pale","Rotting","Ruined","Scarlet","Screaming","Sealed","Shadowed","Shattered","Silent","Sleeping","Sorrowful","Stone","Sunken","Thorned","Twisted","Unlit","Vermilion","Weeping","Whispering","Wicked","Withered","Ancient","Bitter","Chained","Coiled","Dread","Ember","Fanged","Gilded","Harrowed","Jagged","Lightless","Mournful","Riven","Sable","Thirsting","Umbral","Venomous","Wretched"},mid={"and"},coda={"Abyss","Barrow","Bastion","Caverns","Chasm","Crypt","Delve","Depths","Descent","Doom","Dungeon","Gate","Grave","Halls","Hollow","Hold","Keep","Labyrinth","Lair","Maw","Maze","Mines","Mound","Pit","Prison","Ruins","Sanctum","Sepulchre","Shrine","Spire","Stronghold","Tomb","Tower","Vault","Warren","Well","Ziggurat","Catacombs","Chambers","Citadel","Cleft","Den","Fane","Forge","Gallery","Grotto","Haven","Heart","Hoard","Husk","Kiln","Nest","Oubliette","Palace","Pinnacle","Quarry","Reliquary","Rift","Shaft","Silo","Sluice","Throne","Tunnels","Undercity","Web","Womb","Workshop","Yard"},syl={2},gendered=false,sep=" "},
  ["castle"]={label="Castle",onset={"Amber","Ashen","Black","Blood","Bright","Bronze","Crimson","Crow","Dark","Dragon","Eagle","Ember","Falcon","Frost","Gilded","Golden","Granite","Grey","Grim","Hammer","Hawk","High","Iron","Ivory","Jade","Lion","Marble","Moon","Night","Obsidian","Onyx","Pale","Raven","Red","River","Rook","Rose","Royal","Salt","Scarlet","Serpent","Silver","Sky","Snow","Stag","Star","Stone","Storm","Sun","Thorn","Thunder","Tower","Umber","Vale","Velvet","Verdant","Vigilant","War","White","Winter","Wolf","Wyvern","Argent","Azure","Brazen","Copper","Crystal","Dawn","Dusk","Emerald","Garnet","Harbour","Jasper","Opal","Pearl","Quartz","Ruby","Sapphire","Topaz"},mid={"and"},coda={"Bastion","Castle","Citadel","Crown","Fastness","Fort","Fortress","Gate","Guard","Hall","Haven","Heights","Hold","Keep","Palace","Pinnacle","Reach","Redoubt","Rock","Spire","Stronghold","Throne","Tower","Wall","Ward","Watch","Crag","Crest","Deep","Fall","Fell","Forge","Gard","Hearth","Helm","Hill","Home","Horn","Hurst","March","Mark","Mere","Moor","Mount","Nest","Peak","Perch","Point","Port","Rest","Ridge","Roost","Seat","Shade","Shield","Shore","Side","Spring","Stand","Stead","Stone","Tor","Vale","View","Well","Wind","Wood","Wold","Worth"},syl={2},gendered=false,sep=" "},
  ["forest"]={label="Forest",onset={"Alder","Amber","Ancient","Ashen","Birch","Black","Briar","Cedar","Cinder","Copper","Dark","Deep","Dusky","Elder","Elm","Emerald","Fey","Fern","Frost","Gloaming","Golden","Green","Grey","Hazel","Hidden","Holly","Hollow","Hushed","Iron","Ivy","Jade","Juniper","Lantern","Laurel","Linden","Maple","Mist","Moonlit","Moss","Murmur","Night","Oak","Old","Pale","Pine","Quiet","Raven","Red","Rowan","Shadow","Silver","Singing","Sleeping","Sorrow","Starlit","Stone","Sunlit","Thorn","Twilight","Umber","Velvet","Verdant","Violet","Weeping","Whispering","White","Wild","Willow","Winter","Wolf","Wych","Yew","Bracken","Clover","Dappled","Ember","Fallow","Glen","Heather"},mid={"and"},coda={"Boughs","Briar","Canopy","Copse","Deep","Dell","Falls","Forest","Glade","Glen","Green","Greenwood","Grove","Hallow","Hollow","Holt","Leaves","Mere","Moss","Pines","Reach","Roots","Shade","Shaw","Thicket","Thorns","Timber","Vale","Weald","Wilds","Wood","Woods","Arbour","Bark","Branch","Clearing","Coppice","Dingle","Downs","Edge","Fen","Fern","Frith","Garth","Gate","Gloom","Ground","Hanger","Hatch","Heart","Heath","Hedge","Hill","Hurst","Lea","March","Moor","Park","Path","Pool","Ride","Ring","Row","Run","Spring","Stand","Thorn","Walk","Wall","Ward"},syl={2},gendered=false,sep=" "},
  ["mountain"]={label="Mountain",onset={"Amber","Ancient","Ashen","Black","Blood","Blue","Broken","Cloud","Cold","Copper","Crimson","Crystal","Dark","Dragon","Dread","Eagle","Ember","Frost","Giant","Gilded","Golden","Granite","Grey","Grim","High","Hollow","Howling","Iron","Ivory","Jagged","King","Lightning","Lonely","Moon","Night","Obsidian","Old","Pale","Queen","Raven","Red","Roaring","Scarlet","Serpent","Shadow","Silent","Silver","Sky","Snow","Star","Stone","Storm","Sun","Thunder","Titan","Umber","Vigilant","White","Wind","Winter","Wolf","Wyvern","Azure","Brazen","Cinder","Dawn","Dusk","Emerald","Garnet","Jasper","Onyx","Opal","Pearl","Quartz","Ruby","Sapphire","Slate","Topaz","Verdant","Violet"},mid={"and"},coda={"Alp","Crag","Crest","Crown","Fang","Fell","Horn","Massif","Mount","Peak","Pike","Pinnacle","Range","Reach","Ridge","Rock","Roost","Seat","Spire","Summit","Throne","Tooth","Tor","Wall","Watch","Alps","Anvil","Back","Bastion","Beacon","Brow","Buttress","Castle","Chimney","Cliff","Dome","Face","Fangs","Gate","Giant","Halls","Head","Heights","Helm","Hold","Horns","Keep","King","Ladder","Maw","Needle","Nest","Pass","Path","Pillar","Queen","Razor","Roof","Saddle","Scar","Shoulder","Sister","Spur","Stair","Step","Table","Teeth","Tower","Widow"},syl={2},gendered=false,sep=" "},
  ["island"]={label="Island",onset={"Amber","Azure","Black","Blue","Bone","Broken","Cinder","Coral","Crimson","Crystal","Dark","Dawn","Drowned","Emerald","Feral","Forgotten","Golden","Green","Grey","Hidden","Ivory","Jade","Lagoon","Lantern","Lonely","Lost","Moon","Mother","Obsidian","Opal","Palm","Pearl","Pirate","Quiet","Raven","Red","Salt","Scarlet","Serpent","Shell","Silver","Singing","Skull","Sleeping","Storm","Sun","Tempest","Thorn","Tide","Turtle","Umber","Velvet","Verdant","Violet","Whispering","White","Wild","Wind","Wreck","Yellow","Argent","Brazen","Copper","Dusky","Ember","Garnet","Hollow","Jasper","Onyx","Quartz","Ruby","Sapphire","Shadow","Silent","Slate","Star","Topaz","Umbral","Wandering"},mid={"and"},coda={"Atoll","Cay","Haven","Holm","Isle","Island","Key","Lagoon","Reef","Rock","Sands","Shoal","Shore","Skerry","Strand","Anchor","Bastion","Bay","Beach","Bluff","Cape","Cove","Crest","Crown","Deep","Dell","Dune","Falls","Fang","Gate","Grove","Harbour","Head","Heights","Hollow","Horn","Keep","Landing","Light","Maw","Mere","Mount","Nest","Palms","Peak","Pearl","Pinnacle","Point","Pool","Port","Reach","Rest","Ridge","Ring","Roost","Seat","Shade","Shell","Spire","Spring","Stand","Stone","Throne","Tower","Vale","Watch","Well","Wind","Wood"},syl={2},gendered=false,sep=" "},
  ["temple"]={label="Temple",onset={"Amber","Ancient","Ashen","Black","Blood","Bone","Bright","Burning","Crimson","Crystal","Dark","Dawn","Deep","Drowned","Echoing","Emerald","Eternal","Fallen","Forgotten","Gilded","Golden","Hallowed","Hidden","Hollow","Holy","Iron","Ivory","Jade","Lantern","Moon","Obsidian","Opal","Pale","Pearl","Quiet","Radiant","Raven","Red","Sacred","Scarlet","Serpent","Shadow","Silent","Silver","Singing","Sleeping","Solar","Star","Stone","Storm","Sun","Thorn","Twilight","Umber","Velvet","Verdant","Vigilant","Violet","Weeping","Whispering","White","Winter","Argent","Azure","Brazen","Copper","Dusk","Ember","Garnet","Jasper","Onyx","Quartz","Ruby","Sapphire","Slate","Topaz","Umbral","Votive","Wailing"},mid={"and"},coda={"Altar","Basilica","Cathedral","Chapel","Cloister","Fane","Halls","Hermitage","House","Mausoleum","Minster","Mission","Monastery","Mosque","Oracle","Pagoda","Reliquary","Sanctuary","Sanctum","Shrine","Tabernacle","Temple","Vault","Ziggurat","Abbey","Aisle","Apse","Arch","Atrium","Belfry","Chancel","Choir","Church","Court","Crypt","Dome","Font","Gate","Grove","Hearth","Hill","Hollow","Keep","Kiln","Lamp","Light","Maw","Mere","Mount","Nave","Nest","Niche","Pillar","Pool","Portico","Priory","Pulpit","Relic","Roof","Seat","Spire","Spring","Stair","Stone","Throne","Tower","Transept","Well"},syl={2},gendered=false,sep=" "},
  ["river"]={label="River",onset={"Alder","Amber","Ash","Black","Blue","Bright","Brook","Cinder","Clear","Cold","Copper","Crystal","Dark","Deep","Dragon","East","Elm","Emerald","Fair","Fern","Frost","Golden","Green","Grey","Hazel","High","Holly","Iron","Jade","King","Lark","Long","Low","Maple","Marsh","Meadow","Mill","Mist","Moon","Moss","North","Oak","Old","Otter","Pale","Pine","Queen","Quiet","Raven","Red","Reed","Rook","Rose","Rowan","Salt","Serpent","Silver","Singing","Slow","Snow","South","Stone","Storm","Sun","Swan","Swift","Thorn","Trout","West","White","Willow","Wind","Winter","Wolf","Yew"},mid={"and"},coda={"beck","bourne","brook","burn","creek","dale","fall","falls","flow","ford","gate","gill","haven","holm","hope","ley","march","marsh","mead","mere","mill","moor","mouth","ness","over","pool","reach","rest","ridge","rill","run","shaw","side","spring","stead","stream","thorpe","ton","vale","water","well","wick","wind","wood","worth","bend","bridge","cliff","combe","cross","deep","den","don","edge","end","fen","field","fold","green","grove","hall","head","heath","hill","house","land","lane","lea","low"},syl={2},gendered=false,sep=" ",fuse=true},
  ["magic_item"]={label="Magic Item",onset={"Amber","Ashen","Astral","Black","Blazing","Blood","Bright","Cinder","Crimson","Crystal","Cursed","Dawn","Dire","Dragon","Dread","Dusk","Eclipse","Elder","Ember","Eternal","Fey","Flame","Frost","Gilded","Gloom","Golden","Grim","Hallowed","Hollow","Iron","Ivory","Jade","Lightning","Lunar","Mirror","Mist","Moon","Night","Oath","Obsidian","Pale","Phantom","Radiant","Raven","Rime","Ruby","Rune","Sacred","Scarlet","Serpent","Shadow","Shattered","Silent","Silver","Sky","Solar","Soul","Spell","Star","Storm","Sun","Tempest","Thorn","Thunder","Twilight","Umbral","Veiled","Vengeful","Void","Whispering","Wicked","Wild","Winter","Wraith","Wyrm"},mid={"of"},coda={"Aegis","Amulet","Axe","Band","Banner","Blade","Bow","Brand","Brooch","Chalice","Cloak","Compass","Crown","Dagger","Diadem","Edge","Fang","Flame","Gauntlet","Glaive","Grimoire","Halberd","Hammer","Harp","Heart","Helm","Horn","Key","Lance","Lantern","Lens","Locket","Mace","Mantle","Mask","Mirror","Orb","Pendant","Quill","Rapier","Relic","Ring","Rod","Sceptre","Scythe","Seal","Shard","Shield","Signet","Spear","Spire","Staff","Stone","Sword","Talisman","Tome","Torch","Trident","Veil","Wand","Ward","Warhammer","Whisper","Wrath"},syl={2},gendered=false,sep=" "},
  ["world"]={label="Fantasy World",onset={"Aether","Amber","Ancient","Ashen","Astral","Azure","Black","Boundless","Broken","Bronze","Cinder","Cloud","Cobalt","Copper","Crimson","Crowned","Crystal","Dark","Dawn","Deep","Distant","Dragon","Drowned","Dusk","Eastern","Elder","Ember","Emerald","Endless","Fading","Far","Fey","First","Forgotten","Frost","Gilded","Glass","Golden","Great","Green","Grey","High","Hollow","Iron","Ivory","Jade","Last","Lost","Mist","Moon","Northern","Obsidian","Old","Outer","Pale","Radiant","Red","Riven","Sable","Salt","Scarlet","Shadow","Shattered","Shining","Silver","Sky","Southern","Star","Storm","Sun","Sunken","Twilight","Uncharted","Verdant","Western","White","Wild","Wind","Winter"},mid={"of"},coda={"Archipelago","Barrens","Basin","Borderlands","Coast","Continent","Crown","Deep","Domain","Dominion","Drift","Empire","Expanse","Fell","Frontier","Glade","Heartlands","Highlands","Horizon","Isles","Kingdoms","Lands","Lowlands","Marches","Mire","Mists","Oceans","Peaks","Plains","Provinces","Reach","Realm","Realms","Reef","Rift","Ring","Sands","Sea","Shards","Shores","Skies","Spires","Steppe","Strait","Tundra","Vale","Valley","Veil","Wastes","Waters","Weald","Wilds","World"},syl={2},gendered=false,sep=" "},
  ["shop"]={label="Fantasy Shop",onset={"Amber","Anvil","Astral","Badger","Bell","Black","Blue","Brass","Bramble","Bright","Bronze","Candle","Cedar","Cinder","Clockwork","Clover","Cobalt","Compass","Copper","Crescent","Crimson","Crooked","Crow","Crystal","Curious","Dappled","Emerald","Fiddle","Flint","Fox","Gilded","Glass","Golden","Green","Hearth","Hollow","Honey","Humble","Iron","Ivory","Jade","Juniper","Kettle","Lantern","Laurel","Lucky","Lunar","Maple","Merry","Mirror","Moon","Moss","Nimble","Oak","Odd","Old","Onyx","Owl","Painted","Pebble","Pewter","Quill","Raven","Red","Rusted","Saffron","Sage","Scarlet","Silver","Smiling","Spindle","Star","Stone","Thistle","Thorn","Tinker","Velvet","Wandering","Whispering","Willow"},mid={"and"},coda={"Alchemist","Anvil","Apothecary","Armoury","Atelier","Bakery","Bazaar","Bell","Bindery","Blacksmith","Bookshop","Brazier","Cabinet","Cartographer","Cauldron","Chandler","Clockworks","Clothier","Cobbler","Compass","Curios","Dispensary","Emporium","Exchange","Fletcher","Forge","Foundry","Gallery","Glassworks","Goods","Grocers","Haberdasher","Hammer","Herbalist","Jeweller","Kettle","Key","Lantern","Leatherworks","Loom","Market","Mercantile","Mill","Mortar","Needle","Oddities","Outfitter","Pantry","Pawn","Potions","Press","Provisions","Quill","Relics","Saddlery","Satchel","Scales","Scrolls","Smithy","Spices","Stall","Supplies","Tailor","Tannery","Tinker","Trinkets","Vault","Wares","Workshop"},syl={2},gendered=false,sep=" "}
}

local CHAR_KEYS = {"elf","dwarf","orc","dragonborn","tiefling","halfling","human_nordic","human_celtic","drow","gnome","tabaxi","goblin","kobold","aasimar","firbolg","genasi","goliath","warforged","yuan-ti","vampire","fairy","pirate","lizardfolk","kenku","tortle","aarakocra","minotaur","centaur","changeling","triton","githyanki","bugbear","hobgoblin","half_orc","half_elf","duergar","dragon","demon","angel","samurai","wizard","roman","egyptian","japanese","genie","svirfneblin","monk","barbarian","warlock","greek","slavic","aztec","persian","mongol","knight","giant","necromancer","bard","paladin","ranger","witch","chinese","indian","satyr","astral_elf","harengon","human","high_elf","wood_elf","rogue","cleric","druid","deity"}
local PLACE_KEYS = {"tavern","guild","city","ship","kingdom","village","dungeon","castle","forest","mountain","island","temple","river","magic_item","world","shop"}
local ALL_KEYS = {"elf","dwarf","orc","dragonborn","tiefling","halfling","human_nordic","human_celtic","drow","gnome","tabaxi","goblin","kobold","aasimar","firbolg","genasi","goliath","warforged","yuan-ti","vampire","fairy","pirate","lizardfolk","kenku","tortle","aarakocra","minotaur","centaur","changeling","triton","githyanki","bugbear","hobgoblin","half_orc","half_elf","duergar","dragon","demon","angel","samurai","wizard","roman","egyptian","japanese","genie","svirfneblin","monk","barbarian","warlock","greek","slavic","aztec","persian","mongol","knight","giant","necromancer","bard","paladin","ranger","witch","chinese","indian","satyr","astral_elf","harengon","human","high_elf","wood_elf","rogue","cleric","druid","deity","tavern","guild","city","ship","kingdom","village","dungeon","castle","forest","mountain","island","temple","river","magic_item","world","shop"}

local function pick(tbl)
  if not tbl or #tbl == 0 then return "" end
  return tbl[math.random(1, #tbl)]
end

local function isVowel(c)
  c = string.lower(c or "")
  return c == "a" or c == "e" or c == "i" or c == "o" or c == "u" or c == "y"
end

local function joinParts(a, b)
  if a == "" then return b end
  if b == "" then return a end
  local al = string.lower(string.sub(a, -1))
  local bf = string.lower(string.sub(b, 1, 1))
  if al == bf then return a .. string.sub(b, 2) end
  if isVowel(al) and isVowel(bf) and #a > 2 then
    return string.sub(a, 1, -2) .. b
  end
  return a .. b
end

local function titleCase(w)
  if not w or #w == 0 then return "" end
  return string.upper(string.sub(w, 1, 1)) .. string.lower(string.sub(w, 2))
end

local function pronounceable(n)
  local s = string.lower(n)
  -- No triple repeated chars
  for i = 1, #s - 2 do
    local c = string.sub(s, i, i)
    if c == string.sub(s, i + 1, i + 1) and c == string.sub(s, i + 2, i + 2) then
      return false
    end
  end
  -- Must contain a vowel
  if not string.find(s, "[aeiouy]") then return false end
  -- At least one vowel in first 4 characters
  if not string.find(string.sub(s, 1, 4), "[aeiouy]") then return false end
  -- No 4+ consonants in a row
  if string.find(s, "[bcdfghjklmnpqrstvwxz][bcdfghjklmnpqrstvwxz][bcdfghjklmnpqrstvwxz][bcdfghjklmnpqrstvwxz]") then
    return false
  end
  -- No 3+ pure vowels in a row
  if string.find(s, "[aeiou][aeiou][aeiou]") then return false end
  -- No immediate 2-char repeat (e.g. "thethe")
  for i = 1, #s - 3 do
    if string.sub(s, i, i + 1) == string.sub(s, i + 2, i + 3) then return false end
  end
  -- No stem echo
  if #s > 6 and string.sub(s, 1, 4) == string.sub(s, -4) then return false end
  return true
end

local function generateCompound(R)
  for _ = 1, 60 do
    local syl = pick(R.syl)
    local words = { titleCase(pick(R.onset)) }
    for _ = 1, syl - 2 do
      table.insert(words, titleCase(pick(R.mid)))
    end
    table.insert(words, titleCase(pick(R.coda)))
    if string.lower(words[1]) ~= string.lower(words[#words]) then
      local ok = true
      for _, w in ipairs(words) do
        if #w < 3 or #w > 11 or not pronounceable(w) then ok = false break end
      end
      if ok then
        if R.fuse then
          local seamBad = false
          for i = 2, #words do
            if string.lower(string.sub(words[i - 1], -1)) == string.lower(string.sub(words[i], 1, 1)) then
              seamBad = true
              break
            end
          end
          if not seamBad then
            local f = words[1]
            for i = 2, #words do f = f .. string.lower(words[i]) end
            if #f <= 14 then return f end
          end
        else
          local joined = table.concat(words, R.sep)
          if #joined <= 24 then return joined end
        end
      end
    end
  end
  return nil
end

function generateOne(raceKey, gender)
  local R = RACES[raceKey]
  if not R then return nil end
  if R.sep then return generateCompound(R) end
  for _ = 1, 60 do
    local syl = pick(R.syl)
    local n = pick(R.onset)
    for _ = 1, syl - 2 do
      n = joinParts(n, pick(R.mid))
    end
    local tail
    if R.gendered and gender == "female" then tail = pick(R.female)
    elseif R.gendered and gender == "male" then tail = pick(R.male)
    else tail = pick(R.coda) end
    n = titleCase(joinParts(n, tail))
    if #n >= 4 and #n <= 12 and pronounceable(n) then return n end
  end
  return nil
end

function generateSet(raceKey, gender, count)
  local out = {}
  local seen = {}
  local tries = 0
  local limit = count * 80
  while #out < count and tries < limit do
    tries = tries + 1
    local n = generateOne(raceKey, gender)
    if n and not seen[n] then
      seen[n] = true
      table.insert(out, n)
    end
  end
  return out
end

local function resolveKey(raw)
  if not raw or raw == "" then return "elf" end
  local low = string.lower(raw)
  if RACES[low] then return low end
  local k = low:gsub("%-", "_")
  if RACES[k] then return k end
  local k2 = low:gsub("_", "-")
  if RACES[k2] then return k2 end
  for _, key in ipairs(ALL_KEYS) do
    if string.lower(RACES[key].label) == low then return key end
  end
  return nil
end

local function sendPrivate(text)
  if ChatManager and ChatManager.SystemMessage then
    ChatManager.SystemMessage(text)
  else
    Comm.addChatMessage({ font = "systemfont", text = text })
  end
end

local function parseAndRun(sParams, broadcast)
  local tokens = {}
  for w in string.gmatch(sParams or "", "%S+") do
    table.insert(tokens, w)
  end
  if #tokens == 0 then
    onHelpCommand()
    return
  end
  local first = string.lower(tokens[1])
  if first == "help" then onHelpCommand() return end
  if first == "list" or first == "cultures" then onListCommand() return end

  local key = resolveKey(first)
  if not key then
    sendPrivate("DnD Namer: unknown tradition '" .. tokens[1] .. "'. Type /dndlist to see all " .. #ALL_KEYS .. " traditions.")
    return
  end

  local gender = nil
  local count = 6
  for i = 2, #tokens do
    local t = string.lower(tokens[i])
    local num = tonumber(t)
    if num then
      count = math.max(1, math.min(20, math.floor(num)))
    elseif t == "female" or t == "f" then
      gender = "female"
    elseif t == "male" or t == "m" then
      gender = "male"
    end
  end

  local names = generateSet(key, gender, count)
  local heading = RACES[key].label .. (gender and (" (" .. gender .. ")") or "") .. " names: "
  local msg = heading .. table.concat(names, ", ")
  if broadcast then
    Comm.deliverChatMessage({ font = "narratorfont", text = "[DnD Namer] " .. msg })
  else
    sendPrivate("[DnD Namer] " .. msg)
  end
end

function onNameCommand(sCommand, sParams)
  parseAndRun(sParams, false)
end

function onPostCommand(sCommand, sParams)
  parseAndRun(sParams, true)
end

function onListCommand()
  sendPrivate("DnD Namer (" .. #CHAR_KEYS .. " cultures): " .. table.concat(CHAR_KEYS, ", "))
  sendPrivate("DnD Namer (" .. #PLACE_KEYS .. " places/items): " .. table.concat(PLACE_KEYS, ", "))
end

function onHelpCommand()
  sendPrivate("DnD Namer v1.0.0 (" .. #ALL_KEYS .. " traditions — https://dndnamer.com)")
  sendPrivate("  /dndname <tradition> [male|female] [count] — generate privately (e.g. /dndname tiefling female 8)")
  sendPrivate("  /dndpost <tradition> [male|female] [count] — post names to table chat")
  sendPrivate("  /dndlist — list all " .. #ALL_KEYS .. " character & place traditions")
end

function onInit()
  math.randomseed(os.time())
  Comm.registerSlashHandler("dndname", onNameCommand)
  Comm.registerSlashHandler("dndpost", onPostCommand)
  Comm.registerSlashHandler("dndlist", onListCommand)
  Comm.registerSlashHandler("dndhelp", onHelpCommand)
end
