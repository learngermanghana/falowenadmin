export const friendSongKey = "music/a1/day-09/Mein Bester Freund.mp3";

export const friendGrammar = {
  nominative: { label: "Nominative complement", color: "#9cf0b0" },
  verb: { label: "Verb", color: "#a8d6ff" },
  accusative: { label: "Accusative object", color: "#ffbc80" },
};

export function friendGrammarParts(line) {
  // These patterns are specific to the supplied Day 9 lyrics. Match the whole
  // phrase so that articles and adjectives keep the color of their noun.
  const patterns = {
    nominative: /\b(?:mein(?: bester)? (?:Freund|Hund|Bruder)|ein guter (?:Koch|Freund|Mann)|dein Freund|ein Bus)\b/gi,
    verb: /\b(?:ist|wird|bleibt|treffe|liebe|habe|brauche|kaufe|suche|finde|sehe|besuche|mag|nehme|bin|werde|bleibe)\b/gi,
    accusative: /\b(?:meinen (?:Freund|Hund|Schlüssel|Bruder)|einen (?:Hund|Tisch|Stuhl|Bus)|diesen Tag|dich)\b/gi,
  };
  const matches = Object.entries(patterns).flatMap(([role, pattern]) =>
    Array.from(line.matchAll(pattern), match => ({ role, text: match[0], index: match.index }))
  ).sort((a, b) => a.index - b.index);

  const parts = [];
  let offset = 0;
  for (const { role, text, index } of matches) {
    if (index > offset) parts.push({ text: line.slice(offset, index) });
    parts.push({ role, text });
    offset = index + text.length;
  }
  if (offset < line.length) parts.push({ text: line.slice(offset) });
  return parts;
}

// Canvas scene used by both the preview and the exported story video.
export function drawFriendGrammar(ctx, line, elapsed) {
  const {width, height} = ctx.canvas;
  const unit = Math.min(width, height);
  const phrases = friendGrammarParts(line);
  const progress = Math.max(0, Math.min(1, elapsed / .28));
  const wash = ctx.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, "#123743");
  wash.addColorStop(1, "#192341");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f3f8ff";
  ctx.font = `700 ${unit * .058}px system-ui, sans-serif`;
  ctx.fillText("Mein Bester Freund", width / 2, height * .15, width * .82);

  Object.entries(friendGrammar).forEach(([role, {label, color}], index) => {
    const y = height * (.245 + index * .148);
    const text = phrases.filter(part => part.role === role).map(part => part.text).join(" · ");
    ctx.fillStyle = "#102739";
    ctx.fillRect(width * .09, y, width * .82, height * .124);
    ctx.fillStyle = color;
    ctx.fillRect(width * .09, y, unit * .012, height * .124);
    ctx.font = `600 ${unit * .031}px system-ui, sans-serif`;
    ctx.fillText(label, width / 2, y + height * .033, width * .74);
    if (text) {
      ctx.save();
      ctx.globalAlpha *= .35 + .65 * progress;
      ctx.font = `750 ${unit * .052}px system-ui, sans-serif`;
      ctx.fillText(text, width / 2, y + height * (.083 + .01 * (1 - progress)), width * .74);
      ctx.restore();
    }
  });
}
