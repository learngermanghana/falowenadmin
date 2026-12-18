import { coursePricingFields, discountedCoursePrice } from "../pages/coursePricingForm.js";

export const PROMOTION_SIZES = {
  square: { width: 1080, height: 1080, label: "Square (1080 × 1080)" },
  portrait: { width: 1080, height: 1350, label: "Portrait (1080 × 1350)" },
  story: { width: 1080, height: 1920, label: "Story (1080 × 1920)" },
};

const money = new Intl.NumberFormat("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const ghanaDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Africa/Accra",
});
const ghs = value => "GH₵" + money.format(value);

export function makePromotionPosterOptions(pricing, program, now = Date.now()) {
  const promo = pricing?.promotion;
  const starts = Date.parse(promo?.startsAt);
  const ends = Date.parse(promo?.endsAt);
  if (promo?.enabled !== true || !Number.isInteger(promo.percent) || promo.percent < 1 || promo.percent > 99 ||
      !Number.isFinite(starts) || !Number.isFinite(ends) || starts >= ends || now >= ends) return [];
  return coursePricingFields.filter(field => field.program === program &&
    (!promo.targets || promo.targets.includes(program + ":" + field.level))).flatMap(field => {
    const original = pricing.prices?.[program]?.[field.level] ?? (program === "german" ? 3000 : null);
    if (typeof original !== "number" || !Number.isFinite(original) || original <= 0) return [];
    // Same pesewa rounding as the Campus pricing API.
    const current = discountedCoursePrice(original, promo.percent);
    if (current < 10 || current >= original) return [];
    const url = "https://www.falowen.app/signup?program=" + program;
    const start = ghanaDate.format(starts);
    const end = ghanaDate.format(ends);
    const caption = [
      `${field.label}: ${promo.percent}% off new course signup.`,
      `${ghs(original)} → ${ghs(current)} tuition. No code needed.`,
      `From ${start} to ${end} (Ghana time).`,
      `Sign up and select ${field.level}: ${url}`,
    ].join("\n\n");
    return [{
      ...field, original: ghs(original), current: ghs(current), percent: promo.percent,
      scheduled: now < starts, starts, ends, start, end, url, caption,
    }];
  });
}

export function drawPromotionPoster(canvas, qr, row, size) {
  if (!canvas || !qr?.width || !row) return false;
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const { width:w, height:h } = size;
  const navy = "#102638", cream = "#f8f5ed", green = "#007458", mint = "#a3f0c5";
  const scale = Math.min(1.35, h / 1080);
  const y = n => h === 1920 ? 164 + (n - 64) * 1.55 : n * scale;
  const box = (x, top, width, height, color) => {
    ctx.fillStyle = color; ctx.fillRect(x, top, width, height);
  };
  const line = (value, x, top, fontSize, color, weight = 700, width = 930) => {
    ctx.font = `${weight} ${fontSize}px Arial, sans-serif`; ctx.fillStyle = color;
    ctx.textBaseline = "top"; ctx.fillText(value, x, top, width);
  };
  box(0, 0, w, h, navy);
  box(0, 0, 20, h, mint);
  box(75, y(62), 32, 32, mint);
  line("FALOWEN", 125, y(61), 38, cream);
  line(row.scheduled ? "UPCOMING COURSE OFFER" : "LIMITED-TIME COURSE OFFER", 75, y(137), 30, mint);
  line(row.percent + "% OFF", 70, y(189), h === 1080 ? 139 : 151, cream, 900);
  line(row.label + " tuition", 77, y(348), 60, cream);
  box(76, y(438), 928, y(622) - y(438), cream);
  line("REGULAR TUITION", 106, y(463), 25, green);
  line(row.original, 106, y(509), 52, navy);
  const oldWidth = Math.min(ctx.measureText(row.original).width, 335);
  box(104, y(509) + 28, oldWidth + 6, 4, green);
  line("OFFER TUITION", 558, y(463), 25, green);
  line(row.current, 553, y(500), 70, navy, 900, 425);
  line("Starts  " + row.start, 77, y(660), 34, cream, 600);
  line("Ends    " + row.end + " · Ghana time", 77, y(714), 34, cream, 600);
  line("New course signups only · No code needed", 77, y(777), 34, mint);
  const qrY = Math.min(y(853), h - 209);
  box(76, qrY, 158, 158, "#fff");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 76, qrY, 158, 158);
  line("Scan to register", 263, qrY + 14, 42, cream);
  line("falowen.app/signup", 263, qrY + 70, 35, mint);
  if (h === 1920) line("Learn Language Education Academy", 263, qrY + 130, 25, cream, 400);
  return true;
}
