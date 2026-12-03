// Original optional game content, not tutor assignment questions or scoring keys.
const SWAHILI_DAY_ONE={vowels:[{letter:"A",word:"mama"},{letter:"E",word:"wewe"},{letter:"I",word:"kiti"},{letter:"O",word:"mtoto"},{letter:"U",word:"kuku"}]};
const item=(id,label,icon)=>({id,label,icon});
const pick=(prompt,expected,options,result)=>({prompt,expected,options,result});
export const A1_IMMERSIVE_SW={
 1:{title:"Maabara ya herufi",scene:"classroom",mode:"letters",intro:"Unganisha maneno na herufi zake.",steps:SWAHILI_DAY_ONE.vowels.map(({letter,word},i)=>({prompt:"Chagua vokali inayojirudia katika neno "+word,listen:word,expected:letter,options:[...SWAHILI_DAY_ONE.vowels.slice(i).concat(SWAHILI_DAY_ONE.vowels.slice(0,i)).map(x=>item(x.letter,x.letter,""))].sort((a,b)=>a.id.localeCompare(b.id)),result:word+" · "+letter})).concat([{prompt:"Chagua silabi ya kwanza ya neno chai.",listen:"chai",expected:"cha",options:[item("sha","sha",""),item("cha","cha",""),item("che","che","")],result:"cha · chai"}]),reflection:"Soma mama, wewe, kiti, mtoto, kuku na chai kwa sauti."},
 2:{title:"Karibu darasani",scene:"classroom",mode:"dialogue",intro:"Kutana na watu na uzungumze nao.",steps:[
 {prompt:"Habari za asubuhi?",expected:"good",options:[item("bye","Kwa heri!","👋"),item("good","Nzuri, asante.","😊"),item("name","Ninaitwa Asha.","👤")],result:"Nzuri, asante!"},
 {prompt:"Mwalimu amekuja. Msalimie kwa heshima.",expected:"respect",options:[item("respect","Shikamoo, mwalimu.","🙋"),item("bye","Kwa heri.","👋")],result:"Marahaba! Karibu."},
 {prompt:"Unaitwa nani?",expected:"name",options:[item("country","Ninatoka Ghana.","🌍"),item("name","Ninaitwa Asha.","👤")],result:"Nimefurahi kukutana nawe."}],reflection:"Salimia rafiki, jitambulishe na uage."},
 3:{title:"Jikoni kwa Asha",scene:"restaurant",mode:"recipe",intro:"Pika ugali: chagua kiungo au hatua inayofuata.",steps:[
 {prompt:"Kwanza, chagua unga wa mahindi.",expected:"flour",options:[item("tea","chai","🍵"),item("flour","unga wa mahindi","🌽"),item("rice","mchele","🍚")],result:"Unga wa mahindi"},
 {prompt:"Kisha, ongeza maji kwenye sufuria.",expected:"water",options:[item("water","maji","💧"),item("salt","sukari","🧂"),item("milk","maziwa","🥛")],result:"Maji"},
 {prompt:"Chemsha maji, kisha ongeza unga huku ukikoroga.",expected:"stir",options:[item("serve","Pakua sasa","🍽️"),item("stir","Koroga na upike","🥄"),item("wash","Osha mchele","🍚")],result:"Koroga na upike"},
 {prompt:"Ugali umeiva. Sasa fanya nini?",expected:"serve",options:[item("serve","Pakua ugali","🍽️"),item("wash","Osha mchele","🍚")],result:"Ugali uko tayari!"}],reflection:"Eleza mapishi kwa kutumia kwanza, kisha na mwishowe."},
 4:{title:"Pasipoti ya lugha",scene:"travel",mode:"passport",intro:"Jaza kadi za wasafiri wa kubuni.",steps:[
 {prompt:"Amina anatoka Tanzania. Chagua nchi yake.",expected:"tz",options:[item("ke","Kenya","🇰🇪"),item("tz","Tanzania","🇹🇿"),item("gh","Ghana","🇬🇭")],result:"Amina · Tanzania"},
 {prompt:"Juma anatoka Kenya. Chagua nchi yake.",expected:"ke",options:[item("gh","Ghana","🇬🇭"),item("ke","Kenya","🇰🇪"),item("tz","Tanzania","🇹🇿")],result:"Juma · Kenya"},
 {prompt:"Amina anazungumza Kiswahili. Chagua lugha yake.",expected:"sw",options:[item("de","Kijerumani","💬"),item("en","Kiingereza","💬"),item("sw","Kiswahili","💬")],result:"Amina · Kiswahili"}],reflection:"Ninatoka… Ninazungumza…"},
 5:{title:"Familia ya Asha",scene:"housing",mode:"family",intro:"Kamilisha mti wa familia ya kubuni ya Asha.",steps:[
 {prompt:"Huyu ni mama ya Asha. Chagua mama.",expected:"mother",options:[item("sister","dada","👧"),item("mother","mama","👩"),item("father","baba","👨")],result:"Mama"},
 {prompt:"Huyu ni baba ya Asha. Chagua baba.",expected:"father",options:[item("father","baba","👨"),item("brother","kaka","👦"),item("sister","dada","👧")],result:"Baba"},
 {prompt:"Asha ana kaka mmoja. Chagua kaka.",expected:"brother",options:[item("mother","mama","👩"),item("brother","kaka","👦"),item("sister","dada","👧")],result:"Kaka"},
 {prompt:"Asha ana dada wawili. Chagua picha inayofaa.",expected:"sisters",options:[item("brother","kaka mmoja","👦"),item("sister","dada mmoja","👧"),item("sisters","dada wawili","👧👧")],result:"Dada wawili"}],reflection:"Hawa ni wazazi wangu. Nina…"},
 6:{title:"Mhudumu wa mgahawa",scene:"restaurant",mode:"tray",intro:"Hudumia mteja: chagua chakula, kinywaji na bili.",steps:[
 {prompt:"Naomba wali na kuku, tafadhali.",expected:"chicken",options:[item("fish","wali na samaki","🐟"),item("chicken","wali na kuku","🍚🍗"),item("ugali","ugali nyama","🍖")],result:"Wali na kuku"},
 {prompt:"Naomba juisi ya embe, tafadhali.",expected:"mango",options:[item("water","maji","💧"),item("orange","juisi ya chungwa","🍊"),item("mango","juisi ya embe","🥭")],result:"Juisi ya embe"},
 {prompt:"Bei ya mchezo: chakula 6,000; juisi 2,000. Jumla ni shilingi ngapi?",expected:"8000",options:[item("6000","6,000","🧾"),item("8000","8,000","🧾"),item("10000","10,000","🧾")],result:"Bili · shilingi elfu nane"}],reflection:"Agiza chakula na kinywaji, uliza bili, kisha sema asante."}
};

