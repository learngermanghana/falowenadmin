import { SWAHILI_MUSIC_TRACKS } from "./swahiliMusicTracks.js";

// Calendar, time and daily routines: adapted from Dr. Ruth’s recommended A1 sequence and the published Campus workbooks.
export const SWAHILI_DAY_TWELVE_ADMIN_LESSON = Object.freeze({
  "id": "swahili-day-12",
  "course": "SWAHILI",
  "language": "Kiswahili",
  "day": "Day 12",
  "dayNumber": 12,
  "title": "Somo la 12 · Siku, Miezi na Tarehe",
  "topic": "Siku, Miezi na Tarehe",
  "objective": "Name weekdays and months, ask and answer about dates, birthdays and appointments.",
  "stages": [
    {
      "id": "intro",
      "type": "intro",
      "kicker": "Utangulizi · Introduction",
      "title": "Somo la 12 · Siku, Miezi na Tarehe",
      "heading": "Siku · Miezi · Tarehe",
      "content": "Taja siku na miezi.\nUliza na jibu kuhusu tarehe.\nZungumza kuhusu siku ya kuzaliwa na miadi.",
      "english": "Name weekdays and months, ask and answer about dates, birthdays and appointments.",
      "notes": "Start by revising numbers and ask learners to point at a date on a calendar."
    },
    {
      "id": "ai-video",
      "type": "teacher-lecture",
      "kicker": "Video ya somo · AI",
      "title": "Video ya AI · Siku, Miezi na Tarehe",
      "videoId": "xYwrJxRhVn8",
      "content": "Tazama video ya somo kuhusu siku, miezi na tarehe.",
      "english": "Watch the Day 12 AI lesson about days, months and dates."
    },
    {
      "id": "grammar",
      "type": "grammar",
      "kicker": "Sarufi · Grammar",
      "title": "Siku, miezi, tarehe na maneno ya wakati",
      "details": [
        {
          "title": "Siku za wiki · Days of the week",
          "rule": "Taja siku za wiki kwa mpangilio.",
          "body": "Jumamosi · Jumapili · Jumatatu\nJumanne · Jumatano · Alhamisi · Ijumaa",
          "english": "Saturday · Sunday · Monday · Tuesday · Wednesday · Thursday · Friday",
          "question": "1. Baada ya Jumatatu ni siku gani?\n2. Kabla ya Ijumaa ni siku gani?\n3. Baada ya Jumamosi ni siku gani?",
          "answer": "1. Jumanne.\n2. Alhamisi.\n3. Jumapili."
        },
        {
          "title": "Miezi ya mwaka · January–June",
          "rule": "Taja jina la mwezi au tumia mwezi wa + nambari.",
          "body": "Januari · mwezi wa kwanza\nFebruari · mwezi wa pili\nMachi · mwezi wa tatu\nAprili · mwezi wa nne\nMei · mwezi wa tano\nJuni · mwezi wa sita",
          "english": "January · February · March · April · May · June",
          "question": "1. Mwezi wa tatu ni mwezi gani?\n2. Mwezi wa kwanza ni upi?\n3. Mei ni mwezi wa ngapi?",
          "answer": "1. Machi.\n2. Januari.\n3. Mwezi wa tano."
        },
        {
          "title": "Miezi ya mwaka · July–December",
          "rule": "Tumia mwezi wa + nambari.",
          "body": "Julai · mwezi wa saba\nAgosti · mwezi wa nane\nSeptemba · mwezi wa tisa\nOktoba · mwezi wa kumi\nNovemba · mwezi wa kumi na moja\nDesemba · mwezi wa kumi na mbili",
          "english": "July · August · September · October · November · December",
          "question": "1. Mwezi wa kumi na mbili ni mwezi gani?\n2. Agosti ni mwezi wa ngapi?\n3. Baada ya Oktoba ni mwezi gani?",
          "answer": "1. Desemba.\n2. Mwezi wa nane.\n3. Novemba."
        },
        {
          "title": "Kalenda · Calendar",
          "rule": "Tarehe + nambari + mwezi + mwaka (ikihitajika).",
          "body": "Leo ni tarehe tano Machi.\nTarehe ishirini na moja Julai.\nTarehe 5/10/1997: tarehe tano Oktoba mwaka elfu moja mia tisa tisini na saba.",
          "english": "Today is 5 March. · 21 July. · 5 October 1997.",
          "question": "1. Sema 10 Mei kwa Kiswahili.\n2. Sema 15 Juni kwa Kiswahili.\n3. Andika tarehe saba Agosti kwa nambari.",
          "answer": "1. Tarehe kumi Mei.\n2. Tarehe kumi na tano Juni.\n3. 7/8."
        },
        {
          "title": "Marejeo ya siku · Referring to days",
          "rule": "Juzi → jana → leo → kesho → keshokutwa.",
          "body": "Juzi · Jana · Leo · Kesho · Keshokutwa\nJana ilikuwa Jumapili.\nLeo ni Jumatatu.\nKesho ni Jumanne.",
          "english": "The day before yesterday · yesterday · today · tomorrow · the day after tomorrow.",
          "question": "1. Leo ni Jumatatu. Keshokutwa ni siku gani?\n2. Leo ni Jumatatu. Jana ilikuwa siku gani?\n3. Juzi ilikuwa siku gani?",
          "answer": "1. Jumatano.\n2. Jumapili.\n3. Jumamosi."
        },
        {
          "title": "Siku ya kuzaliwa na miadi · Birthdays and appointments",
          "rule": "Ulizaliwa lini? Miadi yako ni lini?",
          "body": "Ulizaliwa lini?\nNilizaliwa tarehe kumi Mei.\nMiadi yetu ni tarehe tano Juni.",
          "english": "When were you born? · I was born on 10 May. · Our appointment is on 5 June.",
          "question": "1. Ulizaliwa lini? Toa jibu lako.\n2. Miadi yako ni lini? (5 Juni)\n3. Siku yako ya kuzaliwa ni lini? (8 Julai)",
          "answer": "1. Mfano: Nilizaliwa tarehe kumi Mei.\n2. Miadi yangu ni tarehe tano Juni.\n3. Siku yangu ya kuzaliwa ni tarehe nane Julai."
        }
      ],
      "notes": "Show one rule at a time, ask learners to try the question before revealing the answer."
    },
    {
      "id": "vocabulary",
      "type": "reading",
      "kicker": "Msamiati · Vocabulary",
      "title": "Kalenda yangu",
      "content": "siku · day\nwiki · week\nmwezi · month\nmwaka · year\ntarehe · date\nmiadi · appointment\nsiku ya kuzaliwa · birthday\nsikukuu · public holiday",
      "english": "Read aloud and practise in pairs.",
      "prompt": "Unasemaje ‘birthday’ kwa Kiswahili?",
      "answer": "Siku ya kuzaliwa."
    },
    {
      "id": "music",
      "type": "music",
      "kicker": "Muziki · Music",
      "title": "Angalia Kalenda",
      "audio": SWAHILI_MUSIC_TRACKS.find(track => track.id === "swahili-a1-day-12"),
      "questions": [
        { "prompt": "Wiki ina siku ngapi?", "answer": "Wiki ina siku saba." },
        { "prompt": "Mwaka una miezi mingapi?", "answer": "Mwaka una miezi kumi na miwili." },
        { "prompt": "Mei ni mwezi wa ngapi?", "answer": "Mei ni mwezi wa tano." },
        { "prompt": "Miadi ni lini?", "answer": "Miadi ni Alhamisi, tarehe ishirini Agosti." }
      ]
    },
    {
      "id": "radio",
      "type": "radio-questions",
      "kicker": "Kusikiliza · Falowen Radio",
      "title": "Falowen Radio · Siku, Miezi na Tarehe",
      "radioVideoId": "QdpRliUlbMA",
      "content": "Sikiliza kipindi cha Falowen Radio kuhusu siku, miezi na tarehe.",
      "radioActivities": [
        {
          "title": "Kazi ya Mtu Binafsi",
          "english": "Individual Work",
          "activities": [
            {
              "title": "Sikiliza na ukamilishe taarifa hizi.",
              "english": "Listen and complete the information.",
              "prompts": [
                "Wiki ina siku ________.",
                "Mwaka una miezi ________.",
                "Mei ni mwezi wa ________.",
                "Novemba ni mwezi wa ________."
              ],
              "answer": "Wiki ina siku saba.\nMwaka una miezi kumi na miwili.\nMei ni mwezi wa tano.\nNovemba ni mwezi wa kumi na moja."
            },
            {
              "title": "Fikiria na ujibu.",
              "english": "Think and answer.",
              "intro": "Leo ni Jumatano, tarehe kumi mwezi wa Julai.",
              "prompts": [
                "Jana ilikuwa siku gani?",
                "Kesho ni siku gani?",
                "Kesho kutwa ni siku gani?",
                "Kesho ni tarehe ngapi?"
              ],
              "answer": "Jana ilikuwa Jumanne.\nKesho ni Alhamisi.\nKesho kutwa ni Ijumaa.\nKesho ni tarehe kumi na moja mwezi wa Julai."
            }
          ]
        },
        {
          "title": "Kazi ya Jozi",
          "english": "Pair Work",
          "activities": [
            {
              "title": "Ulizaneni kuhusu siku muhimu.",
              "english": "Interview your partner about important dates.",
              "intro": "Mwanafunzi A aulize. Mwanafunzi B ajibu kwa sentensi kamili. Kisha badilishaneni nafasi.",
              "prompts": [
                "Leo ni siku gani?",
                "Siku yako ya kuzaliwa ni lini?",
                "Una miadi lini?",
                "Tarehe ngapi?",
                "Mwezi gani?"
              ],
              "answer": "A: Leo ni siku gani?\nB: Leo ni Jumatano.\n\nA: Siku yako ya kuzaliwa ni lini?\nB: Siku yangu ya kuzaliwa ni tarehe kumi mwezi wa Juni.\n\nA: Una miadi lini?\nB: Nina miadi Alhamisi.\n\nA: Tarehe ngapi?\nB: Tarehe ishirini.\n\nA: Mwezi gani?\nB: Mwezi wa Agosti."
            },
            {
              "title": "Panga siku kwa mpangilio sahihi.",
              "english": "Arrange the time words in the correct order.",
              "intro": "Pangeni maneno haya: Kesho · Jana · Kesho kutwa · Leo · Juzi. Baada ya kupanga maneno, tungieni sentensi kwa kutumia kila neno.",
              "answer": "Juzi → Jana → Leo → Kesho → Kesho kutwa\n\nJuzi ilikuwa Jumatatu.\nJana ilikuwa Jumanne.\nLeo ni Jumatano.\nKesho ni Alhamisi.\nKesho kutwa ni Ijumaa."
            }
          ]
        },
        {
          "title": "Kazi ya Kikundi",
          "english": "Group Work",
          "activities": [
            {
              "title": "Tengenezeni kalenda ya shughuli za kikundi.",
              "english": "Create a group activity calendar.",
              "intro": "Chagueni shughuli tano. Kwa kila shughuli, andikeni jina la shughuli, siku, tarehe na mwezi. Baada ya hapo, kila kikundi kiwasilishe kalenda yake darasani.",
              "example": [
                "Somo la Kiswahili",
                "Jumatatu",
                "tano",
                "Mei"
              ],
              "answer": "Tuna somo la Kiswahili Jumatatu, tarehe tano mwezi wa Mei. Tuna mkutano Jumatano, tarehe saba mwezi wa Mei. Tuna mchezo Ijumaa, tarehe tisa mwezi wa Mei. Tuna sherehe Jumamosi, tarehe kumi mwezi wa Mei. Tuna miadi Jumatatu, tarehe kumi na mbili mwezi wa Mei."
            }
          ]
        }
      ]
    },
    {
      "id": "listening",
      "type": "teacher-listening",
      "kicker": "Kusikiliza · Recorded listening",
      "title": "Sikiliza siku, tarehe, mwezi na mwaka",
      "content": "Sikiliza mazungumzo mara mbili.\n1. B anajibu nini baada ya salamu?\n2. Leo ni siku gani ya juma?\n3. Tarehe ya leo ni ngapi?\n4. Mwezi huu ni upi?\n5. Mwaka gani sasa hivi?",
      "english": "Open the related Campus listening exercise to play the recording twice. Answer the five questions.",
      "prompt": "B anajibu nini baada ya salamu?",
      "answer": "Habari nzuri sana.",
      "notes": "Play the linked Campus recording before showing the dialogue. Transcript:\nA: Jambo, habari za asubuhi?\nB: Jambo, habari nzuri sana.\nA: Leo ni siku gani ya juma?\nB: Leo ni Jumatatu.\nA: Je, tarehe ya leo ni ngapi?\nB: Leo ni tarehe kumi na mbili.\nA: Mwezi huu ni upi?\nB: Mwezi huu ni Machi.\nA: Mwaka gani sasa hivi?\nB: Mwaka ni elfu mbili na ishirini na nne.\nA: Asante sana kwa habari hii.\nB: Karibu sana rafiki yangu.\n\nTutor references:\n1. B anajibu nini baada ya salamu?\nHabari nzuri sana.\n2. Leo ni siku gani ya juma?\nJumatatu.\n3. Tarehe ya leo ni ngapi?\nTarehe kumi na mbili.\n4. Mwezi huu ni upi?\nMachi.\n5. Mwaka gani sasa hivi?\nElfu mbili na ishirini na nne.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-12?view=hoeren"
    },
    {
      "id": "reading",
      "type": "reading-text",
      "kicker": "Kusoma · Reading",
      "title": "Kalenda ya Amina",
      "content": "Leo ni Jumatatu, tarehe tano Machi. Amina anaenda shuleni. Kesho ni Jumanne, tarehe sita Machi. Ana miadi na mwalimu wake. Siku yake ya kuzaliwa ni tarehe kumi Mei. Jana ilikuwa Jumapili. Amina alikuwa nyumbani na familia yake.",
      "english": "Read and answer the comprehension questions in Campus.",
      "prompt": "Leo ni siku gani?",
      "answer": "Jumatatu",
      "notes": "1. Leo ni siku gani?\nJumatatu\n2. Leo ni tarehe ngapi?\nTarehe tano Machi\n3. Amina ana miadi na nani?\nMwalimu wake\n4. Siku ya kuzaliwa ya Amina ni lini?\nTarehe kumi Mei\n5. Jana ilikuwa siku gani?\nJumapili",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-12?view=lesen"
    },
    {
      "id": "dialogue",
      "type": "dialogue",
      "kicker": "Kuzungumza · Model dialogue",
      "title": "Mazungumzo · Siku na tarehe",
      "content": "A: Jambo, habari za asubuhi?\nB: Jambo, habari nzuri sana.\nA: Leo ni siku gani ya juma?\nB: Leo ni Jumatatu.\nA: Je, tarehe ya leo ni ngapi?\nB: Leo ni tarehe kumi na mbili.\nA: Mwezi huu ni upi?\nB: Mwezi huu ni Machi.\nA: Mwaka gani sasa hivi?\nB: Mwaka ni elfu mbili na ishirini na nne.\nA: Asante sana kwa habari hii.\nB: Karibu sana rafiki yangu.",
      "english": "Read in pairs and switch roles. Change the details and repeat.",
      "prompt": "Tarehe ya leo ni ngapi?",
      "answer": "Tarehe kumi na mbili."
    },
    {
      "id": "scenario",
      "type": "scenario",
      "kicker": "Kuzungumza · Scenario",
      "title": "Panga miadi",
      "content": "Uliza siku na tarehe.\nUliza siku ya kuzaliwa ya mwenzako.\nPanga tarehe ya miadi.\nBadilisha majukumu.",
      "english": "Record a short audiovisual calendar introduction: say today’s date, tomorrow’s day and your birthday or an imaginary birthday.",
      "prompt": "Unaulizaje tarehe ya leo?",
      "answer": "Leo ni tarehe ngapi?"
    },
    {
      "id": "writing",
      "type": "writing",
      "kicker": "Kuandika · Writing",
      "title": "Kuandika · Kalenda yangu",
      "content": "State today's day and date.\nSay yesterday's and tomorrow's days.\nState a birthday and an appointment date.",
      "english": "Write 5–7 short Kiswahili sentences about a calendar: today's day and date, yesterday, tomorrow, your birthday and an appointment. You may use imaginary dates.",
      "prompt": "Onyesha mfano.",
      "answer": "Mfano: Leo ni Jumatatu, tarehe tano Machi. Jana ilikuwa Jumapili. Kesho ni Jumanne. Siku yangu ya kuzaliwa ni tarehe kumi Mei. Miadi yangu ni tarehe sita Machi. Kubali tarehe halisi au za kufikirika zinazolingana na siku zilizotajwa.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-12?view=schreiben"
    },
    {
      "id": "presentation",
      "type": "presentation",
      "kicker": "Uwasilishaji · Class presentation",
      "title": "Kalenda yangu",
      "content": "Taja siku na tarehe ya leo.\nTaja siku ya jana na kesho.\nTaja siku yako ya kuzaliwa.\nPendekeza tarehe ya miadi.",
      "english": "Give a short oral or audiovisual calendar introduction.",
      "notes": "The separate A1 mock assessment has not yet been supplied.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-12?view=submit"
    }
  ]
});

