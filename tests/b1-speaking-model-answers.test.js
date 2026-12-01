import test from "node:test";
import assert from "node:assert/strict";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages, getSpeakingQuestionModel } from "../src/utils/teachingPresenter.js";

test("all 135 ordinary B1 source speaking questions keep complete models; Day 23 is a mock", () => {
  const slides = getSlidesByCourse("B1");
  assert.equal(slides.length, 28);
  const answers = new Set();

  const ordinary = slides.filter(slide => slide.dayNumber !== 23);
  assert.equal(ordinary.length, 27);
  for (const slide of ordinary) {
    assert.equal(slide.studentQuestionsDe.length, 5, `${slide.assignmentId} should retain five source questions`);
    assert.equal(slide.speakingModels.length, 5, `${slide.assignmentId} should retain five source models`);
    assert.deepEqual(slide.speakingModels.map((item) => item.questionDe), slide.studentQuestionsDe);

    for (const model of slide.speakingModels) {
      assert.ok(model?.modelAnswerDe.length > 70, `${slide.assignmentId}: ${model.questionDe}`);
      assert.doesNotMatch(model.modelAnswerDe, /\.\.\.|…/);
      assert.ok(!answers.has(model.modelAnswerDe), "Do not reuse generic answers");
      answers.add(model.modelAnswerDe);
    }

    const source = { questionModels: slide.speakingModels };
    for (const model of slide.speakingModels) {
      assert.deepEqual(getSpeakingQuestionModel(source, model.questionDe), model);
    }
    assert.equal(getSpeakingQuestionModel(source, "A new question"), null);
  }

  assert.equal(answers.size, 135);
  const mock = slides.find(slide => slide.dayNumber === 23);
  assert.match(mock.title, /Goethe B1 Speaking Mock/);
  assert.match(mock.objective, /three-part mock.*partner planning.*structured presentation.*follow-up questions/);
  assert.ok(mock.workbookConnection, "The mock must link to its existing digital practice");
});

test("B1 compound questions and required grammar have explicit answers", () => {
  const slides = getSlidesByCourse("B1");
  const answer = (day, index) => slides.find((s) => s.dayNumber === day).speakingModels[index].modelAnswerDe;
  assert.match(answer(1, 0), /weil.*Außerdem/s);
  assert.equal((answer(5, 1).match(/\?/g) || []).length, 4);
  assert.match(answer(5, 2), /ob die Wohnung noch frei ist/);
  assert.match(answer(7, 2), /Wegen ihres hohen Zuckergehalts/);
  assert.match(answer(7, 3), /Trotz meines vollen Terminkalenders/);
  assert.match(answer(9, 2), /damit.*indem/s);
  assert.match(answer(10, 3), /Je weniger.*desto/s);
  assert.match(answer(13, 3), /wurde.*gedreht/s);
});

test("each day's first answer stays on its own lesson topic", () => {
  const topics = ["Traumberuf", "Freundschaft", "Erfolgsgeschichte", "Online-Portale", "Besichtigungstermin", "Stadt", "Hausmannskost", "gesunde Lebensweise", "Work-Life-Balance", "digitale Auszeiten", "Teamspiele", "Abenteuer", "Filmbeispiel", "Präsenzunterricht", "Homeoffice", "Prüfungsangst", "Bürgerbüro", "Lehrers", "Alex Mensah", "Koch", "WG", "Partner", null, "konsumieren", "Online-Shopping", "Flug", "Wasser", "Energie"];
  for (const slide of getSlidesByCourse("B1").filter(item => item.dayNumber !== 23)) {
    assert.ok(slide.speakingModels[0].modelAnswerDe.includes(topics[slide.dayNumber - 1]), slide.assignmentId);
  }
});

test("other levels retain lesson-level model support", () => {
  for (const level of ["A1", "B2", "C1"]) {
    for (const slide of getSlidesByCourse(level)) {
      const stage = buildTeachingPresenterStages(slide).find((item) => item.type === "question-reveal");
      if (!stage) continue;
      assert.equal(stage.requiresQuestionModel, false);
      assert.ok(stage.supportItems.length > 0);
    }
  }
});
