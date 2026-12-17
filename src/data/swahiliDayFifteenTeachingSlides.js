// Day 15 classroom practice; the learner workbook and tutor answer sheet are separate.
import { SWAHILI_MUSIC_TRACKS } from "./swahiliMusicTracks.js";

export const SWAHILI_DAY_FIFTEEN_ADMIN_LESSON = Object.freeze({
  "id": "swahili-day-15",
  "course": "SWAHILI",
  "language": "Kiswahili",
  "day": "Day 15",
  "dayNumber": 15,
  "level": "A1",
  "title": "Somo la 15 · Shughuli za Kila Siku",
  "topic": "Shughuli za Kila Siku",
  "objective": "Describe daily routines with -na- and hu-, sequence activities, and interview a partner about habits.",
  "stages": [
    {
      "id": "intro",
      "type": "intro",
      "kicker": "Utangulizi · Introduction",
      "title": "Shughuli za Kila Siku",
      "heading": "Mazoea yangu · My daily routine",
      "content": "Taja shughuli za asubuhi, mchana na jioni.\nSikiliza mazungumzo na tambua shughuli.\nTumia -na- na hu- kwa usahihi.\nEleza ratiba yako kwa sentensi zilizounganishwa.",
      "english": "Describe daily routines with -na- and hu-, sequence activities, and interview a partner about habits.",
      "notes": "Adapted from Dr. Ruth’s UHH lesson on daily routines. Revise the Swahili clock from Day 13; ask students to act out one activity and let classmates guess."
    },
    {
      "id": "music",
      "type": "music",
      "kicker": "Muziki · Revision from Day 13",
      "title": "Tunasoma Saa Pamoja · Marudio",
      "audio": SWAHILI_MUSIC_TRACKS.find(track => track.id === "swahili-a1-day-13"),
      "notes": "Optional review of the published Day 13 song; no Day 15 song has been supplied. Ask students to note activities and times."
    },
    {
      "id": "listening",
      "type": "classroom-listening",
      "kicker": "Kusikiliza · Hören",
      "title": "Mazungumzo ya majirani · Shughuli za Kila Siku",
      "listening": {
        "level": "A1",
        "day": 15,
        "title": "Mazungumzo ya majirani · Shughuli za Kila Siku",
        "audioKey": "swahili/A1/day-15/swahili-a1-day-15-shughuli-za-kila-siku(1).mp3",
        "playbackNote": "Soma kauli tano kwanza. Sikiliza mazungumzo mara mbili, kisha chagua Kweli au Si kweli.",
        "previewWords": [
          "kuamka",
          "kusafisha nyumba",
          "kupika chai",
          "kazini mjini",
          "kupumzika",
          "kurudi nyumbani"
        ],
        "transcript": [
          [
            "A",
            "Jambo jirani. Habari za leo?"
          ],
          [
            "B",
            "Jambo. Habari ni nzuri sana."
          ],
          [
            "A",
            "Je, unafanya nini asubuhi?"
          ],
          [
            "B",
            "Mimi ninaamka saa kumi na mbili."
          ],
          [
            "A",
            "Kisha unafanya nini?"
          ],
          [
            "B",
            "Mimi ninasafisha nyumba na kupika chai."
          ],
          [
            "A",
            "Unakula nini asubuhi?"
          ],
          [
            "B",
            "Ninakula mkate na kunywa kahawa."
          ],
          [
            "A",
            "Na mchana unafanya nini?"
          ],
          [
            "B",
            "Mimi ninaenda kazini mjini."
          ],
          [
            "A",
            "Unarudi nyumbani saa ngapi?"
          ],
          [
            "B",
            "Ninarudi saa kumi na moja jioni."
          ],
          [
            "A",
            "Jioni unapumzika nyumbani?"
          ],
          [
            "B",
            "Ndiyo. Nasoma kitabu na kulala."
          ],
          [
            "A",
            "Maisha yako yana shughuli nyingi."
          ],
          [
            "B",
            "Ndiyo, lakini ninafurahi sana."
          ],
          [
            "A",
            "Asante kwa mazungumzo mazuri."
          ],
          [
            "B",
            "Kwaheri na uwe na siku njema."
          ]
        ],
        "questions": [
          {
            "prompt": "Mzungumzaji B anaamka saa kumi na mbili.",
            "options": [
              "Kweli",
              "Si kweli"
            ],
            "answer": "Kweli",
            "correctIndex": 0,
            "evidence": "Mimi ninaamka saa kumi na mbili.",
            "explanation": "Saa kumi na mbili ni 6:00 asubuhi. Ushahidi: “Mimi ninaamka saa kumi na mbili.”",
            "hint": "Sikiliza kwa makini shughuli au saa inayotajwa."
          },
          {
            "prompt": "Baada ya kuamka, B anasafisha nyumba na kupika wali.",
            "options": [
              "Kweli",
              "Si kweli"
            ],
            "answer": "Si kweli",
            "correctIndex": 1,
            "evidence": "Mimi ninasafisha nyumba na kupika chai.",
            "explanation": "Anapika chai, si wali. Ushahidi: “Mimi ninasafisha nyumba na kupika chai.”",
            "hint": "Sikiliza kwa makini shughuli au saa inayotajwa."
          },
          {
            "prompt": "B anakula mkate na kunywa kahawa asubuhi.",
            "options": [
              "Kweli",
              "Si kweli"
            ],
            "answer": "Kweli",
            "correctIndex": 0,
            "evidence": "Ninakula mkate na kunywa kahawa.",
            "explanation": "Kifungua kinywa ni mkate na kahawa. Ushahidi: “Ninakula mkate na kunywa kahawa.”",
            "hint": "Sikiliza kwa makini shughuli au saa inayotajwa."
          },
          {
            "prompt": "B anarudi nyumbani saa tisa jioni.",
            "options": [
              "Kweli",
              "Si kweli"
            ],
            "answer": "Si kweli",
            "correctIndex": 1,
            "evidence": "Ninarudi saa kumi na moja jioni.",
            "explanation": "Anarudi saa kumi na moja jioni (17:00). Ushahidi: “Ninarudi saa kumi na moja jioni.”",
            "hint": "Sikiliza kwa makini shughuli au saa inayotajwa."
          },
          {
            "prompt": "Jioni B anasoma kitabu nyumbani na kulala.",
            "options": [
              "Kweli",
              "Si kweli"
            ],
            "answer": "Kweli",
            "correctIndex": 0,
            "evidence": "Ndiyo. Nasoma kitabu na kulala.",
            "explanation": "B anasoma kitabu na kulala. Ushahidi: “Ndiyo. Nasoma kitabu na kulala.”",
            "hint": "Sikiliza kwa makini shughuli au saa inayotajwa."
          }
        ]
      },
      "notes": "Teacher-supplied classroom recording and matching attached transcript. Play twice; reveal individual answers and evidence only after listening. This is separate from the assessed Campus recording."
    },
    {
      "id": "reading",
      "type": "reading-text",
      "kicker": "Kusoma · Reading",
      "title": "Ratiba ya Neema",
      "content": "Jina langu ni Neema. Mimi ni mwanafunzi wa chuo kikuu. Kila asubuhi mimi huamka saa moja asubuhi.\n\nKwanza, mimi huoga na kuvaa nguo. Kisha, mimi hula ndizi na kunywa chai. Saa mbili asubuhi mimi huenda chuoni kwa basi.\n\nMchana mimi hula chakula na marafiki zangu. Baadaye, mimi hurudi nyumbani saa kumi jioni. Ninapenda kupumzika na kusoma vitabu.\n\nJioni mimi hupika chakula cha jioni. Kwa kawaida mimi hulala saa tatu usiku. Sasa ninaandika ujumbe kwa rafiki yangu.",
      "english": "Classroom practice: read the text, choose the correct answer, then explain the evidence.",
      "notes": "New A1 classroom practice passage; separate from the graded Asha passage. Use the shared reading controls to assign paragraphs and reveal translations, correct answers and evidence.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-15?view=lesen",
      "readingQuestionSections": [
        {
          "start": 0,
          "title": "Maswali ya Kuchagua",
          "instruction": "Chagua jibu sahihi."
        }
      ],
      "choices": [
        [
          "Saa kumi na mbili asubuhi.",
          "Saa moja asubuhi.",
          "Saa mbili asubuhi."
        ],
        [
          "Mkate na kahawa.",
          "Wali na maji.",
          "Ndizi na chai."
        ],
        [
          "Kwa basi.",
          "Kwa gari.",
          "Kwa baiskeli."
        ],
        [
          "Saa tisa mchana.",
          "Saa kumi jioni.",
          "Saa kumi na moja jioni."
        ],
        [
          "Anapika chakula.",
          "Anasoma kitabu.",
          "Anaandika ujumbe."
        ]
      ]
    },
    {
      "id": "vocabulary",
      "type": "reading",
      "kicker": "Msamiati · Vocabulary",
      "title": "Asubuhi · Morning routines",
      "content": "kuamka — wake up\nkupiga mswaki — brush teeth\nkuoga — bathe\nkuvaa nguo — get dressed\nkusafisha nyumba — clean the house\nkupika chai — make tea\nkula kifungua kinywa — eat breakfast\nkunywa kahawa — drink coffee",
      "english": "Say each phrase, then make a complete sentence.",
      "prompt": "Taja shughuli mbili za asubuhi.",
      "answer": "Mfano: Ninaoga na ninavaa nguo."
    },
    {
      "id": "vocabulary-daytime",
      "type": "reading",
      "kicker": "Msamiati · Vocabulary",
      "title": "Mchana na jioni · Daytime and evening",
      "content": "kwenda chuoni — go to university\nkwenda kazini — go to work\nkurudi nyumbani — return home\nkupumzika — rest\nkusoma kitabu — read a book\nkupika chakula — cook a meal\nkuandika ujumbe — write a message\nkulala — sleep",
      "english": "Say each phrase, then make a complete sentence.",
      "prompt": "Unafanya nini jioni?",
      "answer": "Mfano: Mimi husoma kitabu na kulala."
    },
    {
      "id": "vocabulary-sequence",
      "type": "reading",
      "kicker": "Msamiati · Vocabulary",
      "title": "Mpangilio · Sequence words",
      "content": "sasa — now\nkila siku — every day\nkwa kawaida — usually\nkwanza — first\nkisha — then\nhalafu — then\nbaadaye — later\nmwishowe — finally",
      "english": "Say each phrase, then make a complete sentence.",
      "prompt": "Unganisha shughuli mbili kwa kisha.",
      "answer": "Mfano: Kwanza ninaamka. Kisha ninaoga."
    },
    {
      "id": "grammar",
      "type": "grammar",
      "kicker": "Sarufi · Grammar",
      "title": "Shughuli, -na-, hu- na viunganishi",
      "details": [
        {
          "title": "Wakati uliopo · Present -na-",
          "rule": "Subject prefix + na + verb stem. Remove ku- from kusoma: ni + na + soma = ninasoma.",
          "body": "Mimi — ni + na + soma → ninasoma.\nWewe — u + na + soma → unasoma.\nYeye — a + na + soma → anasoma.\nSisi — tu + na + soma → tunasoma.\nNinyi — m + na + soma → mnasoma.\nWao — wa + na + soma → wanasoma.",
          "english": "I study.\nYou study.\nHe/she studies.\nWe study.\nYou (plural) study.\nThey study.",
          "question": "Badili kwa wewe, yeye na sisi: Mimi ninasoma.",
          "answer": "Unasoma. Anasoma. Tunasoma."
        },
        {
          "title": "Wakati wa mazoea · Habitual hu-",
          "rule": "Use hu- + verb stem for a habit, without subject prefixes. Use a separate pronoun or name.",
          "body": "Mimi husoma kila siku.\nWewe husoma kila siku.\nNeema husoma kila siku.\nSisi husoma kila siku.\nWao husoma kila siku.",
          "english": "I study every day.\nYou study every day.\nNeema studies every day.\nWe study every day.\nThey study every day.",
          "question": "Badili kwa hu-: Mimi ninasoma kila siku.",
          "answer": "Mimi husoma kila siku."
        },
        {
          "title": "Vitenzi vifupi · Short verbs",
          "rule": "Short verbs such as kula and kunywa keep ku- with -na- but drop it after hu-. Learn kwenda → ninaenda / ninakwenda → huenda.",
          "body": "kula → ninakula → mimi hula\nkunywa → ninakunywa → mimi hunywa\nkwenda → ninaenda → mimi huenda",
          "english": "to eat / I am eating / I usually eat\nto drink / I am drinking / I usually drink\nto go / I am going / I usually go",
          "question": "Badili kwa hu-: Mimi ninakunywa chai kila siku.",
          "answer": "Mimi hunywa chai kila siku."
        },
        {
          "title": "Sasa au kila siku? · Now or habit?",
          "rule": "-na- works for an action now or a regular routine. hu- explicitly signals repeated habits; sasa means now.",
          "body": "Sasa ninasafisha nyumba yangu.\nKila siku mimi husafisha nyumba yangu.\nKila siku ninasafisha nyumba yangu.",
          "english": "I am cleaning my house now.\nI usually clean my house every day.\nI clean my house every day.",
          "question": "Tunga sentensi mbili za kusoma: moja ya sasa na moja ya mazoea.",
          "answer": "Sasa ninasoma. Mimi husoma kila siku."
        },
        {
          "title": "Asubuhi · Morning activities",
          "rule": "Use asubuhi (morning) and a full sentence to explain each activity.",
          "body": "Ninaamka mapema.\nNinaswaki meno.\nNinaoga na ninavaa nguo.\nNinakula kifungua kinywa.\nNinaenda chuo au kazini.",
          "english": "I wake up early.\nI brush my teeth.\nI shower and get dressed.\nI eat breakfast.\nI go to university or work.",
          "question": "Taja shughuli tatu za asubuhi.",
          "answer": "Mfano: Ninaamka, ninaswaki meno, ninaoga."
        },
        {
          "title": "Mchana, jioni na usiku · Later activities",
          "rule": "Use the part of day and a clock time. Review: saa saba mchana = 13:00; saa nne usiku = 22:00.",
          "body": "Mchana, ninakula chakula cha mchana.\nAlasiri, ninafanya kazi za shule.\nJioni, ninarudi nyumbani na ninapumzika.\nNinakula chakula cha jioni.\nUsiku, ninalala.",
          "english": "At midday I eat lunch.\nIn the late afternoon I do schoolwork.\nIn the evening I return home and rest.\nI eat dinner.\nAt night I sleep.",
          "question": "Unafanya nini jioni?",
          "answer": "Mfano: Ninarudi nyumbani na ninapumzika."
        },
        {
          "title": "Viunganishi · Connect and sequence actions",
          "rule": "Use na (and), kwanza (first), kisha (then), halafu (after that), baadaye (later), mwisho wa siku / mwishowe (finally).",
          "body": "Kwanza, ninaamka.\nKisha, ninaoga na ninavaa.\nHalafu, ninakula kifungua kinywa.\nBaadaye, ninaenda kazini.\nMwisho wa siku, ninalala.",
          "english": "First, I wake up.\nThen, I shower and get dressed.\nAfter that, I eat breakfast.\nLater, I go to work.\nAt the end of the day I sleep.",
          "question": "Panga shughuli: kulala, kuamka, kula kifungua kinywa, kwenda chuo.",
          "answer": "Kuamka → kula kifungua kinywa → kwenda chuo → kulala."
        },
        {
          "title": "Maswali na majibu · Ask about routines",
          "rule": "Use nini (what), wapi (where) and saa ngapi (what time). A question with u-na- is answered with ni-na- or mimi hu-.",
          "body": "Unafanya nini asubuhi? — Ninaoga.\nUnaenda wapi? — Ninaenda kazini.\nUnalala saa ngapi? — Mimi hulala saa nne usiku.",
          "english": "What do you do in the morning? — I bathe.\nWhere are you going? — I go to work.\nWhat time do you sleep? — I usually sleep at 10 p.m.",
          "question": "Uliza kuhusu wakati wa kuamka.",
          "answer": "Unaamka saa ngapi?"
        }
      ]
    },
    {
      "id": "practice",
      "type": "reading-text",
      "kicker": "Mazoezi · Practice",
      "title": "Sasa, kila siku na saa",
      "content": "Jibu maswali kwa sentensi kamili. Fanya kazi na mwenzako.",
      "comprehension": [
        {
          "prompt": "Badili kwa wewe: Mimi ninasafisha nyumba.",
          "answer": "Wewe unasafisha nyumba."
        },
        {
          "prompt": "Badili kwa hu-: Mimi ninakula kila asubuhi.",
          "answer": "Mimi hula kila asubuhi."
        },
        {
          "prompt": "Saa kumi na moja jioni ni saa ngapi kwa mfumo wa kawaida?",
          "answer": "17:00 (5 p.m.)."
        },
        {
          "prompt": "Unganisha: kuamka, kuoga, kwenda kazini.",
          "answer": "Kwanza, ninaamka. Kisha, ninaoga. Baadaye, ninaenda kazini."
        }
      ]
    },
    {
      "id": "dialogue",
      "type": "dialogue",
      "kicker": "Kuzungumza · Dialogue",
      "title": "Sasa na kila siku",
      "content": "Neema: Unaamka saa ngapi?\nAsha: Mimi huamka saa moja asubuhi.\nNeema: Unafanya nini baada ya kuamka?\nAsha: Ninaoga na ninavaa nguo.\nNeema: Unafanya nini jioni?\nAsha: Mimi husoma nyumbani.\nNeema: Unafanya nini sasa?\nAsha: Sasa ninaandika ujumbe.",
      "english": "Read the separate model conversation in pairs and swap the roles. Replace each answer with details from your own routine.",
      "prompt": "Asha anafanya nini sasa?",
      "answer": "Anaandika ujumbe."
    },
    {
      "id": "scenario",
      "type": "scenario",
      "kicker": "Kuzungumza · Partner interview",
      "title": "Mazoea ya mwenzangu",
      "content": "Unaamka saa ngapi?\nKwa kawaida unakula nini asubuhi?\nUnaenda wapi mchana?\nUnafanya nini jioni?\nUnafanya nini sasa?\nUnalala saa ngapi?\nMwenzangu huamka mapema.",
      "english": "Interview a partner. Swap roles, then present one habit about your partner using Mwenzangu hu…"
    },
    {
      "id": "presentation",
      "type": "presentation",
      "kicker": "Uwasilishaji · Presentation",
      "title": "Siku yangu",
      "content": "Unaamka saa ngapi?\nUnafanya nini asubuhi, mchana na jioni?\nUnafanya nini sasa?\nTumia hu- mara mbili na -na- angalau mara moja.\nTumia viunganishi viwili.",
      "english": "Present your routine for 30–60 seconds, then answer one follow-up question.",
      "notes": "Invite one follow-up question.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-15?view=submit"
    },
    {
      "id": "writing",
      "type": "writing",
      "kicker": "Kuandika · Writing",
      "title": "Ratiba yangu",
      "content": "Andika sentensi nne kuhusu ratiba yako.\nTumia hu- katika sentensi mbili.\nTumia -na- kueleza unachofanya sasa.\nUnganisha shughuli kwa kisha au baadaye.",
      "english": "Write four sentences about your routine, including two with hu- and one about what you are doing now. Optional classroom extension: include two times.",
      "answer": "Kila asubuhi mimi huamka mapema. Kisha mimi hunywa chai. Jioni mimi husoma nyumbani. Sasa ninaandika.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-15?view=schreiben",
      "prompt": "Onyesha mfano · Reveal the model after students finish.",
      "notes": "Keep the assessed four-sentence prompt unchanged. Allow other correct personal routines."
    },
    {
      "id": "summary",
      "type": "summary",
      "kicker": "Muhtasari · Workbook",
      "title": "Tayari? · Continue in Campus",
      "content": "Tumia -na- na hu-.\nEleza shughuli kwa viunganishi.\nKamilisha Kuandika, Kusoma na Kusikiliza katika Campus.\nKagua majibu yako kabla ya kuwasilisha.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-15?view=submit"
    }
  ],
  "classroomSupport": {
    "glossary": [
      [
        "mwanafunzi wa chuo kikuu",
        "university student"
      ],
      [
        "huamka",
        "usually wakes up"
      ],
      [
        "huoga",
        "usually bathes"
      ],
      [
        "hula",
        "usually eats"
      ],
      [
        "kwa basi",
        "by bus"
      ],
      [
        "hurudi nyumbani",
        "usually returns home"
      ],
      [
        "kupumzika",
        "to rest"
      ],
      [
        "hulala",
        "usually sleeps"
      ],
      [
        "ujumbe",
        "message"
      ]
    ],
    "checks": [
      [
        "Neema huamka saa ngapi?",
        "Saa moja asubuhi."
      ],
      [
        "Neema hula na kunywa nini asubuhi?",
        "Ndizi na chai."
      ],
      [
        "Neema huenda chuoni kwa usafiri gani?",
        "Kwa basi."
      ],
      [
        "Neema hurudi nyumbani saa ngapi?",
        "Saa kumi jioni."
      ],
      [
        "Neema anafanya nini sasa?",
        "Anaandika ujumbe."
      ]
    ],
    "role": [
      "Mazoea ya mwenzangu",
      "Uliza kuhusu mazoea ya mwenzako.",
      "Jibu kwa sentensi kamili na uliza swali lingine.",
      "Unafanya nini kila siku?"
    ],
    "guidedReading": {
      "en": [
        "My name is Neema.",
        "I am a university student.",
        "Every morning I usually wake up at 7 a.m.",
        "First, I bathe and get dressed.",
        "Then I usually eat bananas and drink tea.",
        "At 8 a.m. I usually go to university by bus.",
        "At midday I eat a meal with my friends.",
        "Later I usually return home at 4 p.m.",
        "I like resting and reading books.",
        "In the evening I usually cook dinner.",
        "I usually go to sleep at 9 p.m.",
        "I am writing a message to my friend now."
      ],
      "evidence": [
        2,
        4,
        5,
        7,
        11
      ]
    },
    "speakingGuide": {
      "starters": [
        "Kila asubuhi mimi hu…",
        "Kisha …",
        "Jioni mimi hu…",
        "Sasa nina…"
      ],
      "situations": [
        [
          "Asubuhi",
          "Ask about morning routines.",
          "Answer using hu-.",
          "Unaamka saa ngapi?",
          "Mimi huamka saa moja asubuhi.",
          "Unakula nini asubuhi?",
          "Mimi hula chapati.",
          "Unakunywa nini?",
          "Mimi hunywa chai."
        ],
        [
          "Mchana na jioni",
          "Ask about later routines.",
          "Give complete sentences.",
          "Unaenda wapi mchana?",
          "Mimi huenda kazini.",
          "Unafanya nini jioni?",
          "Mimi husoma nyumbani.",
          "Unalala saa ngapi?",
          "Mimi hulala saa nne usiku."
        ],
        [
          "Sasa na mazoea",
          "Ask about now and usual activities.",
          "Contrast -na- and hu-.",
          "Unafanya nini sasa?",
          "Sasa ninaandika.",
          "Unafanya nini kila siku?",
          "Mimi husoma kila siku.",
          "Mwenzako hufanya nini?",
          "Mwenzangu husoma kila siku."
        ]
      ]
    },
    "readingGrammar": {
      "title": "B. Sarufi · Grammar practice",
      "instruction": "Badili sentensi kama unavyoelekezwa. Change the sentences as instructed.",
      "exercises": [
        [
          "Badili kwa -na-: Mimi huamka saa moja asubuhi.",
          "Mimi ninaamka saa moja asubuhi."
        ],
        [
          "Badili kwa hu-: Neema anasoma vitabu kila jioni.",
          "Neema husoma vitabu kila jioni."
        ],
        [
          "Tafuta sentensi moja yenye hu- na sentensi moja yenye -na-.",
          "Mfano: Mimi hulala saa tatu usiku. Sasa ninaandika ujumbe kwa rafiki yangu."
        ]
      ]
    }
  }
});
