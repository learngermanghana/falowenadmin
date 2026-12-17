export const coursePricingFields = Object.entries({
  german: ["A1", "A2", "B1", "B2", "C1"], swahili: ["A1"],
}).flatMap(([program, levels]) => levels.map(level => ({
  program, level, key: program + "-" + level,
  label: (program === "german" ? "German " : "Kiswahili ") + level,
})));

const ghanaInput = value => {
  const millis = Date.parse(value);
  return Number.isFinite(millis) ? new Date(millis).toISOString().slice(0, 16) : "";
};

function ghanaDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const millis = Date.parse(value + ":00Z");
  return Number.isFinite(millis) && ghanaInput(new Date(millis).toISOString()) === value ? millis : NaN;
}

export function toPricingForm({ prices = {}, promotion } = {}) {
  return {
    ...Object.fromEntries(coursePricingFields.map(({ program, level, key }) =>
      [key, prices[program]?.[level] == null ? "" : String(prices[program][level])])),
    enablePromotion: promotion?.enabled === true,
    percent: promotion == null ? "30" : String(promotion.percent),
    startsAt: ghanaInput(promotion?.startsAt),
    endsAt: ghanaInput(promotion?.endsAt),
  };
}

export function getPromotionStatus(promotion, now = Date.now()) {
  if (!promotion?.enabled) return "Off";
  if (Date.parse(promotion.endsAt) <= now) return "Ended";
  return Date.parse(promotion.startsAt) > now ? "Scheduled" : "Active";
}

// Keep the preview and poster in step with Campus's one-step pesewa rounding.
export const discountedCoursePrice = (amount, percent) =>
  Math.round(Math.round(amount * 100) * (100 - percent) / 100) / 100;

const hasCentPrecision = value => /^\d+(?:\.\d{1,2})?$/.test(value);

export function parseCoursePricing(form, now = Date.now()) {
  const prices = {};
  for (const { program, level, key, label } of coursePricingFields) {
    const value = form[key]?.trim();
    if (!value) continue;
    const amount = Number(value);
    if (!hasCentPrecision(value) || amount < 10 || amount > 100000) {
      throw new Error(label + " must be from GH₵10 to GH₵100,000, with up to two decimal places.");
    }
    (prices[program] ??= {})[level] = amount;
  }
  if (!form.enablePromotion) return { prices, promotion: null };

  const value = form.percent.trim();
  const percent = Number(value);
  if (!/^\d+$/.test(value) || percent < 1 || percent > 99) {
    throw new Error("Enter a whole discount percentage from 1% to 99%.");
  }
  const startsAt = ghanaDate(form.startsAt);
  const endsAt = ghanaDate(form.endsAt);
  if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt) || endsAt <= startsAt || endsAt <= now) {
    throw new Error("Enter valid Ghana start and end times. The end must be after the start and still in the future.");
  }
  for (const amount of Object.values(prices).flatMap(Object.values)) {
    if (discountedCoursePrice(amount, percent) < 10) {
      throw new Error("The offer would reduce a custom price below GH₵10. Lower the discount or raise the standard price.");
    }
  }
  return { prices, promotion: {
    enabled: true, percent, startsAt: new Date(startsAt).toISOString(), endsAt: new Date(endsAt).toISOString(),
  } };
}
