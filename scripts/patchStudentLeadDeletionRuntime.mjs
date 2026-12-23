import fs from "node:fs";

const filePath = new URL("../functions/index.js", import.meta.url);
let source = fs.readFileSync(filePath, "utf8");

if (!source.includes('app.post("/student-leads/delete"')) {
  const anchor = 'app.post("/students/delete-account", async (req, res) => {';
  if (!source.includes(anchor)) {
    throw new Error("Could not find the student deletion route anchor in functions/index.js");
  }

  const leadDeletionRuntime = `async function deleteLeadRowFromSheet({ leadId, email, phone, lead }) {
  // The student-account patch removes the old Firebase secret bindings.
  // Keep the dedicated lead webhook optional without routing deletes elsewhere.
  const config = runtimeConfig.student_delete || {};
  const envUrl = String(process.env.STUDENT_DELETE_APPS_SCRIPT_URL || "").trim();
  const envSecret = String(process.env.STUDENT_DELETE_SYNC_SECRET || "").trim();
  const useEnv = Boolean(envUrl || envSecret);
  const appsScriptUrl = useEnv ? envUrl : String(config.webhook_url || "").trim();
  const syncSecret = useEnv ? envSecret : String(config.webhook_token || "").trim();
  if (!appsScriptUrl || !syncSecret) {
    return { attempted: false, success: false, message: "Lead deletion Google Sheets webhook is not configured." };
  }

  const response = await fetch(appsScriptUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret: syncSecret,
      action: "deleteLead",
      leadId,
      email,
      phone,
      lead,
    }),
  });
  const data = await response.json().catch(() => ({}));
  return {
    attempted: true,
    success: response.ok && data?.ok === true,
    message: data?.error || data?.message || (response.ok && data?.ok === true ? "Lead row deleted." : "Lead row deletion was not confirmed."),
  };
}

app.post("/student-leads/delete", async (req, res) => {
  try {
    const account = await requireAuth(req);
    const isAdmin = account.admin === true || account.role === "admin" ||
      (account.email_verified === true && String(account.email || "").toLowerCase() === "moxflex@gmail.com");
    if (!isAdmin) return res.status(403).json({ error: "Administrator access is required to delete leads." });
    const body = req.body || {};
    const lead = body.lead || {};
    const leadId = cleanIdentifier(body.leadId || lead.leadId || lead.id);
    const email = normalizeLower(body.email || lead.email);
    const phone = cleanIdentifier(body.phone || lead.number || lead.phone).replace(/\D+/g, "");
    if (!leadId && !email && !phone) {
      return res.status(400).json({ error: "leadId, email, or phone is required" });
    }

    const sheet = await deleteLeadRowFromSheet({ leadId, email, phone, lead });
    if (!sheet.attempted || !sheet.success) {
      return res.status(502).json({ ok: false, error: sheet.message, sheet });
    }
    return res.json({ ok: true, sheet });
  } catch (error) {
    const message = error?.message || "Lead deletion failed";
    const status = /authorization|unauthorized|not allowed/i.test(message) ? 401 : 500;
    return res.status(status).json({ error: message });
  }
});

`;

  source = source.replace(anchor, `${leadDeletionRuntime}${anchor}`);
  fs.writeFileSync(filePath, source);
  console.log("Student lead deletion route patched into Firebase functions.");
} else {
  console.log("Student lead deletion route already installed.");
}
