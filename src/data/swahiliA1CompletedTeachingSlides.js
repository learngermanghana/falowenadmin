import { A1_STUDY_SUPPORT } from "./swahiliA1StudySupport.js";

// The same original guided practice passage is available in the Campus workbook.
// The existing assessed workbook is a separate task; no answer keys are modified.
export function studyGrammarDetails(pack) {
  return pack.grammar.map(({title,rule,examples,question,answer}) => ({
    title,rule,body:examples.map(e=>e.swahili).join("\n"),
    english:examples.map(e=>e.english).join(" · "),question,answer,
  }));
}

export function studyReadingStage(pack) {
  return {id:"reading",type:"reading",kicker:"Kusoma · Lesen · Classroom practice",
    title:pack.reading.title,content:pack.reading.paragraphs.map(p=>p.map(([sw])=>sw).join(" ")).join("\n\n"),
    choices:pack.reading.questions.map(q=>q.choices),
    notes:"Read silently, share the paragraphs and reveal translations and answers only after the learners try."};
}

export function studyClassroomSupport(pack) {
  const [title,roleA,roleB] = pack.role;
  return {
    readingTitle:pack.reading.title,
    glossary:pack.reading.glossary,
    checks:pack.reading.questions.map(({prompt,answer})=>[prompt,answer]),
    guidedReading:{en:pack.reading.paragraphs.flat().map(([,en])=>en),
      evidence:pack.reading.questions.map(q=>q.evidence)},
    readingGrammar:{title:"Sarufi katika matumizi · Apply the grammar",instruction:"Try the rule before showing the model.",
      exercises:pack.grammar.map(({question,answer})=>[question,answer])},
    role:[title,roleA,roleB,pack.starters.join(" · ")],
    speakingGuide:{starters:pack.starters,situations:pack.situations},
    presentation:"Use the sentence starters to give a short individual presentation on today's topic. Invent details if you prefer.",
  };
}

export const A1_COMPLETED_TEACHING_SLIDES = Object.freeze(
  Object.values(A1_STUDY_SUPPORT).filter(pack=>![1,5].includes(pack.day)).map(pack=>{
    const day=pack.day;
    return {
      id:"swahili-day-"+day,course:"SWAHILI",language:"Kiswahili",level:"A1",
      day:"Day "+day,dayNumber:day,title:"Somo la "+day+" · "+pack.title,topic:pack.title,
      objective:pack.objective,assignmentId:"SWAHILI-DAY-"+day,
      workbookConnection:{workbookUrl:"https://www.falowen.app/campus/course/swahili/day-"+day,
        subtitle:"Continue Kiswahili Day "+day+" in Campus."},
      classroomSupport:studyClassroomSupport(pack),
      stages:[
        {id:"intro",type:"intro",kicker:"Utangulizi · Introduction",title:pack.title,
          heading:pack.title,english:pack.objective,content:pack.starters.join("\n"),
          notes:"Introduce the objective. Invite learners to try one sentence before reading."},
        {id:"music",type:"media-pending",kicker:"Muziki · Music",title:"Muziki",
          content:"Music recording will be added when supplied by the teacher."},
        {id:"listening",type:"media-pending",kicker:"Kusikiliza · Hören",title:"Kusikiliza",
          content:"Recorded listening activity will be added when supplied by the teacher."},
        studyReadingStage(pack),
        {id:"vocabulary",type:"vocabulary",kicker:"Msamiati · Vocabulary",title:"Maneno muhimu",
          content:pack.reading.glossary.map(([sw,en])=>sw+" · "+en).join("\n")},
        {id:"grammar",type:"grammar",kicker:"Sarufi · Grammatik",title:"Sarufi · "+pack.title,
          details:studyGrammarDetails(pack),notes:"Introduce one rule at a time. Model the examples, ask the quick-check question, then reveal its answer."},
        {id:"practice",type:"practice",kicker:"Mazoezi · Practice",title:"Tumia sarufi",
          content:pack.grammar.map(rule=>rule.question).join("\n"),notes:"Pair work: each learner tries one answer and explains the rule. Return to the grammar pages to reveal."},
        {id:"scenario",type:"scenario",kicker:"Kuzungumza · Role-play",title:pack.role[0],
          content:pack.role.slice(1,3).join("\n")},
        {id:"presentation",type:"presentation",kicker:"Uwasilishaji · Presentation",title:"Onyesha unachojua",
          content:pack.starters.join("\n")},
        {id:"writing",type:"writing",kicker:"Kuandika · Schreiben",title:"Kazi ya kuandika",
          content:pack.writing.join("\n"),notes:"Use the Campus writing prompt and existing submission workflow."},
        {id:"summary",type:"summary",kicker:"Hitimisho · Workbook",title:"Endelea kwenye workbook",
          content:"Review the grammar rules.\nComplete the Campus writing and assessed Lesen.\nMusic and recorded Hören will be linked when available."},
      ],
    };
  })
);
