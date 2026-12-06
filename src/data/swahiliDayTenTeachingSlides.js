import { SWAHILI_MUSIC_TRACKS } from "./swahiliMusicTracks.js";

// Adapted from Dr. Ruth’s “Kununua vitu sokoni” handout.
export const SWAHILI_DAY_TEN_ADMIN_LESSON = Object.freeze({
  "id": "swahili-day-10",
  "course": "SWAHILI",
  "language": "Kiswahili",
  "day": "Day 10",
  "dayNumber": 10,
  "teacherLectureVideoId": "xLN5QX669JA",
  "title": "Somo la 10 · Sokoni",
  "topic": "Sokoni",
  "objective": "Kuweza kupatana bei na kununua matunda, mboga na vyakula.",
  "stages": [
    {
      "id": "intro",
      "type": "intro",
      "kicker": "Utangulizi · Introduction",
      "title": "Somo la 10 · Sokoni",
      "heading": "Matunda · Mboga · Kupatana bei",
      "content": "Uliza bidhaa na bei.\nNunua kwa idadi, mafungu au kilo.\nOmba punguzo kwa adabu.",
      "english": "Ask what is available, buy produce and negotiate a price.",
      "notes": "Show real or pictured produce. Ask learners to name the items they recognise."
    },
    {
      "id": "ai-video",
      "type": "teacher-lecture",
      "kicker": "Video ya somo · AI",
      "title": "Video ya AI · Sokoni",
      "videoId": "xLN5QX669JA",
      "content": "Tazama video. Sikiliza jinsi ya kuuliza bei na kuomba bidhaa sokoni.",
      "english": "Watch the AI lesson video. Listen for how to ask prices and request items at the market."
    },
    {
      "id": "grammar",
      "type": "grammar",
      "kicker": "Sarufi · Grammar",
      "title": "Namba, ngeli ya Ji-/Ma- na kuomba kwa adabu",
      "details": [
        {
          "title": "Namba 100–10,000",
          "rule": "Use mia for hundreds and elfu for thousands. Join the parts of the amount with na.",
          "body": "mia moja · mia tano · elfu moja · elfu kumi\nshilingi elfu tatu na mia tatu na hamsini\nshilingi elfu tatu na mia mbili",
          "english": "100 · 500 · 1,000 · 10,000 · 3,350 shillings · 3,200 shillings",
          "question": "Unasemaje 3,200 kwa Kiswahili?",
          "answer": "Elfu tatu na mia mbili."
        },
        {
          "title": "Ngeli ya Ji-/Ma- · Noun agreement",
          "rule": "Many singular nouns have no visible ji- prefix. The plural usually starts with ma-. In the present tense, use li- with a singular subject and ya- with a plural subject.",
          "body": "Chungwa kubwa linagharimu shilingi hamsini.\nMachungwa makubwa yanagharimu shilingi hamsini kila moja.\nsoko → masoko · parachichi → maparachichi · limau → malimau",
          "english": "A large orange costs 50 shillings. · Large oranges cost 50 shillings each. · market(s) · avocado(s) · lemon(s)",
          "question": "Jaza pengo: Machungwa __nagharimu shilingi hamsini kila moja.",
          "answer": "ya- → yanagharimu."
        },
        {
          "title": "Vipimo na idadi · Units and quantities",
          "rule": "Use quantities that fit the product. Match agreeing numbers to the noun: fungu moja, mafungu mawili, mafungu manne. Kilo uses moja. With a ki-class measure, use kichane kimoja cha ….",
          "body": "mafungu manne ya mchicha\nkilo moja ya karoti\nkichane kimoja cha ndizi",
          "english": "four bundles of mchicha (amaranth greens) · one kilo of carrots · one bunch of bananas",
          "question": "Unasemaje ‘two bundles of onions’?",
          "answer": "Mafungu mawili ya vitunguu."
        },
        {
          "title": "Kuna, pana, mna · Talking about what is there",
          "rule": "Use kuna for general presence, pana for presence at a particular spot, and locative mna for presence inside. In a direct question to sellers, Mna …? can also mean ‘Do you have …?’",
          "body": "Sokoni kuna matunda na mboga.\nHapa pana machungwa.\nKikapuni mna malimau.\nMna maparachichi?",
          "english": "There are fruits and vegetables at the market. · There are oranges here at this spot. · There are lemons inside the basket. · Do you have avocados?",
          "question": "Jaza pengo: Kikapuni ___ malimau.",
          "answer": "mna"
        },
        {
          "title": "Kuomba na kupatana bei · Requesting and bargaining",
          "rule": "Use naomba for a polite request. Ask the unit price or total, then use tafadhali to soften a request for a lower price.",
          "body": "Naomba maparachichi manane, tafadhali.\nJumla ni shilingi ngapi?\nNi ghali sana. Unaweza kupunguza bei kidogo, tafadhali?",
          "english": "I’d like eight avocados, please. · How much is the total? · It’s very expensive. Could you lower the price a little, please?",
          "question": "Omba punguzo kwa adabu.",
          "answer": "Unaweza kupunguza bei kidogo, tafadhali?"
        }
      ],
      "notes": "Read each example aloud. Let learners try the question before revealing the answer."
    },
    {
      "id": "vocabulary",
      "type": "reading",
      "kicker": "Msamiati · Vocabulary",
      "title": "Bidhaa sokoni",
      "content": "chungwa → machungwa · orange(s)\nparachichi → maparachichi · avocado(s)\nlimau → malimau · lemon(s)\nfungu → mafungu · bundle(s)\nkichane → vichane · bunch(es)\nmchicha · amaranth greens\nkaroti · carrots\nvitunguu · onions",
      "prompt": "Toa wingi wa parachichi na fungu.",
      "answer": "Maparachichi na mafungu."
    },
    {
      "id": "music",
      "type": "music",
      "kicker": "Muziki · Music",
      "title": "Leo Tunaenda Sokoni",
      "audio": SWAHILI_MUSIC_TRACKS.find(track => track.id === "swahili-a1-day-10"),
      "questions": [
        {
          "section": "A. Majibu mafupi · Short Answers",
          "prompt": "Watu wanaenda wapi kununua bidhaa katika wimbo?",
          "english": "Where do the people go to buy products in the song?",
          "answer": "Watu wanaenda sokoni."
        },
        {
          "section": "A. Majibu mafupi · Short Answers",
          "prompt": "Nani anauza na nani ananunua?",
          "english": "Who sells and who buys?",
          "answer": "Muuzaji anauza na mnunuzi ananunua."
        },
        {
          "section": "A. Majibu mafupi · Short Answers",
          "prompt": "Taja bidhaa nne ambazo mnunuzi anaomba.",
          "english": "Mention four products requested by the customer.",
          "answer": "Mnunuzi anaomba embe, machungwa, mayai na mapapai."
        },
        {
          "section": "A. Majibu mafupi · Short Answers",
          "prompt": "Panga hatua hizi kwa mpangilio sahihi.",
          "english": "Arrange these steps in the correct order.",
          "instructions": ["Kulipa", "Kusalimiana", "Kuuliza jumla", "Kuomba bidhaa", "Kujadiliana kuhusu bei", "Kuaga"],
          "answer": "Kusalimiana → Kuomba bidhaa → Kuuliza jumla → Kujadiliana kuhusu bei → Kulipa → Kuaga."
        },
        {
          "section": "B. Kuzungumza · Speaking Practice",
          "prompt": "Muuzaji anasema nini ili kumkaribisha na kumsaidia mteja?",
          "english": "What does the seller say to welcome and assist the customer?",
          "answer": "Muuzaji anasema: “Karibu, mteja wangu. Nikusaidie nini?”"
        },
        {
          "section": "C. Kazi ya jozi · Pair Work",
          "prompt": "Tengenezeni mazungumzo mafupi kati ya mnunuzi na muuzaji.",
          "english": "Create a short conversation between a customer and a seller.",
          "instructions": ["Salamu", "Kuomba bidhaa", "Kuuliza bei", "Kujadiliana kuhusu bei", "Kulipa na kuaga"],
          "answer": "Muuzaji: Habari yako? Karibu, mteja wangu.\nMnunuzi: Nzuri, asante. Naomba maembe mawili na machungwa matatu.\nMuuzaji: Sawa. Ni shilingi elfu nne.\nMnunuzi: Ni ghali sana. Tafadhali, punguza bei.\nMuuzaji: Sawa. Lipa shilingi elfu tatu.\nMnunuzi: Asante sana.\nMuuzaji: Karibu tena siku nyingine."
        }
      ]
    },
    {
      "id": "radio",
      "type": "radio-questions",
      "radioVideoId": "4_ygEiW5QjI",
      "kicker": "Kusikiliza · Falowen Radio",
      "title": "Falowen Radio · Sokoni",
      "content": "Fanyeni mazoezi kwa jozi. Mnunuzi anauliza bei ya machungwa. Muuzaji anataja bei. Mnunuzi anaomba punguzo.",
      "prompt": "Unaombaje punguzo kwa adabu?",
      "answer": "Unaweza kupunguza bei kidogo, tafadhali?"
    },
    {
      "id": "radio-order",
      "type": "radio-questions",
      "kicker": "Falowen Radio · A. Kazi ya Mwanafunzi Binafsi",
      "title": "1 · Panga hatua za kununua sokoni",
      "english": "Individual work · Arrange the five steps in the correct order.",
      "content": "Panga hatua hizi kwa mpangilio sahihi:\n\nKuuliza bei\n\nKusalimiana\n\nKuaga\n\nKuomba bidhaa\n\nKulipa",
      "prompt": "Onyesha mfano wa jibu",
      "answer": "Kusalimiana → Kuomba bidhaa → Kuuliza bei → Kulipa → Kuaga.",
      "radioUrl": "https://www.youtube.com/watch?v=4_ygEiW5QjI"
    },
    {
      "id": "radio-products",
      "type": "radio-questions",
      "kicker": "Falowen Radio · A. Kazi ya Mwanafunzi Binafsi",
      "title": "2 · Tatu anataka kununua nini?",
      "english": "Individual work · Name three products that Tatu wants to buy.",
      "content": "Tatu anataka kununua bidhaa gani sokoni? Taja bidhaa tatu.",
      "prompt": "Onyesha mfano wa jibu",
      "answer": "Mfano wa jibu: Tatu anataka kununua maembe, machungwa na mapapai.",
      "radioUrl": "https://www.youtube.com/watch?v=4_ygEiW5QjI"
    },
    {
      "id": "radio-match",
      "type": "radio-questions",
      "kicker": "Falowen Radio · A. Kazi ya Mwanafunzi Binafsi",
      "title": "3 · Unganisha sentensi na kazi yake",
      "english": "Individual work · Match each sentence to its purpose.",
      "content": "A. Habari yako?\n\nB. Naomba maembe mawili.\n\nC. Jumla ni shilingi ngapi?\n\nD. Tafadhali, punguza bei.\n\n1. Kuuliza bei\n\n2. Kujadiliana kuhusu bei\n\n3. Kusalimia\n\n4. Kuomba bidhaa",
      "prompt": "Onyesha mfano wa jibu",
      "answer": "A–3, B–4, C–1, D–2.",
      "radioUrl": "https://www.youtube.com/watch?v=4_ygEiW5QjI"
    },
    {
      "id": "radio-bargain",
      "type": "radio-questions",
      "kicker": "Falowen Radio · A. Kazi ya Mwanafunzi Binafsi",
      "title": "4 · Omba punguzo kwa heshima",
      "english": "Individual work · The price is 5,000 shillings. Ask politely for a lower price.",
      "content": "Bei ni shilingi 5,000, lakini unaona ni ghali. Utasemaje kwa heshima?",
      "prompt": "Onyesha mfano wa jibu",
      "answer": "Mfano wa jibu: He! Ni ghali sana. Tafadhali, punguza bei. Ninaweza kulipa shilingi 4,000?",
      "radioUrl": "https://www.youtube.com/watch?v=4_ygEiW5QjI"
    },
    {
      "id": "radio-roleplay",
      "type": "radio-questions",
      "kicker": "Falowen Radio · B. Kazi ya Vikundi",
      "title": "5 · Igizeni mazungumzo ya sokoni",
      "english": "Group work · One seller and one buyer. Start with greetings, buy three products, negotiate, pay, thank and say goodbye.",
      "content": "Mwanafunzi mmoja awe muuzaji; mwingine awe mnunuzi.\n\nAnzeni kwa salamu. Ombeni bidhaa tatu. Ulizeni bei na mjadiliane kuhusu bei. Malizieni kwa kulipa, kushukuru na kuagana.\n\nManeno: Habari yako? · Karibu, mteja wangu. · Nikusaidie nini? · Naomba… · Ni shilingi ngapi? · Tafadhali, punguza bei. · Asante sana. · Karibu tena.",
      "prompt": "Onyesha mfano wa jibu",
      "answer": "Mfano: Muuzaji: Habari yako? Karibu, mteja wangu. Nikusaidie nini? Mnunuzi: Nzuri, asante. Naomba maembe mawili, machungwa matatu na papai moja. Ni shilingi ngapi? Muuzaji: Shilingi 5,000. Mnunuzi: Tafadhali, punguza bei. Muuzaji: Sawa, shilingi 4,500. Mnunuzi: Haya, asante sana. Muuzaji: Karibu tena.",
      "radioUrl": "https://www.youtube.com/watch?v=4_ygEiW5QjI"
    },
    {
      "id": "radio-shopping-list",
      "type": "radio-questions",
      "kicker": "Falowen Radio · B. Kazi ya Vikundi",
      "title": "6 · Orodha ya manunuzi ya kikundi",
      "english": "Group work · Choose five products, quantities, prices and total. Present the group's shopping list.",
      "content": "Tengenezeni orodha ya manunuzi ya kikundi. Chagueni bidhaa tano za kununua sokoni. Andikeni idadi, bei na jumla ya gharama. Kisha mwanafunzi mmoja awasilishe orodha ya kikundi.",
      "prompt": "Onyesha mfano wa jibu",
      "answer": "Mfano wa uwasilishaji: Tutanunua maembe mawili, machungwa matatu na mapapai mawili. Jumla ni shilingi 8,000. (Huu ni mfano; orodha ya vikundi iwe na bidhaa tano na bei zinazolingana.)",
      "radioUrl": "https://www.youtube.com/watch?v=4_ygEiW5QjI"
    },
    {
      "id": "listening",
      "type": "teacher-listening",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-10?view=hoeren",
      "kicker": "Kusikiliza · Teacher-led listening",
      "title": "Sikiliza bei na punguzo",
      "content": "Sikiliza mwalimu mara mbili. Jibu maswali matano.",
      "teacherScript": true,
      "comprehension": [{"prompt":"Mnunuzi anataka machungwa mangapi?","answer":"Machungwa makubwa ishirini."},{"prompt":"Anataka maparachichi mangapi?","answer":"Maparachichi manane."},{"prompt":"Jumla ya kwanza ni shilingi ngapi?","answer":"Shilingi 3,350."},{"prompt":"Muuzaji anapunguza bei kwa shilingi ngapi?","answer":"Shilingi 150."},{"prompt":"Mnunuzi analipa shilingi ngapi?","answer":"Shilingi 3,200."}],
      "english": "Teacher-led practice: open the script below and read it twice. The separate recorded Campus exercise uses different questions.",
      
      "notes": "Read this aloud before opening the model dialogue.\nMuuzaji: Habari za leo? Karibu. Nikusaidie nini?\nMnunuzi: Naomba machungwa makubwa ishirini, maparachichi manane, malimau matano, mafungu manne ya mchicha, mafungu mawili madogo ya vitunguu, kilo moja ya karoti na kichane kimoja cha ndizi.\nMnunuzi: Jumla ni shilingi ngapi?\nMuuzaji: Jumla ni shilingi elfu tatu na mia tatu na hamsini.\nMnunuzi: Ni ghali sana. Unaweza kupunguza bei kidogo, tafadhali?\nMuuzaji: Sawa. Nitapunguza shilingi mia moja na hamsini. Lipa shilingi elfu tatu na mia mbili.\nMnunuzi: Asante sana.\nMuuzaji: Karibu tena."
    },
    {
      "id": "reading",
      "type": "reading",
      "kicker": "Kusoma · Reading",
      "title": "Amina na Zawadi sokoni",
      "priceListLabel": "Orodha ya bei · Separate role-play prices",
      "readingInstruction": "Jibu maswali yafuatayo kwa sentensi kamili.",
      "priceList": "machungwa makubwa — 50 TSh\nmaparachichi — 150 TSh\nmalimau — 10 TSh\nmafungu ya mchicha — 100 TSh\nmafungu madogo ya vitunguu — 50 TSh\nkilo ya karoti — 100 TSh\nkichane cha ndizi — 500 TSh",
      "content": "Siku ya Jumamosi, Amina na dada yake Zawadi walikwenda sokoni. Walikuwa na shilingi elfu moja. Sokoni kulikuwa na maduka makubwa na maduka madogo. Pia, kulikuwa na matunda mengi na maua mazuri.\n\nAmina alimsalimia muuzaji na kumuuliza bei ya matunda. Alinunua embe kubwa moja, maembe madogo mawili, machungwa matatu na mapapai manne. Bei ya matunda yote ilikuwa shilingi mia nne.\n\nZawadi alikwenda katika duka dogo. Alitaka kununua mayai matano, madafu sita na matofaa saba mekundu. Muuzaji pia alikuwa na mananasi manane na maembe tisa mabichi.\n\nBei ya bidhaa za Zawadi ilikuwa shilingi mia saba. Zawadi aliona kuwa bei ilikuwa kubwa. Alimuomba muuzaji apunguze bei. Muuzaji alikubali na kumuuzia bidhaa kwa shilingi mia tano.\n\nAmina na Zawadi walilipa shilingi mia tisa. Muuzaji aliwapa chenji ya shilingi mia moja. Walimshukuru muuzaji na kumuaga. Walirudi nyumbani na manunuzi yao. Ilikuwa siku nzuri sana.",
      "english": "Read the passage and answer in complete sentences.",
      "prompt": "Amina na Zawadi walikwenda sokoni siku gani?",
      "answer": "Amina na Zawadi walikwenda sokoni siku ya Jumamosi.",
      "notes": "The price list is for the separate role-play, not the reading passage."
    },
    {
      "id": "dialogue",
      "type": "dialogue",
      "kicker": "Kuzungumza · Model dialogue",
      "title": "Muuzaji na mnunuzi",
      "content": "Muuzaji: Habari za leo? Karibu. Nikusaidie nini?\nMnunuzi: Naomba machungwa makubwa ishirini, maparachichi manane, malimau matano, mafungu manne ya mchicha, mafungu mawili madogo ya vitunguu, kilo moja ya karoti na kichane kimoja cha ndizi.\nMnunuzi: Jumla ni shilingi ngapi?\nMuuzaji: Jumla ni shilingi elfu tatu na mia tatu na hamsini.\nMnunuzi: Ni ghali sana. Unaweza kupunguza bei kidogo, tafadhali?\nMuuzaji: Sawa. Nitapunguza shilingi mia moja na hamsini. Lipa shilingi elfu tatu na mia mbili.\nMnunuzi: Asante sana.\nMuuzaji: Karibu tena.",
      "english": "Read in pairs and switch roles. Listen for the quantities, original total and final price.",
      "comprehension": [{"prompt":"Mnunuzi anataka machungwa mangapi?","answer":"Machungwa makubwa ishirini."},{"prompt":"Anataka maparachichi mangapi?","answer":"Maparachichi manane."},{"prompt":"Jumla ya kwanza ni shilingi ngapi?","answer":"Shilingi 3,350."},{"prompt":"Muuzaji anapunguza bei kwa shilingi ngapi?","answer":"Shilingi 150."},{"prompt":"Mnunuzi analipa shilingi ngapi?","answer":"Shilingi 3,200."}]
    },
    {
      "id": "scenario",
      "type": "scenario",
      "kicker": "Kuzungumza · Scenario",
      "title": "Nunua sokoni",
      "content": "Mnunuzi: Uliza kama kuna malimau na karoti.\nOmba malimau matano na kilo moja ya karoti.\nUliza jumla na omba punguzo.\nMuuzaji: Tumia bei za darasani na pendekeza bei ya mwisho.",
      "english": "Work in pairs. The buyer asks about stock and negotiates. The seller quotes the items, gives the total and decides whether to reduce the price.",
      "prompt": "Jumla ni shilingi ngapi kabla ya punguzo?",
      "answer": "5 × 10 + 100 = shilingi 150."
    },
    {
      "id": "writing",
      "type": "writing",
      "kicker": "Kuandika · Writing",
      "title": "Andika mazungumzo mafupi",
      "content": "Uliza kama kuna maparachichi.\nOmba maparachichi manane na kichane kimoja cha ndizi.\nUliza jumla na omba punguzo.",
      "prompt": "Onyesha mfano.",
      "answer": "Mnunuzi: Mna maparachichi? Muuzaji: Ndiyo. Mnunuzi: Naomba maparachichi manane na kichane kimoja cha ndizi. Jumla ni shilingi ngapi? Muuzaji: Shilingi elfu moja na mia saba. Mnunuzi: Unaweza kupunguza bei kidogo, tafadhali? Muuzaji: Sawa, lipa shilingi elfu moja na mia sita."
    },
    {
      "id": "presentation",
      "type": "presentation",
      "kicker": "Uwasilishaji · Class presentation",
      "title": "Onyesha jinsi unavyonunua sokoni",
      "content": "Salimiana.\nUliza bidhaa na bei.\nTaja idadi au kipimo.\nPatana bei na mshukuru muuzaji.",
      "english": "Present the market role-play. Classmates listen for the quantity, total and final price."
    }
  ]
});
