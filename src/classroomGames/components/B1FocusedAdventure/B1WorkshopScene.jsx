import React from "react";

export const B1_WORKSHOP_PROPS = [
  {id: "photo", icon: "📷", label: "Foto", position: 30},
  {id: "notes", icon: "📝", label: "Notizen", position: 54},
  {id: "tools", icon: "🛠", label: "Werkzeug", position: 76},
];

function EmptyWorkshopPhoto() {
  return <svg viewBox="0 0 180 107" role="img" aria-label="Altes Foto: Die leere Werkstatt">
    <rect width="180" height="107" fill="#d8b88d" />
    <path d="M0 0h180v70H0z" fill="#b49a79" />
    <path d="M0 70h180v37H0z" fill="#8c7259" />
    <path d="M0 107 60 70m-6 37 22-37m40 37-18-37m67 37-49-37" fill="none" stroke="#695440" opacity=".65" />
    <path d="M14 17h42v43H14z" fill="#e9d7aa" stroke="#604b38" strokeWidth="3" />
    <path d="M35 17v43M14 38h42M0 71h180" fill="none" stroke="#604b38" strokeWidth="2" />
    <path d="M77 90V26h67v64" fill="none" stroke="#84694f" strokeWidth="2" />
    <path d="M64 73 23 103h57l38-30z" fill="#edca87" opacity=".4" />
  </svg>;
}

function WorkshopObject({id}) {
  if (id === "photo") return <EmptyWorkshopPhoto />;
  const notes = id === "notes";
  return <svg viewBox="0 0 180 107" role="img" aria-label={notes ? "Beckers handschriftliche Notizen" : "Hammer und Schraubenschlüssel"}>
    <rect width="180" height="107" fill="#6c493d" />
    <path d="M0 25h180M0 44h180M0 72h180M0 92h180" stroke="#49302b" opacity=".65" />
    {notes ? <g transform="rotate(-6 90 53)">
      <path d="M48 14h82v79H48z" fill="#f4dfae" />
      <path d="M63 31h49M63 43h47M63 55h26M63 70h47M63 81h33" stroke="#9b7656" strokeWidth="2" strokeLinecap="round" />
      <path d="m54 69 3 3 5-7" fill="none" stroke="#3a5748" strokeWidth="2" />
    </g> : <>
      <path d="m43 80 44-46" stroke="#d59b58" strokeWidth="12" strokeLinecap="round" />
      <path d="m65 21 22-7 19 18-12 13z" fill="#b9ad9e" stroke="#3f3a37" strokeWidth="3" />
      <path d="m112 83 25-37m0 0 13-5 5-13-12 4-8-6 1-12-11 9-1 14z" fill="none" stroke="#c1b6a7" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
    </>}
  </svg>;
}

export function B1WorkshopScene({index, reviewing, finished, pickedProp, reply, plan, speaker}) {
  const prop = B1_WORKSHOP_PROPS[pickedProp];
  return <div className="b1-workshop-scene" data-workshop-stage={index}>
    {index === 0 && !reviewing && B1_WORKSHOP_PROPS.map((item, step) =>
      <span key={item.id} className="b1-workshop-spot" data-prop={item.id} style={{left: `${item.position}%`}} aria-hidden="true">
        <span>{item.icon}</span> {"ABC"[step]} <span className="b1-workshop-spot-label">· {item.label}</span>
      </span>
    )}
    {index === 0 && reviewing && prop && <>
      <span className="b1-workshop-spot is-selected" data-prop={prop.id} style={{left: `${prop.position}%`}} aria-hidden="true">{prop.icon}</span>
      <div className="b1-workshop-reveal" data-inspected-prop={prop.id}>
        <WorkshopObject id={prop.id} />
        <strong>{prop.id === "photo" ? "Die Werkstatt früher" : prop.id === "notes" ? "Beckers Notizen" : "Beckers Werkzeug"}</strong>
      </div>
    </>}
    {index === 1 && reply && <div className="b1-workshop-reveal b1-workshop-reply" aria-hidden="true"><strong>{speaker}</strong><span>{reply}</span></div>}
    {index === 2 && plan && !finished && <div className="b1-workshop-reveal b1-workshop-diary" aria-hidden="true"><strong>📖 Mein Tagebuch</strong><span>{plan}</span></div>}
  </div>;
}