Object.assign(A1_IMMERSIVE_SW,{
 7:{title:"Pikniki ya darasa",scene:"friends",mode:"basket",intro:"Weka chakula na vinywaji kwenye kikapu.",steps:[
 pick("Tulete matunda. Chagua ndizi.","banana",[item("book","kitabu","📚"),item("banana","ndizi","🍌"),item("rice","wali","🍚")],"Ndizi ziko kwenye kikapu."),
 pick("Amina anapenda juisi ya chungwa.","juice",[item("juice","juisi ya chungwa","🍊"),item("milk","maziwa","🥛"),item("tea","chai","🍵")],"Juisi iko tayari."),
 pick("Juma anataka maji.","water",[item("bread","mkate","🍞"),item("water","maji","💧"),item("fish","samaki","🐟")],"Kikapu kiko tayari!")],reflection:"Ninapenda… Sipendi… Tulete…"},
 8:{title:"Namba na umri",scene:"classroom",mode:"numbers",intro:"Tengeneza kadi za watu kwa kuchagua idadi sahihi.",steps:[
 pick("Amina ana miaka ishirini na tano.","25",[item("15","15",""),item("25","25",""),item("35","35","")],"Amina · miaka 25"),
 pick("Juma ana watoto wawili.","2",[item("2","2","👧👦"),item("3","3","👧👧👦"),item("1","1","👦")],"Watoto wawili"),
 pick("Dada yake ana miaka kumi na minne.","14",[item("40","40",""),item("14","14",""),item("4","4","")],"Dada · miaka 14")],reflection:"Una umri gani? Una ndugu wangapi?"},
 9:{title:"Tukutane na marafiki",scene:"friends",mode:"dialogue",intro:"Jenga mpango wa kukutana na rafiki.",steps:[
 pick("Asha anapenda kusoma. Chagua shughuli yake.","read",[item("football","kucheza mpira","⚽"),item("read","kusoma","📖"),item("sing","kuimba","🎵")],"Asha anapenda kusoma."),
 pick("Juma anapenda mpira. Mwalike.","invite",[item("invite","Je, ungependa kucheza mpira?","⚽"),item("price","Bei ni gani?","🧾")],"Juma: Ndiyo, napenda!"),
 pick("Mtakutana Jumamosi uwanjani.","plan",[item("market","Jumatatu sokoni","🛒"),item("plan","Jumamosi uwanjani","📅"),item("home","Jumapili nyumbani","🏠")],"Mpango umekamilika!")],reflection:"Eleza rafiki yako na mpango wenu."},
 10:{title:"Sokoni · Kikapu na bajeti",scene:"shop",mode:"market",intro:"Una shilingi 10,000. Nunua matunda na mboga. Bei ni za mchezo.",budget:10000,products:[
 {id:"orange",label:"machungwa",icon:"🍊",price:500},{id:"avocado",label:"maparachichi",icon:"🥑",price:1000},{id:"greens",label:"mafungu ya mchicha",icon:"🥬",price:1000}],target:{orange:4,avocado:2,greens:4},discount:500,reflection:"Naomba machungwa manne. Jumla ni shilingi ngapi? Unaweza kupunguza bei kidogo, tafadhali?"},
 11:{title:"Dukani · Malipo",scene:"shop",mode:"market",intro:"Una shilingi 10,000. Nunua sabuni mbili na mkate mmoja. Bei ni za mchezo.",budget:10000,products:[
 {id:"soap",label:"sabuni",icon:"🧼",price:1500},{id:"bread",label:"mikate",icon:"🍞",price:2000},{id:"milk",label:"maziwa",icon:"🥛",price:2500}],target:{soap:2,bread:1,milk:0},discount:0,reflection:"Mna sabuni? Bei ni shilingi ngapi? Naomba kulipa."},
 12:{title:"Kalenda yangu",scene:"classroom",mode:"calendar",intro:"Weka matukio kwenye kalenda ya mazoezi ya Machi 2027.",steps:[
 {prompt:"Siku ya kuzaliwa ni tarehe tano Machi.",expected:"5",result:"Siku ya kuzaliwa",event:"🎂"},
 {prompt:"Mkutano ni tarehe kumi na mbili Machi.",expected:"12",result:"Mkutano",event:"🤝"},
 {prompt:"Somo ni tarehe ishirini Machi.",expected:"20",result:"Somo",event:"📚"}],reflection:"Leo ni tarehe ngapi? Siku yako ya kuzaliwa ni lini?"}
});

