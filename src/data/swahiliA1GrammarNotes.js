// Shared Kiswahili A1 grammar contract. Keep byte-identical in Campus and Admin.
// The same rules, models, English translations and ungraded checks appear in both learning surfaces.
export const A1_GRAMMAR_NOTES = Object.freeze({
  "1": [
    {
      "title": "Vokali tano",
      "rule": "Each of the five vowels has a clear, stable sound. Keep the vowel in kiti short and steady.",
      "body": "A — mama\nE — wewe\nI — kiti\nO — mtoto\nU — kuku",
      "english": "mother · you · chair · child · chicken",
      "question": "Which vowel is in both syllables of kiti?",
      "answer": "I — ki-ti."
    },
    {
      "title": "Silabi za B",
      "rule": "Join b with each vowel to make a syllable. Give each syllable one beat.",
      "body": "ba · be · bi · bo · bu",
      "english": "b + a = ba; b + e = be.",
      "question": "Combine b and i.",
      "answer": "bi"
    },
    {
      "title": "Silabi za CH",
      "rule": "CH represents one consonant sound. Pronounce it together with the following vowel.",
      "body": "cha · che · chi · cho · chu",
      "english": "Read each syllable in one beat.",
      "question": "Combine ch and u.",
      "answer": "chu"
    },
    {
      "title": "Silabi za L",
      "rule": "Keep the consonant l and the following vowel together in one syllable.",
      "body": "la · le · li · lo · lu",
      "english": "l + e = le.",
      "question": "Combine l and e.",
      "answer": "le"
    },
    {
      "title": "Miunganiko",
      "rule": "Read ch in chai, sh in shule and ny in nyanya together. In ng’ombe, ng’ represents the final sound in English ‘sing’. Distinguish ng/ng’, s/sh and t/th.",
      "body": "ch — chai\ndh — dhahabu\ngh — gharama\nng’ — ng’ombe\nny — nyanya\nsh — shule\nth — thelathini",
      "english": "tea · gold · cost · cow · tomato · school · thirty",
      "question": "Which two letters start shule?",
      "answer": "sh"
    },
    {
      "title": "Mkazo",
      "rule": "Stress usually falls on the second-to-last syllable. Capital letters indicate the stressed syllable.",
      "body": "MA-ma · ra-FI-ki · mwa-LI-mu · cha-KU-la · Ki-swa-HI-li",
      "english": "mother · friend · teacher · food · Kiswahili",
      "question": "Which syllable is stressed in chakula?",
      "answer": "cha-KU-la"
    },
    {
      "title": "Sentensi za utambulisho · ni",
      "rule": "Ni links a person or object to its identity. It does not change with the subject.",
      "body": "Mimi ni mwanafunzi.\nHuyu ni mama.\nHiki ni kiti.",
      "english": "I am a student.\nThis is a mother.\nThis is a chair.",
      "question": "Complete: Mimi ___ mwanafunzi.",
      "answer": "Mimi ni mwanafunzi."
    },
    {
      "title": "Huyu na hiki · This",
      "rule": "Use huyu for a person and hiki for a ki-class object, such as kiti. The demonstrative agrees with the noun.",
      "body": "Huyu ni mtoto.\nHiki ni kiti.",
      "english": "This is a child.\nThis is a chair.",
      "question": "Introduce a child.",
      "answer": "Huyu ni mtoto."
    },
    {
      "title": "Ana · Has",
      "rule": "Ana is the third-person form of kuwa na (to have); nina means I have and una means you have.",
      "body": "Mama ana mtoto.\nNina kiti.",
      "english": "The mother has a child.\nI have a chair.",
      "question": "Say: I have a chair.",
      "answer": "Nina kiti."
    }
  ],
  "2": [
    {
      "title": "Salamu za wakati · Time-based greetings",
      "rule": "Use Habari za asubuhi? in the morning, Habari za mchana? in the afternoon and Habari za jioni? in the evening. A reply can be Nzuri, Salama or Njema. Use Habari yako? for one person and Habari zenu? for a group.",
      "body": "Habari za asubuhi? — Njema sana!\nHabari za mchana? — Salama!\nHabari za jioni? — Nzuri sana!\nHabari yako? · Habari zenu?",
      "english": "Good morning? — Very well! · Good afternoon? — Fine! · Good evening? — Very well! · How are you? (one person / several).",
      "question": "Unasemaje ‘Good afternoon?’",
      "answer": "Habari za mchana?"
    },
    {
      "title": "Salamu za heshima · Respectful greetings",
      "rule": "Use Shikamoo for an older person or someone you address respectfully. The respectful reply is Marahaba.",
      "body": "Shikamoo mama! — Marahaba!\nShikamoo mwalimu! — Marahaba!",
      "english": "Respectful greeting to mother/teacher — respectful reply.",
      "question": "Mtu akisema Shikamoo, unajibu nini?",
      "answer": "Marahaba!"
    },
    {
      "title": "Salamu za kawaida · Everyday greetings",
      "rule": "Hujambo? addresses one person; Hamjambo? addresses more than one person. Friends may also use Mambo?, Vipi?, Sasa? or Niaje? Use Kwa heri when leaving.",
      "body": "Hujambo? — Sijambo!\nHamjambo? — Hatujambo!\nMambo? — Poa!\nVipi? — Safi!\nKwa heri! — Kwa heri!",
      "english": "How are you? — I’m fine! · How are you all? — We’re fine! · What’s up? — Cool! · Goodbye!",
      "question": "Jibu la Hamjambo? ni lipi?",
      "answer": "Hatujambo!"
    },
    {
      "title": "Viwakilishi vya nafsi · Personal pronouns",
      "rule": "Mimi, wewe, yeye, sisi, ninyi and wao mean I, you (singular), he/she, we, you (plural) and they. In simple identity statements ni means am/is/are; si expresses not.",
      "body": "Mimi ni mwanafunzi.\nWewe ni mwalimu.\nYeye ni daktari.\nSisi ni wanafunzi. Ninyi ni walimu. Wao ni marafiki.\nMimi si mwalimu.",
      "english": "I am a student.\nYou are a teacher.\nHe or she is a doctor.\nWe are students. You (plural) are teachers. They are friends.\nI am not a teacher.",
      "question": "Jaza pengo: Sisi ___ wanafunzi.",
      "answer": "ni"
    },
    {
      "title": "Kujitambulisha · Introducing yourself",
      "rule": "Ask Unaitwa nani? to learn someone's name, and Unatoka wapi? to ask where they come from. The present-tense subject prefix ni- means I and u- means you (singular): ninaitwa / unaitwa; ninatoka / unatoka.",
      "body": "Jina langu ni Amina.\nUnaitwa nani? — Ninaitwa Juma.\nUnatoka wapi? — Ninatoka Tanzania.",
      "english": "My name is Amina.\nWhat is your name? — My name is Juma.\nWhere are you from? — I come from Tanzania.",
      "question": "Uliza mwenzako jina lake.",
      "answer": "Unaitwa nani?"
    }
  ],
  "3": [
    {
      "title": "Vitenzi vya kupika · Cooking actions",
      "rule": "Many Kiswahili cooking verbs begin with ku- in the infinitive. For a regular one-person command, remove ku-: kuosha → osha; kukata → kata; kupika → pika; kuongeza → ongeza. Say tafadhali for a polite instruction. For a regular command to several people, change the final -a to -eni: kata → kateni.",
      "body": "Osha mchele, tafadhali.\nKata vitunguu.\nOngeza tui la nazi.\nKoroga ugali polepole.",
      "english": "Wash the rice, please.\nCut the onions.\nAdd coconut milk.\nStir the ugali slowly.",
      "question": "Give a command from kuchemsha.",
      "answer": "Chemsha maji."
    },
    {
      "title": "Wakati uliopo · Subject prefixes",
      "rule": "Subject prefix + na + verb stem. ni- = I; u- = you; a- = he/she; tu- = we; wa- = they.",
      "body": "Ninapika wali.\nTunachemsha maji.\nWanakata vitunguu.",
      "english": "I am cooking rice.\nWe are boiling water.\nThey are cutting onions.",
      "question": "Change Ninapika wali to we.",
      "answer": "Tunapika wali."
    },
    {
      "title": "Viungo na mahitaji · Ingredients and needs",
      "rule": "Ask Unahitaji nini? for what someone needs, and answer Tunahitaji … for we need. For ugali, use unga wa mahindi (maize flour) and maji (water). For coconut rice, use tui la nazi (coconut milk).",
      "body": "Unahitaji nini kwa ugali?\nTunahitaji unga wa mahindi na maji.\nMaji ya moto ni muhimu.\nWali wa nazi hutumia tui la nazi.",
      "english": "What do you need for ugali?\nWe need maize flour and water.\nHot water is important.\nCoconut rice uses coconut milk.",
      "question": "Ask what the group needs.",
      "answer": "Tunahitaji nini?"
    },
    {
      "title": "Mpangilio wa mapishi · Ordering recipe steps",
      "rule": "Kwanza means first; kisha and halafu mean then; baadaye means later; mwishowe means finally. Use these words to explain cooking in a clear order.",
      "body": "Kwanza, chemsha maji.\nKisha, tia unga polepole.\nHalafu, koroga ugali.\nMwishowe, pakua chakula.",
      "english": "First, boil the water.\nThen, add flour slowly.\nThen, stir the ugali.\nFinally, serve the food.",
      "question": "Link osha and kata into two ordered instructions.",
      "answer": "Kwanza, osha nyanya. Kisha, kata nyanya."
    },
    {
      "title": "Kupenda na kueleza ladha · Preferences and taste",
      "rule": "Use Ninapenda … for I like …, Unapenda …? to ask someone what they like, and Chakula hiki ni kitamu for this food is delicious. Unajua kupika …? asks whether someone knows how to cook.",
      "body": "Ninapenda ugali na maharage.\nUnajua kupika ugali?\nNdiyo, najua kupika vizuri.\nChakula hiki ni kitamu sana!",
      "english": "I like ugali and beans.\nDo you know how to cook ugali?\nYes, I know how to cook well.\nThis food is very delicious!",
      "question": "Say: I like ugali and beans.",
      "answer": "Ninapenda ugali na maharage."
    }
  ],
  "4": [
    {
      "title": "Kutoka na kukaa · Origin and residence",
      "rule": "Use -toka for origin and -kaa/-ishi for residence. Subject prefix + na + verb stem.",
      "body": "Ninatoka Ghana.\nAnaishi Tanzania.\nTunatoka Kenya.",
      "english": "I come from Ghana.\nHe/she lives in Tanzania.\nWe come from Kenya.",
      "question": "Ask where your partner comes from.",
      "answer": "Unatoka wapi?"
    },
    {
      "title": "Utaifa · Person and people",
      "rule": "Many nationalities use M- for one person and Wa- for several. Learn the nationality form with each country.",
      "body": "Mtanzania → Watanzania\nMkenya → Wakenya\nMjerumani → Wajerumani",
      "english": "Tanzanian → Tanzanians\nKenyan → Kenyans\nGerman person → German people",
      "question": "Plural of Mkenya?",
      "answer": "Wakenya."
    },
    {
      "title": "Lugha · Ki- forms",
      "rule": "Many language names start with Ki-, but their stems vary: learn the actual names rather than mechanically adding a prefix to every country.",
      "body": "Kiswahili\nKiingereza\nKijerumani",
      "english": "Swahili\nEnglish\nGerman",
      "question": "Say: I speak English and Swahili.",
      "answer": "Ninasema Kiingereza na Kiswahili."
    },
    {
      "title": "Maswali · nani, wapi, gani",
      "rule": "Nani asks who; wapi where; gani which/what following a noun. Use kidogo to mean a little.",
      "body": "Unaitwa nani?\nUnatoka nchi gani?\nUnasema lugha gani?",
      "english": "What is your name?\nWhich country do you come from?\nWhich language do you speak?",
      "question": "Ask which language someone speaks.",
      "answer": "Unasema lugha gani?"
    }
  ],
  "5": [
    {
      "title": "Huyu ni / Hawa ni · Introduce people",
      "rule": "Use huyu ni for one person and hawa ni for more than one. Ni stays the same. Use anaitwa to add one person’s name.",
      "body": "Huyu ni dada yangu.\nAnaitwa Amina.\nHawa ni wazazi wangu.",
      "english": "This is my sister.\nHer name is Amina.\nThese are my parents.",
      "question": "How do you say ‘These are my parents’?",
      "answer": "Hawa ni wazazi wangu."
    },
    {
      "title": "Yangu / yetu / yake · Say whose",
      "rule": "Put the possessive after the family noun. The ending -angu means ‘my’, while the first part changes with noun-class agreement. Learn the whole phrase. Use -ako for your, -ake for his/her and -etu for our.",
      "body": "mama yangu\nmke wangu\nwatoto wangu\nwazazi wangu",
      "english": "my mother\nmy wife\nmy children\nmy parents",
      "question": "Which phrase means ‘our parents’?",
      "answer": "wazazi wetu"
    },
    {
      "title": "Nina / Una / Ana · Talk about siblings",
      "rule": "Nina means ‘I have’, una means ‘you have’, and ana means ‘he or she has’. For negatives, use sina (I do not have), huna (you do not have) or hana (he/she does not have). Put the number after the noun. Compare mmoja and wawili in these phrases. Use agreeing numerals with people.",
      "body": "Nina kaka mmoja.\nNina dada wawili.\nAna watoto wawili.\nUna ndugu wangapi?\nSina kaka.",
      "english": "I have one brother.\nI have two sisters.\nHe or she has two children.\nHow many siblings do you have?\nI have no brother.",
      "question": "Which sentence says ‘She has two sisters’?",
      "answer": "Ana dada wawili."
    },
    {
      "title": "Anaitwa / Anafanya · Ask for details",
      "rule": "Use Anaitwa nani? to ask a person's name and Anafanya kazi gani? to ask what they do. Both questions use a- for a third person.",
      "body": "Anaitwa Mariam.\nYeye ni mwalimu.",
      "english": "Her name is Mariam.\nShe is a teacher.",
      "question": "Which question asks what someone does for work?",
      "answer": "Anafanya kazi gani?"
    },
    {
      "title": "Wakati uliopo · Describe your family",
      "rule": "For these regular present forms, use a subject prefix + -na- + the verb stem. A- refers to one person and wa- to several people. Ask wapi? for a place.",
      "body": "A-na-ishi Arusha.\nWa-na-ishi Arusha.\nWatoto wangu wanasoma shule ya msingi.\nWazazi wako wanaishi wapi?",
      "english": "He or she lives in Arusha.\nThey live in Arusha.\nMy children go to primary school.\nWhere do your parents live?",
      "question": "Which sentence means ‘My parents live in Arusha’?",
      "answer": "Wazazi wangu wanaishi Arusha."
    }
  ],
  "6": [
    {
      "title": "1 · Kuomba kwa adabu · Polite requests",
      "body": "Naomba wali na samaki, tafadhali.\nNaomba maji.\nNaomba bili, tafadhali.",
      "rule": "Naomba / Ninaomba politely introduces a request; tafadhali means please.",
      "english": "Rice and fish, please. Water, please. The bill, please.",
      "question": "How do you ask politely for water?",
      "answer": "Naomba maji, tafadhali.",
      "reference": {
        "id": "polite",
        "number": 1,
        "title": "Making a polite request",
        "sw": "Kuomba kwa adabu",
        "explanation": "Naomba… and Ninaomba… express a polite request. Both can mean “I would like…” or “…please”. Tafadhali means “please”, and asante means “thank you”.",
        "columns": [
          "Pattern",
          "Example",
          "Meaning"
        ],
        "rows": [
          [
            "Naomba + item",
            "Naomba wali na samaki.",
            "Rice and fish, please."
          ],
          [
            "Ninaomba + item",
            "Ninaomba maji.",
            "I would like some water."
          ],
          [
            "Naomba + noun + agreeing numeral",
            "Naomba vikombe viwili vya chai.",
            "Two cups of tea, please."
          ],
          [
            "Requesting the bill",
            "Naomba bili, tafadhali.",
            "The bill, please."
          ]
        ],
        "note": "Ninataka means “I want”. Naomba and ninaomba make the request more courteous: Ninataka maji states what I want; Naomba maji politely asks for it."
      }
    },
    {
      "title": "2 · Nafsi sita · Six persons",
      "body": "mimi — I   |   sisi — we\nwewe — you   |   ninyi — you (plural)\nyeye — he / she   |   wao — they",
      "rule": "The person prefix in a Swahili verb can identify who is acting.",
      "english": "Mimi ninataka wali. — I want rice.",
      "question": "Which pronoun means 'we'?",
      "answer": "sisi",
      "reference": {
        "id": "persons",
        "number": 2,
        "title": "The six grammatical persons",
        "sw": "Nafsi sita",
        "explanation": "The six persons are mimi, wewe, yeye, sisi, ninyi, and wao. Mimi, wewe and yeye are singular; sisi, ninyi and wao are plural. Yeye refers to either “he” or “she”.",
        "columns": [
          "Singular",
          "Meaning",
          "Plural",
          "Meaning"
        ],
        "rows": [
          [
            "mimi",
            "I",
            "sisi",
            "we"
          ],
          [
            "wewe",
            "you, one person",
            "ninyi",
            "you, more than one person"
          ],
          [
            "yeye",
            "he or she",
            "wao",
            "they"
          ]
        ],
        "note": "In Swahili, the verb itself shows the person. Mimi ninataka wali and Ninataka wali both mean “I want rice”. The independent pronoun mimi can make the speaker explicit or add emphasis."
      }
    },
    {
      "title": "3 · Wakati uliopo · Want / don't want",
      "body": "ni + na + taka → ninataka\nsi + taki → sitaki\nNinataka wali. / Sitaki wali.",
      "rule": "Affirmative: subject prefix + -na- + verb stem. The regular present negative omits -na- and changes -a to -i.",
      "english": "I want rice. / I do not want rice.",
      "question": "How do you say 'I don't want meat'?",
      "answer": "Sitaki nyama.",
      "reference": {
        "id": "present",
        "number": 3,
        "title": "Present tense: affirmative and negative",
        "sw": "Wakati uliopo: hali ya kukubali na kukanusha",
        "explanation": "Kutaka means “to want”. The affirmative says what each person wants; the negative says what each person does not want.",
        "columns": [
          "Person",
          "Affirmative",
          "Negative"
        ],
        "rows": [
          [
            "mimi — I",
            "Mimi ninataka wali.",
            "Mimi sitaki wali."
          ],
          [
            "wewe — you, singular",
            "Wewe unataka wali.",
            "Wewe hutaki wali."
          ],
          [
            "yeye — he or she",
            "Yeye anataka wali.",
            "Yeye hataki wali."
          ],
          [
            "sisi — we",
            "Sisi tunataka wali.",
            "Sisi hatutaki wali."
          ],
          [
            "ninyi — you, plural",
            "Ninyi mnataka wali.",
            "Ninyi hamtaki wali."
          ],
          [
            "wao — they",
            "Wao wanataka wali.",
            "Wao hawataki wali."
          ]
        ],
        "partsTitle": "How the affirmative is formed",
        "partsExplanation": "Subject prefix + -na- + verb stem. The present-tense marker is -na-, and the stem is -taka. Subject prefixes: ni-, u-, a-, tu-, m-, and wa-.",
        "partsColumns": [
          "Person",
          "Parts",
          "Complete verb"
        ],
        "partsRows": [
          [
            "mimi",
            "ni- + -na- + -taka",
            "ninataka"
          ],
          [
            "wewe",
            "u- + -na- + -taka",
            "unataka"
          ],
          [
            "yeye",
            "a- + -na- + -taka",
            "anataka"
          ],
          [
            "sisi",
            "tu- + -na- + -taka",
            "tunataka"
          ],
          [
            "ninyi",
            "m- + -na- + -taka",
            "mnataka"
          ],
          [
            "wao",
            "wa- + -na- + -taka",
            "wanataka"
          ]
        ],
        "negativeTitle": "How the negative is formed",
        "negativeExplanation": "For this regular -a-ending verb, use si-, hu-, ha-, hatu-, ham-, or hawa-. Drop the present marker -na- and change final -a to -i: -taka becomes -taki.",
        "negativeExamples": "ni-na-taka → si-taki; u-na-taka → hu-taki; a-na-taka → ha-taki; tu-na-taka → hatu-taki; m-na-taka → ham-taki; wa-na-taka → hawa-taki.",
        "note": "Here hutaki means “you do not want”; its hu- is part of the negative form. This pattern is for regular -a-ending verbs in the present negative, not every verb or tense."
      }
    },
    {
      "title": "4 · Chakula, vinywaji na bei · Questions",
      "body": "Mna chakula gani?\nMna vinywaji gani?\nJumla ni shilingi ngapi?",
      "rule": "Mna…? asks staff what they have; ngapi asks how much/how many.",
      "english": "What food do you have? What drinks do you have? How much is the total?",
      "question": "Ask for the total price in Kiswahili.",
      "answer": "Jumla ni shilingi ngapi?",
      "reference": {
        "id": "questions",
        "number": 4,
        "title": "Asking about availability and prices",
        "sw": "Chakula, vinywaji na bei",
        "explanation": "Mna…? asks restaurant staff “Do you have…?” It addresses more than one person or the establishment collectively. Gani asks “what” or “which”; ngapi asks “how many” or “how much”.",
        "columns": [
          "Purpose",
          "Question",
          "Meaning"
        ],
        "rows": [
          [
            "Available food",
            "Mna chakula gani?",
            "What food do you have?"
          ],
          [
            "A particular dish",
            "Mna wali na samaki?",
            "Do you have rice and fish?"
          ],
          [
            "Available drinks",
            "Mna vinywaji gani?",
            "What drinks do you have?"
          ],
          [
            "A particular drink",
            "Mna juisi ya embe?",
            "Do you have mango juice?"
          ],
          [
            "Price",
            "Chai ni shilingi ngapi?",
            "How much is the tea?"
          ],
          [
            "Total",
            "Jumla ni shilingi ngapi?",
            "How much is it altogether?"
          ],
          [
            "Payment",
            "Ninaweza kulipa kwa simu?",
            "Can I pay by mobile money?"
          ]
        ]
      }
    },
    {
      "title": "5 · Namba na bei · Numbers and prices",
      "body": "moja · mbili · tatu · nne · tano\nkumi · ishirini · mia moja · elfu moja\nshilingi elfu tano",
      "rule": "Mia means hundred; elfu means thousand. Prices are classroom examples, not a published restaurant price list.",
      "english": "one · two · three · four · five / ten · twenty · one hundred · one thousand / five thousand shillings",
      "question": "How do you say five thousand shillings?",
      "answer": "shilingi elfu tano",
      "reference": {
        "id": "numbers",
        "number": 5,
        "title": "Numbers from one to thousands",
        "sw": "Namba na bei",
        "explanation": "Count using moja, mbili, tatu, nne, tano, sita, saba, nane, tisa and kumi. In compound numbers, na means “and”: kumi na moja (11), ishirini na moja (21), thelathini na tano (35).",
        "columns": [
          "Number",
          "Swahili",
          "Number",
          "Swahili"
        ],
        "rows": [
          [
            "1",
            "moja",
            "6",
            "sita"
          ],
          [
            "2",
            "mbili",
            "7",
            "saba"
          ],
          [
            "3",
            "tatu",
            "8",
            "nane"
          ],
          [
            "4",
            "nne",
            "9",
            "tisa"
          ],
          [
            "5",
            "tano",
            "10",
            "kumi"
          ]
        ],
        "partsTitle": "Tens and hundreds",
        "partsColumns": [
          "Number",
          "Swahili",
          "Number",
          "Swahili"
        ],
        "partsRows": [
          [
            "10",
            "kumi",
            "60",
            "sitini"
          ],
          [
            "20",
            "ishirini",
            "70",
            "sabini"
          ],
          [
            "30",
            "thelathini",
            "80",
            "themanini"
          ],
          [
            "40",
            "arobaini",
            "90",
            "tisini"
          ],
          [
            "50",
            "hamsini",
            "100",
            "mia moja"
          ]
        ],
        "partsExplanation": "Hundreds use mia: 200 = mia mbili, 300 = mia tatu, 500 = mia tano, 900 = mia tisa. 125 = mia moja ishirini na tano.",
        "negativeTitle": "Thousands and restaurant prices",
        "negativeExplanation": "Elfu means “thousand” and comes before the number of thousands. Shilingi identifies the currency amount. These are classroom practice prices, not restaurant menu prices.",
        "negativeColumns": [
          "Amount",
          "Swahili price"
        ],
        "negativeRows": [
          [
            "1,000",
            "shilingi elfu moja"
          ],
          [
            "2,000",
            "shilingi elfu mbili"
          ],
          [
            "3,000",
            "shilingi elfu tatu"
          ],
          [
            "5,000",
            "shilingi elfu tano"
          ],
          [
            "8,000",
            "shilingi elfu nane"
          ],
          [
            "10,000",
            "shilingi elfu kumi"
          ],
          [
            "15,000",
            "shilingi elfu kumi na tano"
          ],
          [
            "20,000",
            "shilingi elfu ishirini"
          ],
          [
            "2,500",
            "shilingi elfu mbili na mia tano"
          ]
        ],
        "note": "Chai ni shilingi elfu moja = The tea costs one thousand shillings. Jumla ni shilingi elfu tano = The total is five thousand shillings."
      }
    },
    {
      "title": "6 · Upatanisho wa nambari · Agreement",
      "body": "kikombe kimoja cha chai\nvikombe viwili vya chai\nvikombe vitatu vya chai",
      "rule": "Noun class affects numeral and connector endings: kikombe kimoja cha; vikombe viwili vya.",
      "english": "one cup of tea / two cups of tea / three cups of tea",
      "question": "How do you ask for two cups of tea?",
      "answer": "Naomba vikombe viwili vya chai.",
      "reference": {
        "id": "agreement",
        "number": 6,
        "title": "Numbers as numeral adjectives",
        "sw": "Upatanisho wa nambari",
        "explanation": "A numeral adjective says how many of a noun there are, and normally follows it: sahani mbili (“two plates”), vikombe vitatu (“three cups”). 1, 2, 3, 4, 5 and 8 agree with noun classes.",
        "columns": [
          "No.",
          "VI class — cups",
          "MA class — oranges",
          "N class — plates"
        ],
        "rows": [
          [
            "2",
            "vikombe viwili",
            "machungwa mawili",
            "sahani mbili"
          ],
          [
            "3",
            "vikombe vitatu",
            "machungwa matatu",
            "sahani tatu"
          ],
          [
            "4",
            "vikombe vinne",
            "machungwa manne",
            "sahani nne"
          ],
          [
            "5",
            "vikombe vitano",
            "machungwa matano",
            "sahani tano"
          ],
          [
            "8",
            "vikombe vinane",
            "machungwa manane",
            "sahani nane"
          ]
        ],
        "partsTitle": "One item",
        "partsExplanation": "The singular noun determines the form: kikombe kimoja (one cup), chungwa moja (one orange), sahani moja (one plate), and mteja mmoja (one customer).",
        "negativeTitle": "Numbers that do not take these prefixes",
        "negativeExplanation": "Sita, saba and tisa do not change with noun class. Kumi and the tens also remain unchanged. Say vikombe sita, not vikombe visita.",
        "negativeColumns": [
          "No.",
          "Cups",
          "Oranges"
        ],
        "negativeRows": [
          [
            "6",
            "vikombe sita",
            "machungwa sita"
          ],
          [
            "7",
            "vikombe saba",
            "machungwa saba"
          ],
          [
            "9",
            "vikombe tisa",
            "machungwa tisa"
          ],
          [
            "10",
            "vikombe kumi",
            "machungwa kumi"
          ]
        ],
        "note": "In vikombe viwili vya chai, viwili and vya agree with vikombe. One cup is kikombe kimoja cha chai. In shilingi elfu tano, elfu is unchanged."
      }
    },
    {
      "title": "7 · Kiambishi -ni · Locative",
      "body": "mgahawa → mgahawani\nsoko → sokoni\nmeza → mezani",
      "rule": "With suitable common nouns, -ni creates a place expression. The verb tells location or movement.",
      "english": "restaurant → at/to the restaurant; market → at/to the market; table → at/on the table",
      "question": "How do you say 'I am eating at the restaurant'?",
      "answer": "Ninakula mgahawani.",
      "reference": {
        "id": "locative",
        "number": 7,
        "title": "The locative suffix -ni",
        "sw": "Kiambishi tamati -ni",
        "explanation": "The suffix -ni can turn a suitable common noun into a place expression. Mgahawa means “restaurant”; mgahawani means “at”, “in”, or “to the restaurant”, depending on the verb.",
        "columns": [
          "Noun",
          "Place expression",
          "Meaning"
        ],
        "rows": [
          [
            "mgahawa",
            "mgahawani",
            "at, in, or to the restaurant"
          ],
          [
            "soko",
            "sokoni",
            "at, in, or to the market"
          ],
          [
            "nyumba",
            "nyumbani",
            "at home or to the house"
          ],
          [
            "meza",
            "mezani",
            "on or at the table"
          ]
        ],
        "partsTitle": "Location versus movement",
        "partsExplanation": "Ninakula mgahawani = I am eating at the restaurant. Ninakwenda mgahawani = I am going to the restaurant. The verb tells whether the meaning is location or movement.",
        "negativeTitle": "Where -ni is not added",
        "negativeExplanation": "Country and city names normally stand alone: Niko Ujerumani; Ninakwenda Tanzania; Niko Dar es Salaam. Do not form Ujerumanini, Tanzaniani, or Dar es Salaamni in these sentences.",
        "note": "Not every word ending in ni is locative. Sahani means “plate”; its ending is not a locative suffix."
      }
    }
  ],
  "7": [
    {
      "title": "Wakati uliopo · Preferences and wants",
      "rule": "For affirmative present forms, use a subject prefix + -na- + a verb stem. For the negative forms of -penda and -taka, use the negative prefix, drop -na-, and change the final -a to -i.",
      "body": "Mimi ninapenda chai. / Sipendi chai.\nWewe unapenda chai. / Hupendi chai.\nYeye anapenda chai. / Hapendi chai.\nSisi tunapenda chai. / Hatupendi chai.\nNinyi mnapenda chai. / Hampendi chai.\nWao wanapenda chai. / Hawapendi chai.\nNinataka maji. / Sitaki kahawa.\nNinapenda kunywa chai.",
      "english": "I like tea. / I do not like tea.\nYou like tea. / You do not like tea. (one person)\nHe or she likes tea. / He or she does not like tea.\nWe like tea. / We do not like tea.\nYou like tea. / You do not like tea. (more than one person)\nThey like tea. / They do not like tea.\nI want water. / I do not want coffee.\nI like drinking tea.",
      "question": "Change Ninapenda chai to negative.",
      "answer": "Sipendi chai."
    },
    {
      "title": "Kupenda + ku- · Activities",
      "rule": "After kupenda, keep ku- on the activity verb: kula, kunywa, kupika.",
      "body": "Tunapenda kula wali.\nUnapenda kunywa nini?",
      "english": "We like eating rice.\nWhat do you like drinking?",
      "question": "Say: I like cooking.",
      "answer": "Ninapenda kupika."
    },
    {
      "title": "Kuomba kwa adabu · Polite ordering",
      "rule": "Nataka and ninataka express what you want. Use naomba or ninaomba to make a request. Add tafadhali for ‘please’ and asante for ‘thank you’.",
      "body": "Naomba wali na kuku, tafadhali.\nNinaomba maji baridi.\nNaomba menyu, tafadhali.\nNaomba bili. Bili ni kiasi gani?\nHapana, asante.",
      "english": "Rice and chicken, please.\nI would like some cold water.\nThe menu, please.\nThe bill, please. How much is it?\nNo, thank you.",
      "question": "Politely decline tea.",
      "answer": "Sitaki chai, asante."
    },
    {
      "title": "Njaa, kiu na kushiba · Hunger, thirst and fullness",
      "rule": "Use nina with njaa (hunger) and kiu (thirst). Use nimeshiba after you have eaten enough.",
      "body": "Nina njaa. Naomba chakula.\nNina kiu. Naomba maji.\nNimeshiba, asante.",
      "english": "I am hungry. I would like some food.\nI am thirsty. I would like some water.\nI am full, thank you.",
      "question": "Say: I am thirsty. Water, please.",
      "answer": "Nina kiu. Naomba maji, tafadhali."
    },
    {
      "title": "Maswali · Food and drink questions",
      "rule": "Ask Unataka chakula gani? to ask what food someone wants. Unapenda kunywa nini? asks what someone likes to drink. Unataka kunywa nini? asks what they want to drink.",
      "body": "Unataka chakula gani?\nUnapenda kunywa nini?\nUnataka kunywa nini?",
      "english": "What food do you want?\nWhat do you like to drink?\nWhat do you want to drink?",
      "question": "Ask what someone wants to drink.",
      "answer": "Unataka kunywa nini?"
    },
    {
      "title": "Mipango · Simple future -ta-",
      "rule": "Subject prefix + ta + verb stem states a future action. Short verbs retain ku- after -ta-.",
      "body": "Nitaleta chapati.\nTutakunywa maji.",
      "english": "I will bring chapati.\nWe will drink water.",
      "question": "Say: we will bring fruit.",
      "answer": "Tutaleta matunda."
    }
  ],
  "8": [
    {
      "title": "Kuuliza umri · Asking about age",
      "rule": "Ask Una umri gani? or Ana umri gani? Answer with nina miaka or ana miaka and the number in words. You may also ask Una miaka mingapi?",
      "body": "Una umri gani? — Nina miaka ishirini na tano.\nAna umri gani? — Ana miaka kumi na minne.",
      "english": "How old are you? — I am 25.\nHow old is he or she? — He or she is 14.",
      "question": "Ask how old someone is.",
      "answer": "Una umri gani?"
    },
    {
      "title": "Namba · Tens and units",
      "rule": "Join tens and units with na. Numbers one to five and eight often agree with the counted noun: miaka miwili, watoto wawili; learn the class forms.",
      "body": "ishirini na mbili\nwatoto watatu\nmiaka minne",
      "english": "twenty-two\nthree children\nfour years",
      "question": "Say: three children.",
      "answer": "Watoto watatu."
    },
    {
      "title": "Mwaka mmoja na miaka · One year versus several years",
      "rule": "For exactly one year say mwaka mmoja. For other ages use miaka. Join tens and units with na; when counting years, use the agreeing mi- form where required: miaka miwili, miaka mitatu.",
      "body": "Ana mwaka mmoja.\nAna miaka mitatu.\nNina miaka ishirini na miwili.",
      "english": "He or she is one year old.\nHe or she is three years old.\nI am 22 years old.",
      "question": "Say: five years old.",
      "answer": "Ana miaka mitano."
    },
    {
      "title": "Familia na idadi · Family and quantities",
      "rule": "Use Nina or Ana to say how many siblings or children someone has. Use wangapi for a how-many question about children or relatives. Use mingapi for years and ngapi where the noun class requires it.",
      "body": "Una watoto wangapi? — Nina watoto wawili.\nNina ndugu watatu.\nFamilia yangu ina watu watano.",
      "english": "How many children do you have? — I have two.\nI have three siblings.\nMy family has five people.",
      "question": "Ask how many children someone has.",
      "answer": "Una watoto wangapi?"
    }
  ],
  "9": [
    {
      "title": "M-/Wa- · People and adjectives",
      "rule": "Many person nouns use m- singular and wa- plural. Adjectives such as -zuri, -refu, -dogo agree; rafiki is a common noun with human agreement.",
      "body": "rafiki mzuri\nmarafiki wazuri\nmtoto mdogo → watoto wadogo",
      "english": "a good friend\ngood friends\na small child → small children",
      "question": "Make rafiki mzuri plural.",
      "answer": "Marafiki wazuri."
    },
    {
      "title": "Watu na vitenzi · Subject agreement",
      "rule": "Use a-na- with one person and wa-na- with more than one. Wote means all/both.",
      "body": "Rafiki yangu anasoma.\nMarafiki zangu wanasoma.\nWote wanapenda mpira.",
      "english": "My friend is studying.\nMy friends are studying.\nBoth like football.",
      "question": "Change Rafiki yangu anapenda mpira to plural.",
      "answer": "Marafiki zangu wanapenda mpira."
    },
    {
      "title": "Mwaliko · Polite invitations",
      "rule": "Ungependa + ku-verb asks would you like to…? Use Ningependa to express your preference politely.",
      "body": "Ungependa kucheza mpira?\nNdiyo, ningependa.",
      "english": "Would you like to play football?\nYes, I would like to.",
      "question": "Invite a friend to read together.",
      "answer": "Ungependa kusoma pamoja?"
    },
    {
      "title": "Mipango · -ta- and arranging",
      "rule": "Use -ta- to talk about plans. Lini asks when; wapi asks where. Tutakutana = we will meet.",
      "body": "Tutakutana Jumamosi.\nTutakutana wapi?",
      "english": "We will meet on Saturday.\nWhere will we meet?",
      "question": "Suggest meeting at school on Monday.",
      "answer": "Tutakutana shuleni Jumatatu."
    }
  ],
  "10": [
    {
      "title": "Namba 100–10,000",
      "rule": "Use mia for hundreds and elfu for thousands. Join the parts of the amount with na.",
      "body": "mia moja · mia tano · elfu moja · elfu kumi\nshilingi elfu tatu na mia tatu na hamsini\nshilingi elfu tatu na mia mbili",
      "english": "100 · 500 · 1,000 · 10,000\n3,350 shillings\n3,200 shillings",
      "question": "Unasemaje 3,200 kwa Kiswahili?",
      "answer": "Elfu tatu na mia mbili."
    },
    {
      "title": "Ngeli ya Ji-/Ma- · Noun agreement",
      "rule": "Many singular nouns have no visible ji- prefix. The plural usually starts with ma-. In the present tense, use li- with a singular subject and ya- with a plural subject.",
      "body": "Chungwa kubwa linagharimu shilingi hamsini.\nMachungwa makubwa yanagharimu shilingi hamsini kila moja.\nsoko → masoko · parachichi → maparachichi · limau → malimau",
      "english": "A large orange costs 50 shillings.\nLarge oranges cost 50 shillings each.\nmarket(s) · avocado(s) · lemon(s)",
      "question": "Jaza pengo: Machungwa __nagharimu shilingi hamsini kila moja.",
      "answer": "ya- → yanagharimu."
    },
    {
      "title": "Vipimo na idadi · Units and quantities",
      "rule": "Use quantities that fit the product. Match agreeing numbers to the noun: fungu moja, mafungu mawili, mafungu manne. Kilo uses moja. With a ki-class measure, use kichane kimoja cha ….",
      "body": "mafungu manne ya mchicha\nkilo moja ya karoti\nkichane kimoja cha ndizi",
      "english": "four bundles of mchicha (amaranth greens)\none kilo of carrots\none bunch of bananas",
      "question": "Unasemaje ‘two bundles of onions’?",
      "answer": "Mafungu mawili ya vitunguu."
    },
    {
      "title": "Kuna, pana, mna · Talking about what is there",
      "rule": "Use kuna for general presence, pana for presence at a particular spot, and locative mna for presence inside. In a direct question to sellers, Mna …? can also mean ‘Do you have …?’",
      "body": "Sokoni kuna matunda na mboga.\nHapa pana machungwa.\nKikapuni mna malimau.\nMna maparachichi?",
      "english": "There are fruits and vegetables at the market.\nThere are oranges here at this spot.\nThere are lemons inside the basket.\nDo you have avocados?",
      "question": "Jaza pengo: Kikapuni ___ malimau.",
      "answer": "mna"
    },
    {
      "title": "Kuomba na kupatana bei · Requesting and bargaining",
      "rule": "Use naomba for a polite request. Ask the unit price or total, then use tafadhali to soften a request for a lower price.",
      "body": "Naomba maparachichi manane, tafadhali.\nJumla ni shilingi ngapi?\nNi ghali sana. Unaweza kupunguza bei kidogo, tafadhali?",
      "english": "I’d like eight avocados, please.\nHow much is the total?\nIt’s very expensive. Could you lower the price a little, please?",
      "question": "Omba punguzo kwa adabu.",
      "answer": "Unaweza kupunguza bei kidogo, tafadhali?"
    }
  ],
  "11": [
    {
      "title": "Nambari · Numbers",
      "rule": "Count aloud before using numbers with shop items. These are the basic forms for 1–10; some numbers change to agree with the noun.",
      "body": "moja · mbili · tatu · nne · tano\nsita · saba · nane · tisa · kumi",
      "english": "one · two · three · four · five · six · seven · eight · nine · ten",
      "question": "Hesabu kutoka moja hadi kumi.",
      "answer": "moja, mbili, tatu, nne, tano, sita, saba, nane, tisa, kumi"
    },
    {
      "title": "Bidhaa na idadi · Items and quantities",
      "rule": "Place the quantity after the item. The handout’s examples use nouns whose forms stay the same in the singular and plural: sahani, saa, kofia, simu, kalamu, redio and nyanya. Do not add vi- to their numbers. Other noun classes have their own agreement.",
      "body": "sahani tatu · saa moja · kofia tatu\nsimu tatu · kalamu nne\nredio moja · nyanya nne",
      "english": "three plates · one clock/watch · three hats · three phones · four pens · one radio · four tomatoes",
      "question": "Unasemaje “four pens”?",
      "answer": "kalamu nne"
    },
    {
      "title": "Nitanunua … · I will buy …",
      "rule": "In nitanunua, ni- means I, -ta- marks the future, and -nunua means buy. Put the item and quantity after the verb.",
      "body": "Nitanunua kalamu kumi.",
      "english": "I will buy ten pens.",
      "question": "Unasemaje “I will buy ten pens”?",
      "answer": "Nitanunua kalamu kumi."
    },
    {
      "title": "Ni shilingi ngapi? · Asking the price",
      "rule": "Use Ni shilingi ngapi? to ask the price in shillings. Mia means hundred: mia tano is 500 and mia nne is 400. The dialogue gives the total for ten pens, not the price of each pen.",
      "body": "Ni shilingi ngapi?\nKalamu kumi ni shilingi mia tano.",
      "english": "How many shillings is it? · Ten pens cost 500 shillings.",
      "question": "Kalamu kumi ni shilingi ngapi kabla ya punguzo?",
      "answer": "Shilingi mia tano."
    },
    {
      "title": "Tafadhali punguza bei · Bargaining and paying",
      "rule": "Tafadhali makes a request polite. Punguza bei means lower the price; lipa means pay. In the handout, the seller reduces the total from 500 to 400 shillings.",
      "body": "Tafadhali punguza bei.\nSawa, lipa shilingi mia nne.",
      "english": "Please lower the price. · Okay, pay 400 shillings.",
      "question": "Muuzaji anakubali shilingi ngapi?",
      "answer": "Shilingi mia nne."
    },
    {
      "title": "Kuuliza bidhaa dukani · Asking what is in stock",
      "rule": "Use Mna …? when asking a seller ‘Do you have …?’ Tuna … means ‘We have …’ and Hatuna … means ‘We do not have …’. Use Naomba …, tafadhali to request an item politely.",
      "body": "Mna madaftari makubwa?\nHatuna madaftari makubwa. Tuna madaftari madogo.\nNaomba daftari moja, tafadhali.",
      "english": "Do you have large notebooks?\nWe don't have large notebooks. We have small notebooks.\nOne notebook, please.",
      "question": "Ask if the seller has large notebooks.",
      "answer": "Mna madaftari makubwa?"
    },
    {
      "title": "Ngeli ya Ki-/Vi- · Singular and plural agreement",
      "rule": "Many nouns in the Ki-/Vi- class change ki- to vi- in the plural. The demonstratives and numbers agree: kitabu hiki / vitabu hivi, kitabu kimoja / vitabu viwili. Do not use vi- with unrelated nouns such as daftari or kalamu.",
      "body": "kitabu → vitabu\nkiti → viti\nKitabu hiki ni kizuri.\nVitabu hivi ni vizuri.\nNaomba vitabu viwili.",
      "english": "book → books\nchair → chairs\nThis book is good.\nThese books are good.\nI'd like two books.",
      "question": "Say: I would like two books.",
      "answer": "Naomba vitabu viwili."
    },
    {
      "title": "Bei na kiasi · Prices and quantities",
      "rule": "Ask ‘Bei gani?’ or ‘Ni shilingi ngapi?’ to find out the price. Use lita moja ya …, kilo moja ya … and nusu kilo ya … with suitable products. Jumla is the total.",
      "body": "Maziwa ni shilingi ngapi?\nNaomba lita moja ya maziwa.\nNaomba nusu kilo ya sukari.\nJumla ni shilingi elfu nne na mia tano.",
      "english": "How much is the milk?\nI'd like one litre of milk.\nI'd like half a kilogram of sugar.\nThe total is 4,500 shillings.",
      "question": "Ask for half a kilo of sugar.",
      "answer": "Naomba nusu kilo ya sukari."
    },
    {
      "title": "Kuchagua na kulipa · Choosing and paying",
      "rule": "Nitachukua … means ‘I'll take …’. Naweza kulipa kwa …? asks if you can pay using a method. Say Risiti, tafadhali to ask for a receipt, and Asante / Karibu to thank and reply.",
      "body": "Nitachukua daftari dogo na kalamu mbili.\nNaweza kulipa kwa simu?\nNaweza kulipa kwa pesa taslimu?\nRisiti, tafadhali. — Karibu tena!",
      "english": "I'll take a small notebook and two pens.\nCan I pay by phone?\nCan I pay in cash?\nA receipt, please. — Come again!",
      "question": "Ask if you can pay by phone.",
      "answer": "Naweza kulipa kwa simu?"
    }
  ],
  "12": [
    {
      "title": "Siku za wiki · Days of the week",
      "rule": "Traditional weekday names begin with Jumamosi (Saturday). Alhamisi and Ijumaa reflect Arabic influence. Practise the days in order, then use kabla ya (before) and baada ya (after).",
      "body": "Jumamosi · Jumapili · Jumatatu\nJumanne · Jumatano · Alhamisi · Ijumaa",
      "english": "Saturday · Sunday · Monday · Tuesday · Wednesday · Thursday · Friday",
      "question": "1. Baada ya Jumatatu ni siku gani?\n2. Kabla ya Ijumaa ni siku gani?\n3. Baada ya Jumamosi ni siku gani?",
      "answer": "1. Jumanne.\n2. Alhamisi.\n3. Jumapili."
    },
    {
      "title": "Miezi ya mwaka · January–June",
      "rule": "Use the month name or mwezi wa + ordinal expression. Both mwezi wa kwanza and Januari mean January.",
      "body": "Januari · mwezi wa kwanza\nFebruari · mwezi wa pili\nMachi · mwezi wa tatu\nAprili · mwezi wa nne\nMei · mwezi wa tano\nJuni · mwezi wa sita",
      "english": "January · February · March · April · May · June",
      "question": "1. Mwezi wa tatu ni mwezi gani?\n2. Mwezi wa kwanza ni upi?\n3. Mei ni mwezi wa ngapi?",
      "answer": "1. Machi.\n2. Januari.\n3. Mwezi wa tano."
    },
    {
      "title": "Miezi ya mwaka · July–December",
      "rule": "Use the month name or mwezi wa + ordinal expression. Continue with July through December.",
      "body": "Julai · mwezi wa saba\nAgosti · mwezi wa nane\nSeptemba · mwezi wa tisa\nOktoba · mwezi wa kumi\nNovemba · mwezi wa kumi na moja\nDesemba · mwezi wa kumi na mbili",
      "english": "July · August · September · October · November · December",
      "question": "1. Mwezi wa kumi na mbili ni mwezi gani?\n2. Agosti ni mwezi wa ngapi?\n3. Baada ya Oktoba ni mwezi gani?",
      "answer": "1. Desemba.\n2. Mwezi wa nane.\n3. Novemba."
    },
    {
      "title": "Kalenda · Calendar",
      "rule": "Say the date first, then the month, and optionally mwaka + year. Ask Leo ni tarehe ngapi? or Leo ni siku gani?",
      "body": "Leo ni tarehe tano Machi.\nTarehe ishirini na moja Julai.\nTarehe 5/10/1997: tarehe tano Oktoba mwaka elfu moja mia tisa tisini na saba.",
      "english": "Today is 5 March. · 21 July. · 5 October 1997.",
      "question": "1. Sema 10 Mei kwa Kiswahili.\n2. Sema 15 Juni kwa Kiswahili.\n3. Andika tarehe saba Agosti kwa nambari.",
      "answer": "1. Tarehe kumi Mei.\n2. Tarehe kumi na tano Juni.\n3. 7/8."
    },
    {
      "title": "Marejeo ya siku · Referring to days",
      "rule": "Use jana for yesterday, leo for today, kesho for tomorrow, juzi for the day before yesterday and keshokutwa for the day after tomorrow. Use ilikuwa when saying what day it was.",
      "body": "Juzi · Jana · Leo · Kesho · Keshokutwa\nJana ilikuwa Jumapili.\nLeo ni Jumatatu.\nKesho ni Jumanne.",
      "english": "The day before yesterday · yesterday · today · tomorrow · the day after tomorrow.",
      "question": "1. Leo ni Jumatatu. Keshokutwa ni siku gani?\n2. Leo ni Jumatatu. Jana ilikuwa siku gani?\n3. Juzi ilikuwa siku gani?",
      "answer": "1. Jumatano.\n2. Jumapili.\n3. Jumamosi."
    },
    {
      "title": "Siku ya kuzaliwa na miadi · Birthdays and appointments",
      "rule": "Ask Ulizaliwa lini? (When were you born?) and reply Nilizaliwa tarehe … (I was born on …). Ask Miadi yako ni lini? about an appointment. Use tarehe + number + month in the answer.",
      "body": "Ulizaliwa lini?\nNilizaliwa tarehe kumi Mei.\nMiadi yetu ni tarehe tano Juni.",
      "english": "When were you born? · I was born on 10 May. · Our appointment is on 5 June.",
      "question": "1. Ulizaliwa lini? Toa jibu lako.\n2. Miadi yako ni lini? (5 Juni)\n3. Siku yako ya kuzaliwa ni lini? (8 Julai)",
      "answer": "1. Mfano: Nilizaliwa tarehe kumi Mei.\n2. Miadi yangu ni tarehe tano Juni.\n3. Siku yangu ya kuzaliwa ni tarehe nane Julai."
    }
  ],
  "13": [
    {
      "title": "Kutaja saa · The Swahili clock",
      "rule": "The conventional 12-hour clock is six hours different: for 7–12 subtract six; for 1–5 add six; 6 becomes 12. Minutes stay unchanged when converting the hour. Add the part of day. For kasoro use the next hour.",
      "body": "Saa kumi na mbili asubuhi = 6:00 AM\nSaa moja asubuhi = 7:00 AM\nSaa mbili asubuhi = 8:00 AM\nSaa sita mchana = 12:00 PM",
      "english": "The conventional 12-hour clock is six hours different: for 7–12 subtract six; for 1–5 add six; 6 becomes 12. Minutes stay unchanged when converting the hour. Add the part of day. For kasoro use the next hour.",
      "question": "1. Saa tatu asubuhi ni saa ngapi kwa mfumo wa kawaida?\n2. Saa mbili asubuhi ni saa ngapi kwa mfumo wa kawaida?\n3. Sema 10:00 AM kwa Kiswahili.",
      "answer": "1. 9:00 AM.\n2. 8:00 AM.\n3. Saa nne asubuhi."
    },
    {
      "title": "Sehemu za siku · Parts of the day",
      "rule": "These time ranges are approximate classroom guides from Dr. Ruth. The same Swahili hour can refer to morning or night.",
      "body": "alfajiri\nasubuhi\nmchana\nalasiri\njioni\nusiku",
      "english": "Dawn (approximately 05:00–05:59)\nMorning (06:00–11:59)\nMidday / early afternoon (12:00–14:59)\nLate afternoon (15:00–16:59)\nEvening (17:00–18:59)\nNight (19:00–04:59)",
      "question": "1. Saa tatu asubuhi ni saa ngapi?\n2. Saa tatu usiku ni saa ngapi?",
      "answer": "1. 09:00.\n2. 21:00."
    },
    {
      "title": "Saa za mchana na usiku · Afternoon and night",
      "rule": "The same Swahili clock hour can refer to morning, afternoon, evening or night. Add the part of the day so the time is unambiguous.",
      "body": "Saa tisa alasiri = 3:00 PM\nSaa kumi na mbili jioni = 6:00 PM\nSaa moja usiku = 7:00 PM\nSaa sita usiku = 12:00 AM",
      "english": "Afternoon · evening · night · midnight",
      "question": "1. Saa nne usiku ni saa ngapi?\n2. Sema 8:00 PM kwa Kiswahili.\n3. Saa sita mchana ni saa ngapi?",
      "answer": "1. 10:00 PM.\n2. Saa mbili usiku.\n3. 12:00 PM."
    },
    {
      "title": "Dakika · Kamili, robo, nusu",
      "rule": "Kamili = on the hour; na robo = 15 minutes past; na nusu = 30 minutes past; na dakika = minutes past. For kasoro robo or kasoro dakika name the next Swahili hour and subtract the minutes remaining.",
      "body": "saa moja kamili asubuhi\nsaa mbili na robo asubuhi\nsaa moja na nusu asubuhi\nsaa kumi na moja kasoro robo alasiri\nsaa tatu na dakika kumi na mbili asubuhi\nsaa tisa kasoro dakika ishirini mchana",
      "english": "07:00\n08:15\n07:30\n16:45\n09:12\n14:40",
      "question": "1. Sema 10:30.\n2. Sema 04:55 karibu na alfajiri.\n3. Kwa nini tunataja saa inayofuata kwa kasoro?",
      "answer": "1. Saa nne na nusu asubuhi.\n2. Saa kumi na moja kasoro dakika tano alfajiri.\n3. Kwa sababu tunahesabu dakika zilizobaki kabla ya saa inayofuata."
    },
    {
      "title": "Wakati uliopo · Present -na-",
      "rule": "Use subject prefix + na + verb stem: ni-, u-, a-, tu-, m-, wa-. Short verbs such as kula and kunywa retain ku- after -na-.",
      "body": "Mimi: ni-na-amka → ninaamka\nWewe: u-na-oga → unaoga\nYeye: a-na-soma → anasoma\nSisi: tu-na-fanya kazi → tunafanya kazi\nNyinyi: m-na-kula → mnakula\nWao: wa-na-rudi → wanarudi",
      "english": "I · you · he/she · we · you (plural) · they",
      "question": "1. Jaza pengo: Sisi __nafanya kazi.\n2. Jaza pengo: Mimi __nasoma.\n3. Jaza pengo: Wao __narudi.",
      "answer": "1. tu- → tunafanya kazi.\n2. ni- → ninasoma.\n3. wa- → wanarudi."
    },
    {
      "title": "Wakati wa mazoea · Habitual hu-",
      "rule": "Use hu- directly before the stem, without a subject prefix. Use a pronoun or noun to clarify who. Short verbs drop ku-: kula → hula, kunywa → hunywa.",
      "body": "Mimi huamka kila siku.\nYeye hula kifungua kinywa.\nSisi husoma kila siku.\nWewe hunywa chai.",
      "english": "I usually wake up. · He/she usually eats breakfast. · We usually study. · You usually drink tea.",
      "question": "1. Badili: Yeye anakula kila siku. Tumia hu-.\n2. Badili: Mimi ninaamka kila siku. Tumia hu-.\n3. Badili: Sisi tunakunywa chai kila siku.",
      "answer": "1. Yeye hula kila siku.\n2. Mimi huamka kila siku.\n3. Sisi hunywa chai kila siku."
    },
    {
      "title": "Mpangilio · Sequencing",
      "rule": "Connect actions with na (and), kwanza (first), kisha (then), halafu (after that), baadaye (later), mwisho or mwishowe (finally).",
      "body": "Kwanza, ninaamka.\nHalafu, ninaoga.\nKisha, ninakwenda kazini.\nMwishowe, ninalala.\nNinaoga na ninavaa.\nBaadaye, ninaenda kazini.\nMwisho wa siku, ninalala.",
      "english": "First · then · after that · finally · and · later · at the end of the day",
      "question": "1. Ni neno gani linaonyesha tendo la mwisho?\n2. Jaza pengo: __, ninaamka. Halafu, ninaoga.\n3. Kamilisha: Kwanza ninaamka. __, ninaoga.",
      "answer": "1. Mwishowe.\n2. Kwanza.\n3. Halafu au kisha."
    },
    {
      "title": "Linganisha -na- na hu-",
      "rule": "-na- changes with the subject. It can also describe routines with kila siku. hu- does not take a subject prefix; use the subject separately.",
      "body": "Ninaamka sasa.\nMimi huamka kila siku.\nWewe huamka kila siku.\nYeye huamka kila siku.",
      "english": "I am waking up now.\nI wake up every day.\nYou wake up every day.\nHe/she wakes up every day.",
      "question": "1. Badili: Mimi ninaswaki meno → Wewe, Yeye, Sisi.\n2. Tunga sentensi moja ya -na- na moja ya hu-.",
      "answer": "1. Unaswaki meno; anaswaki meno; tunaswaki meno.\n2. Mfano: Ninaamka sasa. Mimi huamka kila siku."
    },
    {
      "title": "Shughuli na saa · Daily activities",
      "rule": "Use a full sentence to connect an activity with its time.",
      "body": "Ninaamka saa kumi na mbili asubuhi.\nNinaswaki meno.\nNinaoga na ninavaa nguo.\nNinakula kifungua kinywa saa moja asubuhi.\nNinaenda chuo saa moja na nusu asubuhi.\nAlasiri ninafanya kazi za shule.\nNinalala saa nne usiku.",
      "english": "I wake up at 06:00.\nI brush my teeth.\nI shower and get dressed.\nI eat breakfast at 07:00.\nI go to university at 07:30.\nIn the late afternoon I do schoolwork.\nI sleep at 22:00.",
      "question": "Unaamka saa ngapi? Unakula nini asubuhi? Unalala saa ngapi?",
      "answer": "Majibu ya mwanafunzi; tumia sentensi kamili na sehemu ya siku."
    }
  ],
  "14": [
    {
      "title": "Ngeli · Noun-class agreement",
      "rule": "Match the subject marker with the object: kiti → ki-; viti → vi-; meza → i-; funguo → zi-.",
      "body": "Kiti kipo hapa.\nViti vipo pale.\nMeza iko chumbani.",
      "english": "The chair is here.\nThe chairs are there.\nThe table is in the room.",
      "question": "Say: the chairs are here.",
      "answer": "Viti vipo hapa."
    },
    {
      "title": "-po · Specific location",
      "rule": "Use -po for a specific spot, commonly with hapa or pale. The prefix agrees with the noun.",
      "body": "Kitabu kipo hapa.\nFunguo zipo mezani.",
      "english": "The book is here.\nThe keys are on the table.",
      "question": "Say: the book is there.",
      "answer": "Kitabu kipo pale."
    },
    {
      "title": "-ko · General location",
      "rule": "Use -ko for a general location. For a person: yuko; for a room: kiko; for books: viko.",
      "body": "Asha yuko nyumbani.\nChumba kiko ghorofani.",
      "english": "Asha is at home.\nThe room is upstairs.",
      "question": "Say: Asha is at school.",
      "answer": "Asha yuko shuleni."
    },
    {
      "title": "-mo · Inside and other locations",
      "rule": "Use -mo for inside a container or enclosed place; ndani ya = inside, juu ya = on/above, chini ya = under.",
      "body": "Funguo zimo ndani ya mfuko.\nVitabu vimo ndani ya sanduku.\nPaka yuko chini ya meza.",
      "english": "The keys are inside the bag.\nThe books are inside the box.\nThe cat is under the table.",
      "question": "Locate books inside a bag.",
      "answer": "Vitabu vimo ndani ya mfuko."
    }
  ],
  "15": [
    {
      "title": "1. Wakati uliopo · Present -na-",
      "rule": "Start with the subject prefix (who?), add -na-, then the verb stem. For kusoma, remove ku- to get soma. ni + na + soma = ninasoma. The subject pronoun is optional because the prefix already tells us who.",
      "body": "Mimi: ni + na + soma = ninasoma.\nWewe: u + na + soma = unasoma.\nYeye: a + na + soma = anasoma.\nSisi: tu + na + soma = tunasoma.\nNinyi: m + na + soma = mnasoma.\nWao: wa + na + soma = wanasoma.",
      "english": "I study / am studying.\nYou (singular) study / are studying.\nHe/she studies / is studying.\nWe study / are studying.\nYou (plural) study / are studying.\nThey study / are studying.",
      "question": "Badili kwa wewe, yeye na sisi: Mimi ninasoma.",
      "answer": "Unasoma. Anasoma. Tunasoma."
    },
    {
      "title": "2. Wakati wa mazoea · Habitual hu-",
      "rule": "For a repeated habit, use hu- + verb stem. The form does not change with the subject: mimi husoma, wewe husoma, Asha husoma. Do not add another subject or tense prefix (not *ninahusoma). Use a separate pronoun or name when needed.",
      "body": "Mimi husoma kila siku.\nWewe husoma kila siku.\nAsha husoma kila jioni.\nSisi husoma nyumbani.\nNinyi husoma asubuhi.\nWao husoma usiku.",
      "english": "I study every day.\nYou study every day.\nAsha studies every evening.\nWe usually study at home.\nYou (plural) usually study in the morning.\nThey usually study at night.",
      "question": "Badili kwa hu-: Mimi ninasoma kila siku.",
      "answer": "Mimi husoma kila siku."
    },
    {
      "title": "3. Vitenzi vifupi · Short verbs",
      "rule": "Short stems such as -la (eat) and -nywa (drink) keep ku- after -na-, but drop ku- after hu-. Learn kwenda (to go) as ninaenda/ninakwenda and huenda.",
      "body": "kula → ninakula → mimi hula\nkunywa → ninakunywa → mimi hunywa\nkwenda → ninaenda → mimi huenda",
      "english": "to eat → I am eating → I usually eat\nto drink → I am drinking → I usually drink\nto go → I am going → I usually go",
      "question": "Badili kwa hu-: Mimi ninakunywa chai kila siku.",
      "answer": "Mimi hunywa chai kila siku."
    },
    {
      "title": "4. Sasa au kila siku? · Now or every day?",
      "rule": "Use sasa for actions happening now; use kila siku or kwa kawaida to talk about routines. -na- can also describe habits, while hu- explicitly indicates a repeated habit.",
      "body": "Sasa ninasafisha nyumba yangu.\nKila siku mimi husafisha nyumba yangu.\nKila siku ninasafisha nyumba yangu.\nSasa Asha anaandika barua.\nKila jioni Asha husoma.",
      "english": "I am cleaning my house now.\nI clean my house every day.\nI clean my house every day.\nAsha is writing a letter now.\nAsha studies every evening.",
      "question": "Tunga sentensi mbili za kusoma: moja ya sasa na moja ya mazoea.",
      "answer": "Sasa ninasoma. Mimi husoma kila siku."
    },
    {
      "title": "5. Shughuli za asubuhi · Morning activities",
      "rule": "Use asubuhi (morning) and simple -na- or hu- verbs to describe morning activities. Both can describe a daily routine.",
      "body": "Ninaamka mapema.\nNinaswaki meno.\nNinaoga na ninavaa nguo.\nNinakula kifungua kinywa.\nNinaenda chuo au kazini.\nKila asubuhi mimi husafisha nyumba.",
      "english": "I wake up early.\nI brush my teeth.\nI shower and get dressed.\nI eat breakfast.\nI go to university or work.\nEvery morning I clean the house.",
      "question": "Taja shughuli tatu za asubuhi.",
      "answer": "Mfano: Ninaamka, ninaswaki meno, ninaoga."
    },
    {
      "title": "6. Mchana, jioni na usiku · Later activities",
      "rule": "Start with the time of day or add a Swahili clock time after the activity. Review Day 13: saa saba mchana = 1 p.m.; saa nne usiku = 10 p.m.",
      "body": "Mchana, ninakula chakula cha mchana.\nAlasiri, ninafanya kazi za shule.\nJioni, ninarudi nyumbani na ninapumzika.\nNinakula chakula cha jioni.\nUsiku, ninalala.\nNinapika saa saba mchana.\nMimi hulala saa nne usiku.",
      "english": "At midday I eat lunch.\nIn the late afternoon I do schoolwork.\nIn the evening I return home and rest.\nI eat dinner.\nAt night I sleep.\nI cook at 1 p.m.\nI usually sleep at 10 p.m.",
      "question": "Unafanya nini jioni?",
      "answer": "Mfano: Ninarudi nyumbani na ninapumzika."
    },
    {
      "title": "7. Viunganishi · Sequence your day",
      "rule": "Use kwanza (first), kisha/halafu (then), baadaye (later), mwishowe (finally) and na (and) to link activities. When two actions have the same subject, you can repeat the finite verb or use the second verb in its ku- form: ninaoga na kuvaa.",
      "body": "Kwanza, ninaamka.\nKisha, ninaoga na ninavaa.\nHalafu, ninakula kifungua kinywa.\nBaadaye, ninaenda kazini.\nMwisho wa siku, ninalala.\nBaadaye, ninaenda sokoni kununua mboga.",
      "english": "First, I wake up.\nThen, I shower and get dressed.\nAfter that, I eat breakfast.\nLater, I go to work.\nAt the end of the day I sleep.\nLater, I go to the market to buy vegetables.",
      "question": "Panga shughuli: kulala, kuamka, kula kifungua kinywa, kwenda chuo.",
      "answer": "Kuamka → kula kifungua kinywa → kwenda chuo → kulala."
    },
    {
      "title": "8. Maswali na majibu · Ask about routines",
      "rule": "Use nini (what), wapi (where), saa ngapi (what time), and lini (when). In a question use u-na- for 'you'; reply with ni-na- for 'I' or mimi hu- for a habit.",
      "body": "Unafanya nini asubuhi? — Ninasafisha nyumba yangu.\nUnaenda wapi? — Ninaenda sokoni.\nUnanunua nini? — Ninanunua nyanya.\nUnalala saa ngapi? — Mimi hulala saa nne usiku.",
      "english": "What do you do in the morning? — I clean my house.\nWhere are you going? — I am going to the market.\nWhat are you buying? — I am buying tomatoes.\nWhat time do you sleep? — I usually sleep at 10 p.m.",
      "question": "Uliza kuhusu wakati wa kuamka.",
      "answer": "Unaamka saa ngapi?"
    }
  ],
  "16": [
    {
      "title": "Saa · Swahili clock",
      "rule": "Swahili hours start around 6 a.m. or 6 p.m. Add the part of day; saa moja asubuhi = 07:00, saa moja usiku = 19:00.",
      "body": "saa mbili asubuhi\nsaa nane mchana\nsaa nne usiku",
      "english": "08:00\n14:00\n22:00",
      "question": "Convert 09:00.",
      "answer": "Saa tatu asubuhi."
    },
    {
      "title": "Dakika · Minutes",
      "rule": "Use na nusu for half past, na robo for quarter past and name the next hour with kasoro robo for quarter to.",
      "body": "saa tatu na nusu asubuhi\nsaa mbili na robo asubuhi\nsaa nne kasoro robo asubuhi",
      "english": "09:30\n08:15\n09:45",
      "question": "Say 08:30.",
      "answer": "Saa mbili na nusu asubuhi."
    },
    {
      "title": "Siku na ratiba · Day and time",
      "rule": "Weekdays can go before the clause; ask siku gani? for a day and saa ngapi? for a time.",
      "body": "Jumatatu darasa linaanza saa mbili.\nDarasa linaanza siku gani?",
      "english": "On Monday class begins at eight.\nWhich day does the class begin?",
      "question": "Ask what time class starts.",
      "answer": "Darasa linaanza saa ngapi?"
    },
    {
      "title": "Kupanga miadi · Arranging a meeting",
      "rule": "Use -ta- for a future plan. Ask Je, tunaweza kukutana …? and reply Ndiyo, tunaweza / Samahani, siwezi.",
      "body": "Tutakutana Ijumaa saa tatu asubuhi.\nSamahani, siwezi Jumatatu.",
      "english": "We will meet Friday at 9 a.m.\nSorry, I cannot on Monday.",
      "question": "Suggest Wednesday at 10 a.m.",
      "answer": "Tutakutana Jumatano saa nne asubuhi."
    }
  ],
  "17": [
    {
      "title": "Kupenda na kutopenda",
      "rule": "Use ninapenda/unapenda/anapenda for likes. Use sipendi, hupendi and hapendi for dislikes.",
      "body": "Ninapenda muziki.\nSipendi mpira.\nHapendi kuogelea.",
      "english": "I like music.\nI do not like football.\nHe/she does not like swimming.",
      "question": "Say: I do not like singing.",
      "answer": "Sipendi kuimba."
    },
    {
      "title": "Kitenzi baada ya kupenda · Infinitive",
      "rule": "Use the ku- infinitive after kupenda + activity: kusoma, kuimba, kucheza, kuogelea.",
      "body": "Anapenda kuimba.\nTunapenda kucheza mpira.",
      "english": "He/she likes singing.\nWe like playing football.",
      "question": "Say: we like reading.",
      "answer": "Tunapenda kusoma."
    },
    {
      "title": "Mara ngapi? · Frequency",
      "rule": "Use kila siku for every day, mara mbili kwa wiki for twice a week, wakati mwingine for sometimes.",
      "body": "Ninasoma kila siku.\nNinaogelea mara mbili kwa wiki.",
      "english": "I read every day.\nI swim twice a week.",
      "question": "Ask how often a friend swims.",
      "answer": "Unaogelea mara ngapi?"
    },
    {
      "title": "Mapendekezo · Suggestions",
      "rule": "Tunaweza + ku-verb means we can. Use Twende to suggest going together and pamoja to say together.",
      "body": "Tunaweza kusoma pamoja.\nTwende bustanini.",
      "english": "We can read together.\nLet's go to the park.",
      "question": "Suggest singing together.",
      "answer": "Tunaweza kuimba pamoja."
    }
  ],
  "18": [
    {
      "title": "Wapi na -ko · Asking location",
      "rule": "Wapi asks where. Match -ko with the noun: soko liko, benki iko, shule iko, mtu yuko.",
      "body": "Soko liko wapi?\nBenki iko karibu na soko.",
      "english": "Where is the market?\nThe bank is near the market.",
      "question": "Ask where the school is.",
      "answer": "Shule iko wapi?"
    },
    {
      "title": "Amri · Directions",
      "rule": "Use commands nenda (go), geuka (turn), vuka (cross), endelea (continue). Tafadhali softens a command.",
      "body": "Nenda moja kwa moja.\nGeuka kulia.\nVuka barabara, tafadhali.",
      "english": "Go straight.\nTurn right.\nCross the road, please.",
      "question": "Say: turn left.",
      "answer": "Geuka kushoto."
    },
    {
      "title": "Mahali · Landmarks",
      "rule": "Use karibu na (near), mbele ya (in front of), nyuma ya (behind), kati ya (between). Pair a landmark with direction.",
      "body": "Duka liko mbele ya shule.\nBenki iko kati ya soko na duka.",
      "english": "The shop is in front of the school.\nThe bank is between the market and the shop.",
      "question": "Say: the hospital is behind the school.",
      "answer": "Hospitali iko nyuma ya shule."
    },
    {
      "title": "Kutoka … hadi … · Starting and ending points",
      "rule": "Kutoka names the starting point; hadi names the destination or limit. Use kwanza, kisha to sequence instructions.",
      "body": "Kutoka benki, nenda moja kwa moja.\nKisha geuka kulia hadi soko.",
      "english": "From the bank, go straight.\nThen turn right towards the market.",
      "question": "Give two instructions from the school.",
      "answer": "Kutoka shuleni, nenda moja kwa moja. Kisha geuka kushoto."
    }
  ],
  "19": [
    {
      "title": "Kutoka, kwenda, kufika · Motion",
      "rule": "Use -toka for leaving a place, -enda for going somewhere, and -fika for arriving. Subject prefix changes with the person.",
      "body": "Ninatoka nyumbani.\nNinaenda mjini.\nNinafika kazini saa mbili.",
      "english": "I leave home.\nI go to town.\nI arrive at work at eight.",
      "question": "Say: she arrives at school.",
      "answer": "Anafika shuleni."
    },
    {
      "title": "Kwa · Means of transport",
      "rule": "Kwa followed by a means of transport means by. Kwa miguu means on foot.",
      "body": "Ninasafiri kwa basi.\nTunaenda kwa baiskeli.\nAnaenda kwa miguu.",
      "english": "I travel by bus.\nWe go by bicycle.\nHe/she goes on foot.",
      "question": "Ask how someone travels.",
      "answer": "Unasafiri kwa nini?"
    },
    {
      "title": "Safari na saa · Journey timing",
      "rule": "Use saa plus time for leaving and arriving. Ask Unaondoka saa ngapi? and Unafika saa ngapi?",
      "body": "Ninaondoka saa moja asubuhi.\nNinafika saa tatu asubuhi.",
      "english": "I leave at 7 a.m.\nI arrive at 9 a.m.",
      "question": "Say: I arrive at 8:30 a.m.",
      "answer": "Ninafika saa mbili na nusu asubuhi."
    },
    {
      "title": "Kuomba tiketi na kuuliza bei",
      "rule": "Use Naomba tiketi ya kwenda + destination. Bei ya tiketi ni shilingi ngapi? asks the price.",
      "body": "Naomba tiketi ya kwenda Dodoma.\nBasi linaondoka saa ngapi?",
      "english": "A ticket to Dodoma, please.\nWhat time does the bus leave?",
      "question": "Ask the cost of a ticket.",
      "answer": "Bei ya tiketi ni shilingi ngapi?"
    }
  ],
  "20": [
    {
      "title": "Ninaumwa · Saying how you feel",
      "rule": "Use Ninaumwa (I am unwell); Unaumwa nini? asks what is wrong. Say sijisikii vizuri for not feeling well.",
      "body": "Ninaumwa.\nSijisikii vizuri.\nUnaumwa nini?",
      "english": "I am unwell.\nI do not feel well.\nWhat is wrong?",
      "question": "Say: I do not feel well.",
      "answer": "Sijisikii vizuri."
    },
    {
      "title": "Sehemu za mwili · Agreement with -uma",
      "rule": "Use a noun-class subject prefix + na + uma: kichwa kinauma, tumbo linauma, meno yanauma, miguu inauma.",
      "body": "Kichwa kinauma.\nTumbo linauma.\nMeno yanauma.",
      "english": "My head hurts.\nMy stomach hurts.\nMy teeth hurt.",
      "question": "Say: my stomach hurts.",
      "answer": "Tumbo linauma."
    },
    {
      "title": "Kuomba msaada · Polite requests",
      "rule": "Naomba + noun or ku-verb makes a request. Ninaweza + ku-verb asks whether one can do something.",
      "body": "Naomba kuonana na daktari.\nNinaweza kukaa hapa?",
      "english": "I would like to see a doctor.\nMay I sit here?",
      "question": "Politely request to see a doctor.",
      "answer": "Naomba kuonana na daktari, tafadhali."
    },
    {
      "title": "Amri za adabu · Simple instructions",
      "rule": "Use subiri (wait), kaa (sit), ingia (come in), and tafadhali (please). Use hapa/pale for here/there.",
      "body": "Tafadhali, subiri hapa.\nKaa pale, tafadhali.",
      "english": "Please wait here.\nPlease sit there.",
      "question": "Ask someone to wait here politely.",
      "answer": "Tafadhali, subiri hapa."
    }
  ]
});
