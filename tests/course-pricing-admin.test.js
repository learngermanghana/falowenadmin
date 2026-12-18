import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseCoursePricing, getPromotionStatus, toPricingForm } from "../src/pages/coursePricingForm.js";

const day = Date.parse("2026-12-17T12:00:00Z");
const offer = () => ({
  ...toPricingForm(),
  "german-A1": "3000",
  "swahili-A1": "700.50",
  enablePromotion: true, percent: "30", startsAt: "2026-12-18T19:00", endsAt: "2026-12-19T19:00",
});

test("blank controls preserve existing course price fallback and do not enable a promotion", () => {
  assert.deepEqual(parseCoursePricing(toPricingForm(), day), { prices: {}, promotion: null });
});

test("prices and a timed offer are serialized in GHS and Ghana UTC regardless of browser time zone", () => {
  const pricing = parseCoursePricing(offer(), day);
  assert.deepEqual(pricing, {
    prices: { german: { A1: 3000 }, swahili: { A1: 700.5 } },
    promotion: { enabled: true, percent: 30, startsAt: "2026-12-18T19:00:00.000Z", endsAt: "2026-12-19T19:00:00.000Z" },
  });
  assert.deepEqual(parseCoursePricing(toPricingForm(pricing, day), day), pricing);
});

test("saved offer distinguishes its upcoming, live, ended, and disabled states", () => {
  const { promotion } = parseCoursePricing(offer(), day);
  assert.equal(getPromotionStatus(promotion, day), "Scheduled");
  assert.equal(getPromotionStatus(promotion, Date.parse(promotion.startsAt)), "Active");
  assert.equal(getPromotionStatus(promotion, Date.parse(promotion.endsAt)), "Ended");
  assert.equal(getPromotionStatus({ ...promotion, enabled: false }, day), "Off");
});

test("rejects ambiguous money, impossible local dates, expired windows and prices below the checkout minimum", () => {
  assert.throws(() => parseCoursePricing({ ...offer(), "german-A1": "3000.001" }, day), /German A1/);
  assert.throws(() => parseCoursePricing({ ...offer(), startsAt: "2026-02-30T19:00" }, day), /valid Ghana/);
  assert.throws(() => parseCoursePricing({ ...offer(), endsAt: "2026-12-18T19:00" }, day), /valid Ghana/);
  assert.throws(() => parseCoursePricing({ ...offer(), "german-A1": "10" }, day), /below GH₵10/);
  assert.throws(() => parseCoursePricing({ ...offer(), percent: "100" }, day), /whole discount/);
  assert.throws(() => parseCoursePricing({ ...offer(), percent: "30.5" }, day), /whole discount/);
});

test("admin-only Invitations retains the university and discount-link workflows and adds Pricing & Promotions", () => {
  const invitations = readFileSync(new URL("../src/pages/UniversityInvitationsPage.jsx", import.meta.url), "utf8");
  const panel = readFileSync(new URL("../src/pages/CoursePricingPanel.jsx", import.meta.url), "utf8");
  assert.match(invitations, /if \(role !== "admin"\) return <Navigate/);
  assert.match(invitations, /<CoursePricingPanel \/>/);
  assert.match(invitations, /<CourseDiscountLinks \/>/);
  assert.match(invitations, /University of Hamburg/);
  const service = readFileSync(new URL("../src/services/coursePricingApi.js", import.meta.url), "utf8");
  assert.match(panel, /requestPricing/);
  assert.match(service, /\/api\/course-discounts\/admin\/pricing/);
  assert.match(service, /Authorization: "Bearer " \+ token/);
  assert.match(service, /JSON\.stringify\(\{ pricing \}\)/);
});

test("accepts grouped GHS prices and serializes only selected course targets", () => {
  const targets = ["german:A2", "german:B1", "german:A1"];
  const pricing = parseCoursePricing({ ...offer(), "german-A1": "3,000", percent: "10", targets }, day);
  assert.equal(pricing.prices.german.A1, 3000);
  assert.deepEqual(pricing.promotion.targets, ["german:A1", "german:A2", "german:B1"]);
  assert.throws(() => parseCoursePricing({ ...offer(), "german-A1": "3,00" }, day), /German A1/);
  assert.throws(() => parseCoursePricing({ ...offer(), targets: [] }, day), /at least one course/);
  assert.throws(() => parseCoursePricing({ ...offer(), "swahili-A1": "", targets: ["swahili:A1"] }, day), /standard price/);
});
test("an ended offer does not block saving standard prices", () => {
  const pricing = parseCoursePricing(offer(), day);
  const after = Date.parse(pricing.promotion.endsAt);
  const form = toPricingForm(pricing, after);
  assert.equal(form.enablePromotion, false);
  assert.deepEqual(parseCoursePricing(form, after), { prices: pricing.prices, promotion: null });
});
