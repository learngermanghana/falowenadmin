import "./A1Day6TeachingStage.css";
import "./A1ClassroomCards.css";

const tones = ["blue", "teal", "violet"];

export default function A1ClassroomCards({ items, ordered = false }) {
  const List = ordered ? "ol" : "ul";
  return <List className="a1-day6-card-grid a1-classroom-cards">
    {items.map((item, index) => (
      <li key={index} className={`a1-day6-family-card a1-day6-${tones[index % tones.length]}`}>
        <span>{item}</span>
      </li>
    ))}
  </List>;
}
