import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { requestPricing } from "../services/coursePricingApi.js";
import {
  coursePricingFields, discountedCoursePrice, getPromotionStatus, parseCoursePricing, toPricingForm,
} from "./coursePricingForm.js";

const money = new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" });
const ghanaTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Accra",
});


export default function CoursePricingPanel() {
  const [saved, setSaved] = useState(null);
  const [form, setForm] = useState(null);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    requestPricing({ signal: controller.signal }).then(pricing => {
      if (controller.signal.aborted) return;
      setSaved(pricing);
      setForm(toPricingForm(pricing));
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, [reload]);

  const savePricing = async (pricing, message) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await requestPricing({ method: "PUT", pricing });
      setSaved(result);
      setForm(toPricingForm(result));
      setNotice(message);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = event => {
    event.preventDefault();
    try {
      const pricing = parseCoursePricing(form);
      if (pricing.promotion?.targets && !saved.promotionTargetsSupported) {
        throw new Error("Course targeting is not available on the pricing server yet. No changes were saved.");
      }
      return savePricing(pricing, "Course pricing saved.");
    } catch (reason) {
      setError(reason.message);
      setNotice("");
    }
  };

  const change = event => {
    const { name, value, checked, type } = event.target;
    setForm(current => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };
  const promotionStatus = getPromotionStatus(saved?.promotion);
  const percent = Number(form?.percent);
  const stopPromotion = () => {
    if (!saved?.promotion?.enabled) return;
    return savePricing(
      { prices: saved.prices, promotion: { ...saved.promotion, enabled: false } },
      "The automatic offer is stopped. Any unsaved edits were discarded.",
    );
  };

  return <div style={{ display: "grid", gap: 16 }}>
    <section className="card">
      <h2>Pricing &amp; Promotions</h2>
      <p>Set prices for new Falowen course signups and schedule one automatic offer across eligible courses. Current course balances, existing payment plans, and prices claimed with individual discount links are not changed. Offers do not stack.</p>
      {saved && <p>Saved promotion: <strong>{promotionStatus}</strong>
        {saved.promotion && <> · {saved.promotion.percent}% off · {ghanaTime.format(new Date(saved.promotion.startsAt))} to {ghanaTime.format(new Date(saved.promotion.endsAt))} (Ghana time)</>}
      </p>}
      {["Scheduled", "Active"].includes(promotionStatus) && <p><Link to="/social-media?tab=course-promotions">Create promotion poster</Link></p>}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      {!form && (error
        ? <button type="button" onClick={() => { setError(""); setReload(current => current + 1); }}>Retry</button>
        : <p role="status">Loading current prices…</p>)}
      {form && <form noValidate onSubmit={submit} style={{ display: "grid", gap: 16 }}>
        <fieldset disabled={busy}>
          <legend>Standard course prices (GHS)</legend>
          <p>Leave a field blank to use the existing course fee. Public Kiswahili A1 needs an explicit price to join a promotion. The B2 and C1 self-study courses keep their separate GH₵2,000 fee; university invitations stay complimentary.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: 12 }}>
            {coursePricingFields.map(({ key, label }) => {
              const base = form[key]?.trim() ? Number(form[key].replaceAll(",", "")) : key.startsWith("german-") ? 3000 : NaN;
              const campaignEligible = form.targets == null || form.targets.includes(key.replace("-", ":"));
              const discountPreview = Number.isFinite(base) && base >= 10 && Number.isInteger(percent) && percent >= 1 && percent <= 99;
              return <label key={key} style={{ display: "grid", gap: 4 }}>
                {label}
                <input name={key} type="text" inputMode="decimal"
                  placeholder="Existing course fee" value={form[key]} onChange={change} />
                {form.enablePromotion && campaignEligible && discountPreview && <small>With offer: {money.format(discountedCoursePrice(base, percent))}</small>}
              </label>;
            })}
          </div>
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Automatic percentage discount</legend>
          <div style={{ display: "grid", gap: 8 }}>
            <label><input name="enablePromotion" type="checkbox" checked={form.enablePromotion} onChange={change} /> Enable the timed offer</label>
            <p>The offer starts and ends automatically at the times below. No special signup link is needed.</p>
            {promotionStatus === "Ended" && !form.enablePromotion && <p>The previous offer ended. You can save course prices or enable a new offer.</p>}
            {form.enablePromotion && <>
              <label>Courses included <select value={form.targets == null ? "all" : "selected"} onChange={event => {
                const targets = event.target.value === "all" ? null : [];
                setForm(current => ({ ...current, targets }));
              }}>
                <option value="all">All eligible courses</option>
                <option value="selected">Selected courses only</option>
              </select></label>
              {form.targets != null && <fieldset>
                <legend>Select courses for this offer</legend>
                {coursePricingFields.map(({ program, level, label }) => {
                  const target = program + ":" + level;
                  return <label key={target} style={{ display: "block" }}><input type="checkbox"
                    checked={form.targets.includes(target)} onChange={event => {
                      const checked = event.target.checked;
                      setForm(current => ({ ...current, targets: checked
                        ? [...current.targets, target]
                        : current.targets.filter(value => value !== target) }));
                    }} /> {label}{program === "german" && ["B2", "C1"].includes(level) ? " (live classes only)" : ""}</label>;
                })}
              </fieldset>}
              <label>Discount (%) <input name="percent" type="number" min="1" max="99" step="1"
                value={form.percent} onChange={change} required /></label>
              <label>Starts (Ghana time, UTC) <input name="startsAt" type="datetime-local"
                value={form.startsAt} onChange={change} required /></label>
              <label>Ends (Ghana time, UTC) <input name="endsAt" type="datetime-local"
                min={form.startsAt || undefined} value={form.endsAt} onChange={change} required /></label>
            </>}
          </div>
        </fieldset>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button type="submit" disabled={busy}>{busy ? "Saving…" : "Save pricing & promotion"}</button>
          <button type="button" disabled={busy} onClick={() => {
            setForm(toPricingForm(saved));
            setError("");
            setNotice("");
          }}>Reset unsaved changes</button>
          {["Active", "Scheduled"].includes(promotionStatus) &&
            <button type="button" disabled={busy} onClick={stopPromotion}>Stop saved promotion</button>}
        </div>
      </form>}
    </section>
  </div>;
}
