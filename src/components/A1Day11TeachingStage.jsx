import { useState } from "react";
import "./A1Day11TeachingStage.css";

const TIMES = [
  [6, 0, "sechs Uhr", "six o'clock", "At a full hour, say the hour + Uhr."],
  [6, 15, "Viertel nach sechs", "quarter past six", "nach = after the current hour."],
  [6, 30, "halb sieben", "half past six", "halb names the NEXT hour: sieben, not sechs."],
  [6, 45, "Viertel vor sieben", "quarter to seven", "vor = before the next hour."],
  [7, 30, "halb acht", "half past seven", "Thirty minutes before eight."],
  [1, 0, "ein Uhr", "one o'clock", "Say ein Uhr, not eins Uhr."],
];
const SCHEDULE = [
  ["um", "at", "Der Kurs beginnt um 8 Uhr.", "The course starts at 8.", "point"],
  ["ab", "starting at", "Das Museum ist ab 10 Uhr geöffnet.", "The museum is open from 10 onward.", "from"],
  ["von … bis", "from … to", "Ich lerne von 8 bis 10 Uhr.", "I study from 8 to 10.", "range"],
  ["bis", "until", "Der Laden ist bis 10 Uhr geöffnet.", "The shop is open until 10.", "until"],
  ["vor", "before", "Ich komme vor 8 Uhr.", "I arrive before 8.", "before"],
  ["nach", "after", "Ich komme nach 8 Uhr.", "I arrive after 8.", "after"],
];
const DAYPARTS = [
  ["🌅","morgens","in the morning","07:00","Ich stehe morgens auf.","I get up in the morning."],
  ["☀️","vormittags","before noon","10:00","Vormittags lerne ich Deutsch.","I study German before noon."],
  ["🍽️","mittags","at midday","12:30","Mittags esse ich.","I eat at midday."],
  ["🛒","nachmittags","in the afternoon","16:00","Nachmittags kaufe ich ein.","I shop in the afternoon."],
  ["🌆","abends","in the evening","19:00","Abends sehe ich fern.","I watch TV in the evening."],
  ["🌙","nachts","at night","23:00","Nachts schlafe ich.","I sleep at night."],
];
const VERBS = [
  ["auf","stehen","stehe","Ich","um 6 Uhr","get up","I get up at 6."],
  ["an","fangen","fängt","Der Kurs","um 9 Uhr","start","The course starts at 9."],
  ["ein","kaufen","kaufe","Ich","nachmittags","shop","I shop in the afternoon."],
  ["fern","sehen","sehe","Ich","abends","watch TV","I watch TV in the evening."],
  ["ab","holen","hole","Ich","Anna um 16 Uhr","pick up","I pick Anna up at 4 p.m."],
  ["an","rufen","rufe","Ich","meine Mutter","call","I call my mother."],
];
const ROUTINE = [
  ["🌅","06:30","Morgens stehe ich um halb sieben auf.","I get up at half past six."],
  ["📚","08:00–10:00","Von 8 bis 10 Uhr habe ich Deutschunterricht. Der Unterricht fängt um 8 Uhr an.","I have German class from 8 to 10. The lesson starts at 8."],
  ["🏠","danach","Nach dem Unterricht gehe ich nach Hause.","After class I go home."],
  ["🍽️","mittags","Mittags esse ich mit meiner Familie.","At midday I eat with my family."],
  ["🛒","nachmittags","Nachmittags kaufe ich ein.","In the afternoon I go shopping."],
  ["📺","abends","Abends sehe ich fern.","In the evening I watch TV."],
  ["🌙","22:00","Um 22 Uhr gehe ich schlafen.","I go to sleep at 10 p.m."],
];
const PRACTICE = [
  ["Wie spät ist es um 7:30?", "Es ist halb acht. (Half past seven.)"],
  ["Der Laden ist von 8 bis 10 Uhr geöffnet. Kann ich um 11 Uhr kommen?", "Nein. Der Laden ist nur bis 10 Uhr geöffnet."],
  ["Was passt zu 16:00: vormittags oder nachmittags?", "nachmittags — in the afternoon"],
  ["Bilde einen Satz: ich / um 6 Uhr / aufstehen.", "Ich stehe um 6 Uhr auf."],
  ["Wann beginnt Annas Deutschunterricht? Was macht sie nachmittags?", "Um 8 Uhr. Nachmittags kauft sie ein."],
];
const point = (angle, radius) => {
  const a = (angle - 90) * Math.PI / 180;
  return [100 + radius * Math.cos(a), 100 + radius * Math.sin(a)];
};
export function Day11Clock({ hour, minute }) {
  const hand = (angle, radius, color, width) => {
    const [x,y] = point(angle,radius);
    return <line x1="100" y1="100" x2={x} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round"/>;
  };
  return <svg viewBox="0 0 200 200" role="img" aria-label={`Analog clock ${hour}:${String(minute).padStart(2,"0")}`} className="day11-clock">
    <circle cx="100" cy="100" r="94" fill="#fff" stroke="#1e3a8a" strokeWidth="3"/>
    {Array.from({length:60},(_,i)=>{const [x1,y1]=point(i*6, i%5===0?84:89);const [x2,y2]=point(i*6,92);return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth={i%5===0?2:1}/>;})}
    {Array.from({length:12},(_,i)=>{const n=i+1;const [x,y]=point(n*30,70);return <text key={n} x={x} y={y} dominantBaseline="middle" textAnchor="middle" fontSize="14" fontWeight="700" fill="#172554">{n}</text>;})}
    {hand((hour%12)*30+minute/2,45,"#1e40af",7)}
    {hand(minute*6,75,"#be123c",4)}
    <circle cx="100" cy="100" r="5" fill="#172554"/>
  </svg>;
}
function Timeline({ kind }) {
  const from = kind==="from"||kind==="after", until=kind==="until"||kind==="before";
  const x = kind==="from"||kind==="until"?150:70;
  return <svg viewBox="0 0 220 45" role="img" aria-label={kind+" time illustration"} className="day11-timeline">
    <path d="M10 17H210" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round"/>
    {kind==="range"?<path d="M70 17H150" stroke="#0f766e" strokeWidth="7" strokeLinecap="round"/>:null}
    {from||until?<><path d={`M${x} 17H${from?205:15}`} stroke="#0f766e" strokeWidth="6" strokeLinecap="round"/><path d={from?"M196 10L205 17L196 24":"M24 10L15 17L24 24"} fill="none" stroke="#0f766e" strokeWidth="3"/></>:null}
    {kind==="point"?<circle cx="70" cy="17" r="6" fill="#1d4ed8"/>:null}
    {kind==="range"?<><circle cx="70" cy="17" r="4" fill="#0f766e"/><circle cx="150" cy="17" r="4" fill="#0f766e"/></>:null}
    {from||until?<circle cx={x} cy="17" r="5" fill={kind==="before"||kind==="after"?"#fff":"#0f766e"} stroke="#0f766e" strokeWidth="2"/>:null}
    <text x="70" y="39" textAnchor="middle" fill="#334155" fontSize="12">8:00</text><text x="150" y="39" textAnchor="middle" fill="#334155" fontSize="12">10:00</text>
  </svg>;
}
function Practice({ index }) {
  const [revealed,setRevealed]=useState(false);
  return <div className="day11-practice"><div><small>Jetzt du · Your turn</small><strong lang="de">{PRACTICE[index][0]}</strong>{revealed&&<p aria-live="polite">{PRACTICE[index][1]}</p>}</div><button type="button" onClick={()=>setRevealed(v=>!v)} aria-expanded={revealed}>{revealed?"Hide answer":"Reveal answer"}</button></div>;
}
export default function A1Day11TeachingStage({ stage }) {
  const index=Number(stage.id.split("-").pop())-1;
  const [selected,setSelected]=useState(0);
  const [hour,minute,de,en,rule]=TIMES[selected%TIMES.length];
  const [prefix,verb,conjugated,subject,details,meaning,translation]=VERBS[selected%VERBS.length];
  return <section className="day11-teach" aria-label="A1 Day 11 visual teaching">
    <h1>{stage.title}</h1>
    {index===0&&<>
      <div className="day11-rule"><strong>Wie spät ist es?</strong> — What time is it? <span>Answer: Es ist …</span></div>
      <div className="day11-clock-layout"><Day11Clock hour={hour} minute={minute}/><div className="day11-clock-copy"><span className="day11-digital">{String(hour).padStart(2,"0")}:{String(minute).padStart(2,"0")}</span><strong lang="de">Es ist {de}.</strong><span>{en}</span><p>{rule}</p><small><b className="day11-hour">Blue = hour hand</b> · <b className="day11-minute">Red = minute hand</b></small></div></div>
      <div className="day11-choices">{TIMES.map(([h,m],i)=><button type="button" aria-pressed={i===selected} key={h+":"+m} onClick={()=>setSelected(i)}>{String(h).padStart(2,"0")}:{String(m).padStart(2,"0")}</button>)}</div>
      <div className="day11-rule">Wann beginnt der Kurs? — <b>Der Kurs beginnt um sieben Uhr.</b> (The course starts at seven.)</div>
    </>}
    {index===1&&<>
      <div className="day11-rule"><strong>Wann? Wie lange?</strong> — When? For how long? Choose the time word by its meaning.</div>
      <div className="day11-grid">{SCHEDULE.map(([word,meaning,de,en,kind])=><article className="day11-card" key={word}><strong>{word} <small>· {meaning}</small></strong><Timeline kind={kind}/><b lang="de">{de}</b><span>{en}</span></article>)}</div>
      <div className="day11-rule"><b>Viertel vor acht = exactly 07:45.</b> Vor 8 Uhr = any earlier time. <br/>am Montag = on Monday · ab Montag = starting Monday · von Montag bis Freitag = Monday to Friday.</div>
    </>}
    {index===2&&<>
      <div className="day11-rule">These words describe approximate parts of the day, not fixed time boundaries.</div>
      <div className="day11-grid">{DAYPARTS.map(([icon,word,en,time,de,translation])=><article className="day11-card" key={word}><div className="day11-daypart"><span aria-hidden="true">{icon}</span><strong>{word}<small> · e.g. {time}</small></strong></div><span>{en}</span><b lang="de">{de}</b><span>{translation}</span></article>)}</div>
      <div className="day11-rule"><b>morgen = tomorrow</b> · <b>morgens = in the morning(s)</b>. Am Nachmittag habe ich einen Termin. — I have an appointment in the afternoon.</div>
    </>}
    {index===3&&<>
      <div className="day11-rule">In a statement, conjugate the verb in position 2 and move the separable prefix to the end.</div>
      <div className="day11-choices">{VERBS.map(([p,v],i)=><button type="button" key={p+v} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{p+v}</button>)}</div>
      <div className="day11-verb-demo"><div><strong><span className="day11-prefix">{prefix}</span>{verb}</strong><small>{meaning}</small></div><span aria-hidden="true">↓</span><div className="day11-sentence" lang="de"><span>{subject}</span><b>{conjugated}</b><span>{details}</span><b className="day11-prefix">{prefix}.</b></div><div className="day11-legend">Subject · <b>conjugated verb</b> · details · <b className="day11-prefix">prefix at the end</b></div><span>{translation}</span></div>
      <div className="day11-rule"><b>Am Montag stehe ich um 6 Uhr auf.</b> Time first → verb still second. <br/>ab 10 Uhr = starting at 10; abholen = to pick up.</div>
    </>}
    {index===4&&<>
      <div className="day11-rule"><strong>Anna erzählt:</strong> Read her routine aloud, then describe your own.</div>
      <div className="day11-routine">{ROUTINE.map(([icon,time,de,en])=><article key={time}><span className="day11-routine-time"><span aria-hidden="true">{icon}</span> {time}</span><div><b lang="de">{de}</b><span>{en}</span></div></article>)}</div>
      <div className="day11-rule">Next: the existing Lesen and Hören workbook. These classroom examples are practice only.</div>
    </>}
    <Practice key={stage.id} index={index}/>
  </section>;
}
