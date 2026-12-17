import { useEffect, useState } from "react";
import { auth } from "../firebase.js";
import {
  coursePricingFields, getPromotionStatus, parseCoursePricing, toPricingForm,
} from "./coursePricingForm.js";

const endpoint = "https://www.falowen.app/api/course-discounts/admin/pricing";
const money = new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" });
const ghanaTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Accra",
});

async function requestPricing({ method = "GET", pricing, signal } = {}) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Sign in again to manage pricing.");
  const response = await fetch(endpoint, {
    method, signal, cache: "no-store",
    headers: {
      Authorization: "Bearer " + token,
      ...(pricing && { "Content-Type": "application/json" }),
    },
    body: pricing ? JSON.stringify({ pricing }) : undefined,
  });
  if (response.status === 404 || response.status === 405) {
    throw new Error("The Falowen pricing API is not available yet. No changes were saved.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.pricing) {
    throw new Error(payload?.error || "Could not load or save course pricing.");
  }
  return payload.pricing;
}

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
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      {!form && (error
        ? <button type="button" onClick={() => { setError(""); setReload(current => current + 1); }}>Retry</button>
        : <p role="status">Loading current prices…</p>)}
      {form && <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
        <fieldset disabled={busy}>
          <legend>Standard course prices (GHS)</legend>
          <p>Leave a field blank to use the existing course fee. Public Kiswahili A1 needs an explicit price to join a promotion; university invitations stay complimentary.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: 12 }}>
            {coursePricingFields.map(({ key, label }) => {
              const base = Number(form[key]);
              const discountPreview = Number.isFinite(base) && base >= 10 && Number.isInteger(percent) && percent >= 1 && percent <= 99;
              return <label key={key} style={{ display: "grid", gap: 4 }}>
                {label}
                <input name={key} type="number" inputMode="decimal" min="10" max="100000" step="0.01"
                  placeholder="Existing course fee" value={form[key]} onChange={change} />
                {form.enablePromotion && discountPreview && <small>With offer: {money.format((Math.round(base * 100) -
                  Math.round(Math.round(base * 100) * percent / 100)) / 100)}</small>}
              </label>;
            })}
          </div>
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Automatic percentage discount</legend>
          <div style={{ display: "grid", gap: 8 }}>
            <label><input name="enablePromotion" type="checkbox" checked={form.enablePromotion} onChange={change} /> Enable the timed offer</label>
            <p>The offer starts and ends automatically at the times below. No special signup link is needed.</p>
            {form.enablePromotion && <>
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
