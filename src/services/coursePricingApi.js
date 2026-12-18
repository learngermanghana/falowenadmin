import { auth } from "../firebase.js";

const endpoint = "https://www.falowen.app/api/course-discounts/admin/pricing";

export async function requestPricing({ method = "GET", pricing, signal } = {}) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Sign in again to manage pricing.");
  const response = await fetch(endpoint, {
    method,
    cache: "no-store", signal, cache: "no-store",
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
  return { ...payload.pricing, promotionTargetsSupported: payload.promotionTargetsSupported === true };
}
