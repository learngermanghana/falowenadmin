export const B2_WRITING_CRITERIA = [
  ["task", "Utimilifu wa kazi"],
  ["organization", "Mpangilio na muunganiko"],
  ["vocabulary", "Wigo wa msamiati na rejesta"],
  ["grammar", "Udhibiti wa sarufi"],
  ["mechanics", "Tahajia na uakifishaji"],
];
export const B2_SCORE_DESCRIPTORS = [
  "Hakuna ushahidi wa kutathmini.",
  "Ushahidi ni mdogo sana na unahitaji msaada mkubwa.",
  "Uwezo unaonekana kwa sehemu; kuna mapungufu makubwa.",
  "Inatosheleza kwa ujumla, ingawa kuna mapungufu yanayoonekana.",
  "Nzuri na thabiti; mapungufu machache hayaathiri ujumbe kwa kiasi kikubwa.",
  "Bora na thabiti; mahitaji yametimizwa kwa usahihi na ufanisi.",
];
export const B2_READING_IDS = ["main", "detail", "stance", "inference", "evidence"];
export function scoreB2PilotRubric(rubric) {
  const reading = rubric?.reading || {};
  const writing = rubric?.writing || {};
  const allReading = B2_READING_IDS.map(id => reading[id]);
  const allWriting = B2_WRITING_CRITERIA.map(([id]) => writing[id]);
  if (allReading.some(value => ![0, 5, 10].includes(value)) || allWriting.some(value => !Number.isInteger(value) || value < 0 || value > 5)) return null;
  return allReading.reduce((a, b) => a + b, 0) + 2 * allWriting.reduce((a, b) => a + b, 0);
}