export const SWAHILI_DAY_THIRTEEN_ADMIN_LESSON = Object.freeze({
  "id": "swahili-day-13",
  "course": "SWAHILI",
  "language": "Kiswahili",
  "day": "Day 13",
  "dayNumber": 13,
  "title": "Somo la 13 · Kutaja Saa na Shughuli za Kila Siku",
  "topic": "Kutaja Saa na Shughuli za Kila Siku",
  "objective": "Tell at least five times in Kiswahili, describe daily routines, compare -na- and hu-, and connect actions using sequencing words.",
  "stages": [
    {
      "id": "intro",
      "type": "intro",
      "kicker": "Utangulizi · Introduction",
      "title": "Somo la 13 · Kutaja Saa na Shughuli za Kila Siku",
      "heading": "Saa · Mazoea · Siku Yangu",
      "content": "Soma na taja angalau saa tano kwa Kiswahili.\nEleza shughuli zako za kila siku.\nTumia -na-, hu- na viunganishi.",
      "english": "Tell at least five times in Kiswahili, describe daily routines, compare -na- and hu-, and connect actions using sequencing words.",
      "notes": "Adapted from Dr. Ruth’s UHH presentation. Start by asking Habari za asubuhi? Act out waking up or brushing teeth and let learners guess. Teach the clock first; then daily routines and grammar."
    },
    {
      "id": "ai-video",
      "type": "media-pending",
      "kicker": "Video ya somo · AI",
      "title": "Video ya AI · Kutaja Saa na Shughuli za Kila Siku",
      "content": "Video ya somo itaongezwa baadaye.",
      "english": "The lesson video is pending. Continue with the classroom activities.",
      "status": "pending-media"
    },
    {
      "id": "grammar",
      "type": "grammar",
      "kicker": "Sarufi · Grammar",
      "title": "Saa, wakati uliopo -na-, wakati wa mazoea hu- na mpangilio",
      "details": [
        {
          "title": "Kutaja saa · The Swahili clock",
          "rule": "Kwa saa 7–12, toa 6; kwa saa 1–5, ongeza 6; saa 6 ni saa 12. Dakika hazibadiliki wakati wa kubadili saa.",
          "body": "Saa kumi na mbili asubuhi = 6:00 AM\nSaa moja asubuhi = 7:00 AM\nSaa mbili asubuhi = 8:00 AM\nSaa sita mchana = 12:00 PM",
          "english": "The conventional 12-hour clock is six hours different: for 7–12 subtract six; for 1–5 add six; 6 becomes 12. Minutes stay unchanged when converting the hour. Add the part of day. For kasoro use the next hour.",
          "question": "1. Saa tatu asubuhi ni saa ngapi kwa mfumo wa kawaida?\n2. Saa mbili asubuhi ni saa ngapi kwa mfumo wa kawaida?\n3. Sema 10:00 AM kwa Kiswahili.",
          "answer": "1. 9:00 AM.\n2. 8:00 AM.\n3. Saa nne asubuhi."
        },
        {
          "title": "Sehemu za siku · Parts of the day",
          "rule": "Taja sehemu ya siku. Mipaka ya nyakati ni ya kukadiria.",
          "body": "alfajiri\nasubuhi\nmchana\nalasiri\njioni\nusiku",
          "english": "Dawn (approximately 05:00–05:59)\nMorning (06:00–11:59)\nMidday / early afternoon (12:00–14:59)\nLate afternoon (15:00–16:59)\nEvening (17:00–18:59)\nNight (19:00–04:59)",
          "question": "1. Saa tatu asubuhi ni saa ngapi?\n2. Saa tatu usiku ni saa ngapi?",
          "answer": "1. 09:00.\n2. 21:00."
        },
        {
          "title": "Saa za mchana na usiku · Afternoon and night",
          "rule": "Taja sehemu ya siku: asubuhi, mchana, alasiri, jioni au usiku.",
          "body": "Saa tisa alasiri = 3:00 PM\nSaa kumi na mbili jioni = 6:00 PM\nSaa moja usiku = 7:00 PM\nSaa sita usiku = 12:00 AM",
          "english": "Afternoon · evening · night · midnight",
          "question": "1. Saa nne usiku ni saa ngapi?\n2. Sema 8:00 PM kwa Kiswahili.\n3. Saa sita mchana ni saa ngapi?",
          "answer": "1. 10:00 PM.\n2. Saa mbili usiku.\n3. 12:00 PM."
        },
        {
          "title": "Dakika · Kamili, robo, nusu",
          "rule": "Kwa kasoro, taja saa inayofuata na dakika zilizobaki.",
          "body": "saa moja kamili asubuhi\nsaa mbili na robo asubuhi\nsaa moja na nusu asubuhi\nsaa kumi na moja kasoro robo alasiri\nsaa tatu na dakika kumi na mbili asubuhi\nsaa tisa kasoro dakika ishirini mchana",
          "english": "07:00\n08:15\n07:30\n16:45\n09:12\n14:40",
          "question": "1. Sema 10:30.\n2. Sema 04:55 karibu na alfajiri.\n3. Kwa nini tunataja saa inayofuata kwa kasoro?",
          "answer": "1. Saa nne na nusu asubuhi.\n2. Saa kumi na moja kasoro dakika tano alfajiri.\n3. Kwa sababu tunahesabu dakika zilizobaki kabla ya saa inayofuata."
        },
        {
          "title": "Wakati uliopo · Present -na-",
          "rule": "Kiambishi cha nafsi + -na- + kitenzi. Mfano: ninakula, ninakunywa.",
          "body": "Mimi: ni-na-amka → ninaamka\nWewe: u-na-oga → unaoga\nYeye: a-na-soma → anasoma\nSisi: tu-na-fanya kazi → tunafanya kazi\nNyinyi: m-na-kula → mnakula\nWao: wa-na-rudi → wanarudi",
          "english": "I · you · he/she · we · you (plural) · they",
          "question": "1. Jaza pengo: Sisi __nafanya kazi.\n2. Jaza pengo: Mimi __nasoma.\n3. Jaza pengo: Wao __narudi.",
          "answer": "1. tu- → tunafanya kazi.\n2. ni- → ninasoma.\n3. wa- → wanarudi."
        },
        {
          "title": "Wakati wa mazoea · Habitual hu-",
          "rule": "hu- + mzizi wa kitenzi. Mfano: hula, hunywa. Taja nafsi inapohitajika.",
          "body": "Mimi huamka kila siku.\nYeye hula kifungua kinywa.\nSisi husoma kila siku.\nWewe hunywa chai.",
          "english": "I usually wake up. · He/she usually eats breakfast. · We usually study. · You usually drink tea.",
          "question": "1. Badili: Yeye anakula kila siku. Tumia hu-.\n2. Badili: Mimi ninaamka kila siku. Tumia hu-.\n3. Badili: Sisi tunakunywa chai kila siku.",
          "answer": "1. Yeye hula kila siku.\n2. Mimi huamka kila siku.\n3. Sisi hunywa chai kila siku."
        },
        {
          "title": "Mpangilio · Sequencing",
          "rule": "Tumia na, kwanza, kisha, halafu, baadaye, mwisho au mwishowe.",
          "body": "Kwanza, ninaamka.\nHalafu, ninaoga.\nKisha, ninakwenda kazini.\nMwishowe, ninalala.\nNinaoga na ninavaa.\nBaadaye, ninaenda kazini.\nMwisho wa siku, ninalala.",
          "english": "First · then · after that · finally · and · later · at the end of the day",
          "question": "1. Ni neno gani linaonyesha tendo la mwisho?\n2. Jaza pengo: __, ninaamka. Halafu, ninaoga.\n3. Kamilisha: Kwanza ninaamka. __, ninaoga.",
          "answer": "1. Mwishowe.\n2. Kwanza.\n3. Halafu au kisha."
        },
        {
          "title": "Linganisha -na- na hu-",
          "rule": "-na- hubadilika kwa nafsi; hu- haibadiliki. -na- pia inaweza kueleza mazoea pamoja na kila siku.",
          "body": "Ninaamka sasa.\nMimi huamka kila siku.\nWewe huamka kila siku.\nYeye huamka kila siku.",
          "english": "I am waking up now.\nI wake up every day.\nYou wake up every day.\nHe/she wakes up every day.",
          "question": "1. Badili: Mimi ninaswaki meno → Wewe, Yeye, Sisi.\n2. Tunga sentensi moja ya -na- na moja ya hu-.",
          "answer": "1. Unaswaki meno; anaswaki meno; tunaswaki meno.\n2. Mfano: Ninaamka sasa. Mimi huamka kila siku."
        },
        {
          "title": "Shughuli na saa · Daily activities",
          "rule": "Eleza shughuli na saa yake.",
          "body": "Ninaamka saa kumi na mbili asubuhi.\nNinaswaki meno.\nNinaoga na ninavaa nguo.\nNinakula kifungua kinywa saa moja asubuhi.\nNinaenda chuo saa moja na nusu asubuhi.\nAlasiri ninafanya kazi za shule.\nNinalala saa nne usiku.",
          "english": "I wake up at 06:00.\nI brush my teeth.\nI shower and get dressed.\nI eat breakfast at 07:00.\nI go to university at 07:30.\nIn the late afternoon I do schoolwork.\nI sleep at 22:00.",
          "question": "Unaamka saa ngapi? Unakula nini asubuhi? Unalala saa ngapi?",
          "answer": "Majibu ya mwanafunzi; tumia sentensi kamili na sehemu ya siku."
        }
      ],
      "notes": "Show one rule at a time, ask learners to try the question before revealing the answer."
    },
    {
      "id": "vocabulary",
      "type": "reading",
      "kicker": "Msamiati · Vocabulary",
      "title": "Shughuli za kila siku",
      "content": "kuamka · wake up\nkupiga mswaki · brush teeth\nkunawa uso · wash one's face\nkutandika kitanda · make the bed\nkuoga · bathe\nkuvaa nguo · get dressed\nkiamsha kinywa · breakfast\nchuo kikuu · university\nmihadhara · lectures\nkupumzika · rest\nkazi za nyumbani · household chores\nkulala · sleep\nkuswaki meno · brush teeth\nkula kifungua kinywa · eat breakfast\nkwenda chuo · go to university\nkufanya kazi za shule · do schoolwork\nkurudi nyumbani · return home",
      "english": "Read aloud and practise in pairs.",
      "prompt": "Unasemaje ‘to brush teeth’ kwa Kiswahili?",
      "answer": "Kupiga mswaki."
    },
    {
      "id": "music",
      "type": "music",
      "kicker": "Muziki · Music",
      "title": "Tunasoma Saa Pamoja",
      "audio": SWAHILI_MUSIC_TRACKS.find(track => track.id === "swahili-a1-day-13"),
      "questions": [
        {
          "prompt": "Mhusika anaamka saa ngapi?",
          "answer": "Saa kumi na mbili asubuhi."
        },
        {
          "prompt": "Na robo ni dakika ngapi?",
          "answer": "Dakika kumi na tano."
        },
        {
          "prompt": "Na nusu ni dakika ngapi?",
          "answer": "Dakika thelathini."
        },
        {
          "prompt": "Saa tatu kasoro robo ni saa ngapi kwa mfumo wa kawaida (asubuhi)?",
          "answer": "08:45."
        }
      ]
    },
    {
      "id": "radio",
      "type": "media-pending",
      "kicker": "Kusikiliza · Falowen Radio",
      "title": "Falowen Radio · Kutaja Saa na Shughuli za Kila Siku",
      "content": "Kipindi cha Falowen Radio kitaongezwa baadaye.",
      "english": "Podcast and episode-specific activities will be connected when supplied.",
      "status": "pending-media"
    },
    {
      "id": "listening",
      "type": "teacher-listening",
      "kicker": "Kusikiliza · Recorded listening",
      "title": "Sikiliza ratiba ya kazi",
      "content": "Sikiliza mazungumzo mara mbili. Chagua jibu sahihi: A, B au C.",
      "english": "Open the related Campus recording and listen twice. Discuss the five questions before revealing the answers.",
      "notes": "Play the linked Campus recording before showing the dialogue. Transcript:\nA: Hujambo jirani.\nB: Sijambo hujambo.\nA: Saa ngapi sasa?\nB: Saa tatu asubuhi.\nA: Unakwenda wapi sasa hivi?\nB: Ninakwenda kazini mjini.\nA: Unafanya kazi gani?\nB: Mimi ni mwalimu wa shule.\nA: Unaanza kazi saa ngapi?\nB: Ninaanza saa nne kamili.\nA: Unamaliza kazi saa ngapi?\nB: Ninamaliza saa kumi jioni.\nA: Unarudi nyumbani saa ngapi?\nB: Ninafika nyumbani saa kumi na moja.\nA: Unafanya nini usiku?\nB: Ninapika chakula na kulala.\nA: Safari njema kazini leo.\nB: Asante sana kwaheri.\n\nTutor references:\n1. Saa ngapi sasa?\nSaa tatu asubuhi.\n2. B anafanya kazi gani?\nNi mwalimu wa shule.\n3. B anaanza kazi saa ngapi?\nSaa nne kamili.\n4. B anamaliza kazi saa ngapi?\nSaa kumi jioni.\n5. B anafika nyumbani saa ngapi?\nSaa kumi na moja.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-13?view=hoeren",
      "comprehension": [
        {
          "prompt": "Saa ngapi sasa?",
          "choices": [
            "Saa mbili asubuhi.",
            "Saa nne asubuhi.",
            "Saa tatu asubuhi."
          ],
          "answer": "Saa tatu asubuhi."
        },
        {
          "prompt": "B anafanya kazi gani?",
          "choices": [
            "Ni mwalimu wa shule.",
            "Ni daktari.",
            "Ni muuzaji."
          ],
          "answer": "Ni mwalimu wa shule."
        },
        {
          "prompt": "B anaanza kazi saa ngapi?",
          "choices": [
            "Saa tatu kamili.",
            "Saa nne kamili.",
            "Saa tano kamili."
          ],
          "answer": "Saa nne kamili."
        },
        {
          "prompt": "B anamaliza kazi saa ngapi?",
          "choices": [
            "Saa kumi jioni.",
            "Saa tisa alasiri.",
            "Saa kumi na moja jioni."
          ],
          "answer": "Saa kumi jioni."
        },
        {
          "prompt": "B anafika nyumbani saa ngapi?",
          "choices": [
            "Saa nane.",
            "Saa kumi.",
            "Saa kumi na moja."
          ],
          "answer": "Saa kumi na moja."
        }
      ]
    },
    {
      "id": "ruth-asha-reading",
      "type": "reading",
      "kicker": "Kusoma · Class warm-up",
      "title": "Siku ya Asha",
      "content": "Asha anaamka saa kumi na mbili kamili asubuhi. Anaoga na anavaa nguo. Anakula kifungua kinywa saa moja kamili asubuhi. Anaenda chuo saa moja na nusu. Alasiri anafanya kazi za shule. Analala saa tatu kamili usiku.",
      "english": "Asha wakes up at exactly 6 a.m. She showers and gets dressed. She eats breakfast at 7 a.m. She goes to university at 7:30 a.m. In the late afternoon she does schoolwork. She goes to sleep at 9 p.m.",
      "prompt": "Asha anaamka saa ngapi?\nAsha anakula kifungua kinywa saa ngapi?\nAsha anafanya nini alasiri?\nAsha analala saa ngapi?",
      "answer": "Saa kumi na mbili asubuhi.\nSaa moja asubuhi.\nAnafanya kazi za shule.\nSaa tatu usiku.",
      "notes": "Dr. Ruth, slides 41–42. Read aloud, then silently; answer in full sentences. Continue to the existing marked reading."
    },
    {
      "id": "reading",
      "type": "reading-text",
      "kicker": "Kusoma · Reading",
      "title": "Ratiba yangu ya kila siku",
      "content": "Kila siku ninaamka saa 12:00 asubuhi. Ninapiga mswaki, ninanawa uso na ninatandika kitanda changu. Kisha ninaoga na kuvaa nguo zangu. Saa 1:30 asubuhi ninakula kiamsha kinywa. Ninakula mkate na kunywa chai.\n\nBaada ya hapo, ninaenda chuo kikuu kwa basi. Nina mihadhara kuanzia saa 2:30 asubuhi hadi saa 8:00 mchana. Saa 8:30 mchana ninarudi nyumbani na kula chakula cha mchana. Baada ya chakula cha mchana, ninapumzika kidogo na kufanya kazi za nyumbani.\n\nSaa 2:00 usiku ninakula chakula cha jioni. Baada ya chakula cha jioni, ninaangalia televisheni au kusikiliza muziki. Saa 4:00 usiku ninaenda kitandani kulala.",
      "english": "Read the passage and answer the five multiple-choice questions. The times use the Kiswahili clock.",
      "prompt": "Mhusika anaamka saa ngapi?",
      "answer": "Saa 12:00 asubuhi.",
      "notes": "1. Mhusika anaamka saa ngapi?\nA. Saa 1:00 asubuhi.\nB. Saa 12:00 asubuhi.\nC. Saa 2:00 asubuhi.\nJibu: B. Saa 12:00 asubuhi.\n\n2. Mhusika anakula na kunywa nini wakati wa kiamsha kinywa?\nA. Mkate na maziwa.\nB. Matunda na kahawa.\nC. Mkate na chai.\nJibu: C. Mkate na chai.\n\n3. Mhusika anaenda chuo kikuu kwa usafiri gani?\nA. Kwa basi.\nB. Kwa baiskeli.\nC. Kwa treni.\nJibu: A. Kwa basi.\n\n4. Mhusika anarudi nyumbani saa ngapi?\nA. Saa 6:30 mchana.\nB. Saa 8:30 mchana.\nC. Saa 9:30 mchana.\nJibu: B. Saa 8:30 mchana.\n\n5. Mhusika anafanya nini baada ya chakula cha jioni?\nA. Anasoma vitabu au anaandika barua.\nB. Anapika chakula au anasafisha chumba.\nC. Anaangalia televisheni au anasikiliza muziki.\nJibu: C. Anaangalia televisheni au anasikiliza muziki.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-13?view=lesen",
      "readingInstruction": "Chagua jibu sahihi: A, B au C. Tumia saa za Kiswahili.",
      "choices": [
        [
          "Saa 1:00 asubuhi.",
          "Saa 12:00 asubuhi.",
          "Saa 2:00 asubuhi."
        ],
        [
          "Mkate na maziwa.",
          "Matunda na kahawa.",
          "Mkate na chai."
        ],
        [
          "Kwa basi.",
          "Kwa baiskeli.",
          "Kwa treni."
        ],
        [
          "Saa 6:30 mchana.",
          "Saa 8:30 mchana.",
          "Saa 9:30 mchana."
        ],
        [
          "Anasoma vitabu au anaandika barua.",
          "Anapika chakula au anasafisha chumba.",
          "Anaangalia televisheni au anasikiliza muziki."
        ]
      ]
    },
    {
      "id": "dialogue",
      "type": "dialogue",
      "kicker": "Kuzungumza · Model dialogue",
      "title": "Mazungumzo · Saa na kazi",
      "content": "A: Hujambo jirani.\nB: Sijambo hujambo.\nA: Saa ngapi sasa?\nB: Saa tatu asubuhi.\nA: Unakwenda wapi sasa hivi?\nB: Ninakwenda kazini mjini.\nA: Unafanya kazi gani?\nB: Mimi ni mwalimu wa shule.\nA: Unaanza kazi saa ngapi?\nB: Ninaanza saa nne kamili.\nA: Unamaliza kazi saa ngapi?\nB: Ninamaliza saa kumi jioni.\nA: Unarudi nyumbani saa ngapi?\nB: Ninafika nyumbani saa kumi na moja.\nA: Unafanya nini usiku?\nB: Ninapika chakula na kulala.\nA: Safari njema kazini leo.\nB: Asante sana kwaheri.",
      "english": "Read in pairs and switch roles. Change the details and repeat.",
      "comprehension": [
        {
          "prompt": "Saa ngapi sasa?",
          "answer": "Saa tatu asubuhi."
        },
        {
          "prompt": "B anafanya kazi gani?",
          "answer": "Ni mwalimu wa shule."
        },
        {
          "prompt": "B anaanza kazi saa ngapi?",
          "answer": "Saa nne kamili."
        },
        {
          "prompt": "B anamaliza kazi saa ngapi?",
          "answer": "Saa kumi jioni."
        },
        {
          "prompt": "B anafika nyumbani saa ngapi?",
          "answer": "Saa kumi na moja."
        }
      ]
    },
    {
      "id": "scenario",
      "type": "scenario",
      "kicker": "Kuzungumza · Scenario",
      "title": "Siku Yangu · Student exchange",
      "content": "Unaamka saa ngapi?\nUnakula nini asubuhi?\nUnaenda wapi mchana?\nUnafanya nini jioni?\nUnalala saa ngapi?\nRipoti: Mwenzangu anaamka saa…",
      "english": "Student exchange scenario: tell a Tanzanian partner about your usual weekday, using times and sequencing words.",
      "prompt": "Unaulizaje wakati wa kuamka?",
      "answer": "Unaamka saa ngapi?",
      "notes": "Interview in pairs; each student reports one answer about the partner. Use 5 minutes."
    },
    {
      "id": "writing",
      "type": "writing",
      "kicker": "Kuandika · Writing",
      "title": "Kuandika · Siku Yangu",
      "content": "Class warm-up: write five sentences with two times.\nSay when you wake up.\nDescribe breakfast, school or work, and lunch.\nExplain what you do in the evening and when you sleep.\nUse kwanza, halafu, kisha and mwishowe.",
      "english": "Andika kuhusu siku yako. Write 6–8 short sentences about your usual day with at least four Swahili clock times and sequencing words.",
      "prompt": "Onyesha mfano.",
      "answer": "Mfano: Mimi huamka saa kumi na mbili asubuhi. Kwanza, ninaoga na kupiga mswaki. Halafu, hula kifungua kinywa saa moja asubuhi. Ninaenda kazini saa mbili asubuhi. Hula chakula cha mchana saa sita mchana. Kisha, hurudi nyumbani saa kumi na moja jioni. Mwishowe, hulala saa nne usiku. Kubali ratiba nyingine sahihi; angalia angalau saa nne, viunganishi na sentensi 6–8.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-13?view=schreiben",
      "notes": "Dr. Ruth’s five-sentence class exercise is preparation; keep the existing 6–8 sentence assessed workbook unchanged."
    },
    {
      "id": "presentation",
      "type": "presentation",
      "kicker": "Uwasilishaji · Class presentation",
      "title": "Siku Yangu",
      "content": "Taja saa unayoamka.\nEleza shughuli za asubuhi na mchana.\nEleza shughuli za jioni na saa unayolala.\nTumia angalau saa nne na viunganishi vitatu.",
      "english": "Give a 45–60 second oral or audiovisual presentation about your usual weekday.",
      "notes": "Use the student exchange scenario. Invite classmates to ask one question.",
      "listeningWorkbookUrl": "https://www.falowen.app/campus/course/swahili/day-13?view=submit"
    }
  ]
});
