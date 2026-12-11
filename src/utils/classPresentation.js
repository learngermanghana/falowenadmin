import mockGuidingQuestions from "../../functions/a2MockGuidingQuestions.json" with { type: "json" };
export function presentationPrompt(task,choice=0){
 const selected=task.choices?.[choice]||task.choices?.[0];
 const source=task.presentationPractice||task;
 return {choice:selected?.id||"default",prompt:selected?.prompt||source.prompt,keywords:selected?String(selected.keywords||"").split(",").map(x=>x.trim()).filter(Boolean):source.keywords||source.structure?.map(x=>x.label)||[],questions:selected?(mockGuidingQuestions[selected.id]||[]):(source.branches||[]).map(x=>x.question).filter(Boolean)};
}
export function presentationContext(search,assignmentId){
 const p=new URLSearchParams(search);
 const classId=p.get("classRecordId")||p.get("classId")||"";
 const sessionId=p.get("sessionId")||"";
 const sessionDate=p.get("sessionDate")||"";
 const linkedAssignment=p.get("assignmentId");
 if(linkedAssignment&&linkedAssignment.toUpperCase()!==String(assignmentId||"").toUpperCase())return null;
 return /^[a-zA-Z0-9_-]{1,180}$/.test(classId)&&sessionId&&/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)&&/^(?:A2|B1)-\d+\.\d+$/.test(assignmentId||"")?{classId,sessionId,sessionDate,assignmentId}:null;
}


const PRESENTATION_MAX_SECONDS = 10 * 60;
export function presentationActivityTimer({ running, durationSeconds, remainingSeconds } = {}) {
 const duration = Number(durationSeconds);
 const selected = Number.isInteger(duration) && duration > 0 && duration <= PRESENTATION_MAX_SECONDS ? duration : 300;
 const remaining = Number(remainingSeconds);
 if (!Number.isInteger(remaining) || remaining < 0 || remaining > selected) {
  return { running:false, durationSeconds:selected, remainingSeconds:selected };
 }
 return { running:Boolean(running && remaining > 0), durationSeconds:selected, remainingSeconds:remaining };
}

export function studentPresentationTimer(timer) {
 if (!timer) return null;
 const { durationSeconds, remainingSeconds, running, endsAt, updatedAt } = timer;
 if (!Number.isInteger(durationSeconds) || durationSeconds <= 0 || durationSeconds > PRESENTATION_MAX_SECONDS
   || !Number.isInteger(remainingSeconds) || remainingSeconds < 0 || remainingSeconds > durationSeconds
   || (running && (!Number.isFinite(updatedAt) || updatedAt <= 0 || !Number.isFinite(endsAt)
     || endsAt <= updatedAt || endsAt - updatedAt > durationSeconds * 1000))) return null;
 return timer;
}


// Only an actual session matching the current lesson may supply a presentation context.
export function matchingPresentationSessions(sessions=[], assignmentId="") {
 const key=String(assignmentId).toUpperCase();
 return sessions.filter(session=>{
  const ids=[session.assignmentId,session.assignment_id,...[session.assignmentIds,session.assignments,session.chapterIds,session.curriculumIds].flatMap(value=>Array.isArray(value)?value:[])];
  return session.id && !session.superseded && !session.selfStudyOnly && session.sessionType!=="app_assessment" && !["cancelled","canceled","deleted","superseded"].includes(String(session.status||"").toLowerCase()) && Array.isArray(ids) && ids.some(id=>String(id).toUpperCase()===key);
 });
}
