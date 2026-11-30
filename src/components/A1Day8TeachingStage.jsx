import "./A1Day6TeachingStage.css";

const places = [
  { question: "Woher kommst du?", example: "Ich komme aus Ghana.", tone: "blue" },
  { question: "Wo wohnst du?", example: "Ich wohne in Accra.", tone: "teal" },
  { question: "Wohin fährst du?", example: "Ich fahre nach Deutschland.", tone: "violet" },
];

const languages = [
  { question: "ich spreche", example: "Ich spreche Englisch.", tone: "blue" },
  { question: "du sprichst", example: "Du sprichst Deutsch.", tone: "teal" },
  { question: "man spricht", example: "In Deutschland spricht man Deutsch.", tone: "violet" },
];

export default function A1Day8TeachingStage({ step, dialogue }) {
  const intro = step === "intro";
  const language = step === "languages";
  if (step === "dialogue") {
    return <section className="a1-day6-page" lang="de">
      <span className="a1-day6-eyebrow">Sprechen · Partnerarbeit</span>
      <h1>{dialogue.title}</h1>
      <p className="a1-day6-lead">Spielt den Dialog zu zweit. Tauscht dann die Rollen und ändert die Länder und Sprachen.</p>
      <div className="a1-day6-card-grid">
        {dialogue.turns.map((turn, index) => (
          <article key={turn.questionDe} className={`a1-day6-family-card a1-day6-${places[index].tone}`}>
            <strong>{turn.questionDe}</strong>
            <span>{turn.answerDe}</span>
          </article>
        ))}
      </div>
    </section>;
  }

  return <section className="a1-day6-page" lang="de">
    <span className="a1-day6-eyebrow">{intro ? "A1 · Day 8" : "Grammatik"}</span>
    <h1>{intro ? "Länder und Sprachen" : language ? "Welche Sprachen sprichst du?" : "Woher, wo oder wohin?"}</h1>
    {intro && <p className="a1-day6-lead">Sprich über deine Herkunft, deinen Wohnort und deine Reiseziele.</p>}
    <div className={intro ? "a1-day6-topics" : "a1-day6-card-grid"}>
      {(language ? languages : places).map(({ question, example, tone }) => (
        <article key={question} className={`a1-day6-family-card a1-day6-${tone}`}>
          <strong>{question}</strong>
          <span>{example}</span>
        </article>
      ))}
    </div>
    {step === "places" && <p className="a1-day6-rule"><b>Wohin?</b> Nach Berlin, nach Deutschland, in die Schweiz. <b>Wo?</b> In der Schweiz.</p>}
    {language && <p className="a1-day6-rule">Ich spreche · du sprichst · er/sie spricht · wir sprechen</p>}
  </section>;
}
