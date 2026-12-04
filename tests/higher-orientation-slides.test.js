import test from "node:test";
import assert from "node:assert/strict";
import { getSlidesByCourse, getTeachingSlideById, getTeachingSlideByAssignmentId, getSlideNavigation } from "../src/data/teachingSlides.js";

for (const level of ["A2", "B1"]) {
  test(level + " Day 0 is available without changing the 28 teaching days", () => {
    const id = level.toLowerCase() + "-orientation";
    const slide = getTeachingSlideById(id);
    assert.equal(slide.course, level);
    assert.equal(slide.dayNumber, 0);
    assert.equal(getTeachingSlideByAssignmentId(level + "-ORIENTATION"), slide);
    assert.equal(getSlidesByCourse(level).length, 28);
    const all = getSlidesByCourse(level, { includeOrientation: true });
    assert.equal(all.length, 29);
    assert.equal(all[0], slide);
    assert.equal(getSlideNavigation(id, level).next.dayNumber, 1);
  });
}