Object.assign(A1_IMMERSIVE_SW,{
13:{title:"Saa yangu",scene:"classroom",mode:"clock",intro:"Weka saa kwa kutumia mikono ya saa. Saa moja asubuhi ni 07:00.",steps:[
 {prompt:"Saa mbili asubuhi",expected:"08:00",result:"08:00 · Saa mbili asubuhi"},
 {prompt:"Saa tatu na nusu asubuhi",expected:"09:30",result:"09:30 · Saa tatu na nusu"},
 {prompt:"Saa sita mchana",expected:"12:00",result:"12:00 · Saa sita mchana"}],reflection:"Mimi huamka saa moja asubuhi. Wewe huamka saa ngapi?"},
14:{title:"Tafuta vitu nyumbani",scene:"housing",mode:"room",intro:"Gusa kitu kilicho mahali panapotajwa.",objects:[item("chair","kiti","🪑"),item("keys","funguo ndani ya begi","🔑"),item("book","kitabu juu ya meza","📕"),item("bed","kitanda","🛏️")],steps:[
 {prompt:"Kiti kipo karibu na kitanda. Tafuta kiti.",expected:"chair",result:"Kiti kipo hapa."},
 {prompt:"Funguo zimo ndani ya begi. Tafuta funguo.",expected:"keys",result:"Funguo zimo ndani ya begi."},
 {prompt:"Kitabu kiko juu ya meza. Tafuta kitabu.",expected:"book",result:"Kitabu kiko juu ya meza."}],reflection:"Eleza mahali pa vitu vitatu nyumbani kwako."},
15:{title:"Ratiba ya Asha",scene:"housing",mode:"routine",intro:"Panga shughuli kutoka asubuhi hadi usiku.",steps:[
 pick("Kwanza, saa moja asubuhi Asha hufanya nini?","wake",[item("sleep","Hulala","🛏️"),item("wake","Huamka","🌅"),item("lunch","Hula chakula cha mchana","🍚")],"Asubuhi · Huamka"),
 pick("Kisha, kabla ya kwenda darasani.","wash",[item("wash","Huoga","🚿"),item("sleep","Hulala","🛏️")],"Asubuhi · Huoga"),
 pick("Mchana, saa saba.","lunch",[item("wake","Huamka","🌅"),item("lunch","Hula chakula cha mchana","🍚")],"Mchana · Hula"),
 pick("Mwishowe, usiku.","sleep",[item("sleep","Hulala","🛏️"),item("wake","Huamka","🌅")],"Usiku · Hulala")],reflection:"Kila siku mimi hu… Sasa hivi nina…"},
16:{title:"Wiki yangu",scene:"classroom",mode:"week",intro:"Weka miadi kwenye ratiba ya wiki.",steps:[
 {prompt:"Somo ni Jumatatu saa mbili asubuhi.",expected:"mon",result:"Somo · 08:00",event:"📚"},
 {prompt:"Mkutano ni Jumatano saa nne asubuhi.",expected:"wed",result:"Mkutano · 10:00",event:"🤝"},
 {prompt:"Mpira ni Jumamosi saa kumi jioni.",expected:"sat",result:"Mpira · 16:00",event:"⚽"}],reflection:"Unafanya nini Jumatatu? Unaanza saa ngapi?"},
17:{title:"Klabu ya burudani",scene:"friends",mode:"dialogue",intro:"Chagua shughuli zinazolingana na mapendeleo ya wahusika.",steps:[
 pick("Neema anapenda kuimba lakini hapendi mpira.","sing",[item("football","Mpira","⚽"),item("sing","Kuimba","🎤"),item("run","Kukimbia","🏃")],"Neema · Kuimba"),
 pick("Musa anapenda kusoma vitabu.","read",[item("read","Kusoma","📚"),item("dance","Kucheza muziki","💃")],"Musa · Kusoma"),
 pick("Unataka kumwuliza Neema kuhusu kuimba.","ask",[item("where","Unaishi wapi?","🏠"),item("ask","Unapenda kuimba?","🎤")],"Neema: Ndiyo, ninapenda kuimba.")],reflection:"Ninapenda… Sipendi… Je, unapenda…?"},
18:{title:"Njia ya sokoni",scene:"mobility",mode:"map",intro:"Fuata maelekezo kwenye ramani ya kubuni. Juu ni mbele.",steps:[
 {prompt:"Nenda moja kwa moja.",expected:"up",result:"Umefika kituoni."},
 {prompt:"Geuka kulia, kuelekea sokoni.",expected:"right",result:"Umefika sokoni."},
 {prompt:"Nenda moja kwa moja hadi benki.",expected:"up",result:"Umefika benki!"}],reflection:"Soko liko wapi? Nenda moja kwa moja, kisha geuka kulia."},
19:{title:"Safari ya mjini",scene:"mobility",mode:"journey",intro:"Panga safari ya kubuni kutoka nyumbani hadi mjini.",steps:[
 pick("Unaenda kituoni kwa miguu.","walk",[item("plane","Kwa ndege","✈️"),item("walk","Kwa miguu","🚶")],"Nyumbani → Kituoni"),
 pick("Basi linaenda mjini. Chagua usafiri.","bus",[item("bus","Kwa basi","🚌"),item("boat","Kwa mashua","⛵")],"Kituoni → Mjini"),
 pick("Uliza kama basi linaenda sokoni.","ask",[item("ask","Basi hili linaenda sokoni?","💬"),item("wrong","Una umri gani?","💬")],"Mhudumu: Ndiyo, linaenda sokoni.")],reflection:"Ninatoka… Ninakwenda… Ninasafiri kwa…"},
20:{title:"Mazungumzo hospitalini",scene:"clinic",mode:"dialogue",intro:"Zoezi la lugha tu. Zungumza na daktari wa kubuni.",steps:[
 pick("Daktari: Unajisikiaje? Eleza kuwa unaumwa.","sick",[item("happy","Ninafurahi.","😊"),item("sick","Ninaumwa.","🤒")],"Daktari: Pole."),
 pick("Una maumivu ya kichwa. Eleza.","head",[item("leg","Mguu unauma.","🦵"),item("head","Kichwa kinauma.","🤕")],"Daktari: Nimeelewa."),
 pick("Omba kuonana na daktari kwa heshima.","request",[item("request","Naomba kuonana na daktari, tafadhali.","💬"),item("wrong","Naomba menyu.","📋")],"Mhudumu: Karibu.")],reflection:"Eleza dalili za kubuni kwa sentensi rahisi. Huu si ushauri wa matibabu."}
});
