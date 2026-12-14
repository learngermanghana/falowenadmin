// Browser-only transport. The Firebase bundle aliases this module to its
// trusted worker context, never to an unauthenticated HTTP request.
export async function requestAiMarking(payload, auth, fetchImpl = fetch) {
  const token = await auth?.currentUser?.getIdToken();
  if (!token) throw new Error("Sign in again to use AI marking.");
  return fetchImpl("/api/marking/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}
