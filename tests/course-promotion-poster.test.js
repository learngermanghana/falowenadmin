import assert from "node:assert/strict";
import test from "node:test";
import { drawPromotionPoster, makePromotionPosterOptions, PROMOTION_SIZES } from "../src/utils/coursePromotionPoster.js";

const startsAt = "2027-01-10T09:00:00.000Z";
const endsAt = "2027-01-15T09:00:00.000Z";
const now = Date.parse(startsAt);
const pricing = { prices: { german: { B1: 2950.25 }, swahili: {} }, promotion: { startsAt, endsAt, percent: 30, enabled: true } };

test("uses default and overridden course prices, exact pesewa rounding and Ghana dates", () => {
  const [a1, , b1] = makePromotionPosterOptions(pricing, "german", now);
  assert.equal(a1.original, "GH₵3,000");
  assert.equal(a1.current, "GH₵2,100");
  assert.equal(b1.current, "GH₵2,065.18");
  assert.match(b1.caption, /GH₵2,950.25 → GH₵2,065.18/);
  assert.match(a1.caption, /10 Jan 2027.*09:00.*Ghana time/);
  assert.equal(a1.url, "https://www.falowen.app/signup?program=german");
});

test("previews scheduled offers but blocks stopped, malformed and expired offers", () => {
  assert.equal(makePromotionPosterOptions(pricing,"german",now-1)[0].scheduled,true);
  assert.equal(makePromotionPosterOptions(pricing,"german",now)[0].scheduled,false);
  assert.deepEqual(makePromotionPosterOptions(pricing,"german",Date.parse(endsAt)),[]);
  assert.deepEqual(makePromotionPosterOptions({ ...pricing,promotion:{ ...pricing.promotion,enabled:false } },"german",now),[]);
  assert.deepEqual(makePromotionPosterOptions({ ...pricing,promotion:{ ...pricing.promotion,endsAt:"bad" } },"german",now),[]);
  assert.deepEqual(makePromotionPosterOptions({ ...pricing,promotion:{ ...pricing.promotion,percent:"30" } },"german",now),[]);
});

test("Kiswahili only appears with its own saved price", () => {
  assert.deepEqual(makePromotionPosterOptions(pricing,"swahili",now),[]);
  const [a1] = makePromotionPosterOptions({ ...pricing,prices:{ swahili:{ A1:2500 } } },"swahili",now);
  assert.equal(a1.current,"GH₵1,750");
  assert.match(a1.url,/program=swahili$/);
});

test("all three PNG canvases include the dates, prices and a visible signup QR", () => {
  const [row] = makePromotionPosterOptions(pricing,"german",now);
  for (const size of Object.values(PROMOTION_SIZES)) {
    const text = [];
    let qr;
    const ctx = {
      fillRect() {},
      fillText(value,x,y) { assert.ok(x>=0 && y<size.height); text.push(value); },
      measureText: () => ({ width:190 }),
      drawImage(_source,x,y,w,h) { qr = [x,y,w,h]; },
    };
    const canvas = { getContext: () => ctx };
    assert.equal(drawPromotionPoster(canvas,{width:172},row,size),true);
    assert.equal(canvas.height,size.height);
    assert.deepEqual(text.filter(value => value.startsWith("GH₵")),["GH₵3,000","GH₵2,100"]);
    assert.ok(text.includes("30% OFF") && text.some(value => value.includes("Ghana time")));
    assert.ok(qr[1]+qr[3]<size.height);
  }
});
