import { publicBase, publicCatalog } from "../src/utils/marketingMediaCatalog.js";
export function createMarketingMediaHandler({ env = process.env, fetchImpl = fetch } = {}) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed." });
    try {
      // No caller-selected URLs, credentials, student data, or private storage.
      const origin = publicBase(env.MARKETING_MEDIA_PUBLIC_BASE || "");
      const response = await fetchImpl(origin + "/catalog.json", { redirect: "error", signal: AbortSignal.timeout(5000) });
      if (!response.ok || !response.body) throw new Error("Catalog unavailable");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let raw = "", size = 0;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 32000) throw new Error("Catalog too large");
          raw += decoder.decode(value, { stream: true });
        }
        raw += decoder.decode();
      } finally { await reader.cancel().catch(() => {}); }
      const catalog = publicCatalog(JSON.parse(raw), origin);
      res.setHeader("Cache-Control", "public, max-age=60");
      return res.status(200).json({ ok: true, ...catalog });
    } catch {
      return res.status(503).json({ ok: false, error: "Approved marketing catalog is not configured or unavailable." });
    }
  };
}
export default createMarketingMediaHandler();
