import { useEffect, useMemo, useState } from "react";
import {
  fetchStudentLeads,
  fetchPrivateClassEnquiries,
  mergePrivateClassEnquiries,
  normalizeLeadPhone,
  STUDENT_LEADS_PUBLISHED_URL,
  STUDENT_LEADS_SHEET_NAME,
} from "../services/studentLeadService.js";
import { deleteStudentLead } from "../services/studentLeadDeletionService.js";
import { useAuth } from "../context/AuthContext.jsx";

const REGISTRATION_URL = "https://www.falowen.app/signup";

const headerCellStyle = {
  textAlign: "left",
  padding: 10,
  whiteSpace: "nowrap",
  borderBottom: "1px solid #dbe3ee",
};

const bodyCellStyle = {
  padding: 10,
  verticalAlign: "top",
  whiteSpace: "nowrap",
};

const responsiveLeadStyles = `
  .student-leads-panel {
    min-width: 0;
    width: 100%;
  }

  .student-leads-table-wrap {
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .student-leads-actions-cell,
  .student-leads-actions-header {
    box-shadow: -8px 0 12px rgba(15, 23, 42, 0.05);
  }

  .student-leads-search input {
    width: 100%;
    box-sizing: border-box;
  }
  @media (max-width: 720px) {
    .student-leads-filters { grid-template-columns: 1fr !important; }
  }

  @media (max-width: 720px) {
    .student-leads-panel {
      gap: 12px !important;
    }

    .student-leads-table-wrap {
      border-radius: 8px !important;
    }

    .student-leads-table {
      min-width: 1120px !important;
    }

    .student-leads-table th,
    .student-leads-table td {
      padding: 8px !important;
      font-size: 12.5px;
    }

    .student-leads-table td {
      white-space: normal !important;
      overflow-wrap: anywhere;
      max-width: 220px;
    }

    .student-leads-table th:first-child,
    .student-leads-table td:first-child {
      position: sticky;
      left: 0;
      z-index: 2;
      min-width: 135px;
      max-width: 170px;
    }

    .student-leads-table th:first-child {
      background: #f8fafc;
      z-index: 3;
    }

    .student-leads-table td:first-child {
      background: #ffffff;
      box-shadow: 8px 0 12px rgba(15, 23, 42, 0.05);
    }

    .student-leads-actions-header,
    .student-leads-actions-cell {
      position: static !important;
      right: auto !important;
      box-shadow: none !important;
    }

    .student-leads-actions {
      min-width: 220px !important;
      max-width: 260px;
      gap: 6px !important;
    }

    .student-leads-actions a,
    .student-leads-actions button {
      min-height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      padding: 8px 10px;
    }

    .student-leads-source {
      font-size: 13px;
      overflow-wrap: anywhere;
    }
  }
`;

function callUrl(phone) {
  const normalizedPhone = String(phone || "").trim().replace(/(?!^)\+|[^\d+]/g, "");
  return normalizedPhone ? `tel:${normalizedPhone}` : "";
}

function registrationMessage(lead = {}) {
  const greeting = lead.name ? `Hello ${lead.name},` : "Hello,";
  const course = String(lead.className || lead.level || "").trim();
  const interest = course
    ? `Thank you for your interest in ${course}.`
    : "Thank you for your interest in our language classes.";

  return `${greeting}\n\nThis is Learn Language Education Academy. ${interest}\n\nTo proceed with your registration, please complete your registration here:\n${REGISTRATION_URL}\n\nIf you have any questions before registering, please reply to this message and we'll be happy to assist you.`;
}

function mailUrl(email, lead = {}) {
  const clean = String(email || "").trim();
  if (!clean) return "";

  const course = String(lead.className || lead.level || "").trim();
  const subject = course
    ? `Registration for ${course} | Learn Language Education Academy`
    : "Class Registration | Learn Language Education Academy";

  return `mailto:${clean}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(registrationMessage(lead))}`;
}

function whatsappUrl(phone, lead = {}) {
  const normalizedPhone = normalizeLeadPhone(phone);
  if (!normalizedPhone) return "";

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(registrationMessage(lead))}`;
}

function readableLabel(value) {
  const clean = String(value || "").trim();
  if (!clean) return "—";
  return clean
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDateValue(value) {
  const clean = String(value || "").trim();
  if (!clean) return "—";

  const parsed = new Date(clean);
  if (Number.isNaN(parsed.getTime())) return clean;

  const hasTime = /T|\d{1,2}:\d{2}/.test(clean);
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    ...(hasTime ? { timeStyle: "short" } : {}),
    timeZone: "Africa/Accra",
  }).format(parsed);
}

function formatMoney(value) {
  const clean = String(value || "").trim();
  if (!clean) return "—";

  const amount = Number(clean.replace(/GHS|₵|,/gi, "").trim());
  if (!Number.isFinite(amount)) return clean;

  return `GHS ${amount.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function statusStyle(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (/paid|success|registered/.test(normalized)) {
    return { background: "#dcfce7", color: "#166534", border: "1px solid #86efac" };
  }
  if (/pending|waiting|partial|follow/.test(normalized)) {
    return { background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" };
  }
  if (/stop|cancel|failed|not interested/.test(normalized)) {
    return { background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5" };
  }
  return { background: "#eef2ff", color: "#3730a3", border: "1px solid #c7d2fe" };
}

function isCompletedLead(lead = {}) {
  const status = String(lead.status || "").trim().toLowerCase();
  const paymentStatus = String(lead.paymentStatus || "").trim().toLowerCase();
  const terminalStatuses = [
    "student_registered",
    "completed",
    "complete",
    "converted",
    "closed",
    "class_started_no_followup",
    "not_interested",
    "cancelled",
    "canceled",
    "archived",
  ];
  const paidStatuses = ["paid", "registered_paid", "success", "successful", "completed", "complete"];

  return terminalStatuses.some((token) => status.includes(token))
    || paidStatuses.some((token) => paymentStatus.includes(token));
}

function StatusPill({ value }) {
  if (!String(value || "").trim()) return <span>—</span>;
  return (
    <span style={{
      display: "inline-block",
      padding: "3px 8px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 700,
      ...statusStyle(value),
    }}>
      {readableLabel(value)}
    </span>
  );
}

async function copyToClipboard(value) {
  const text = String(value || "").trim();
  if (!text) return false;

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  return copied;
}

export default function StudentLeadsPanel() {
  const { role, user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [privateError, setPrivateError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [copyNotice, setCopyNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");

  async function loadLeads() {
    setLoading(true);
    setError("");setPrivateError("");setLeads([]);
    try {
      const [legacy,privateResult]=await Promise.allSettled([fetchStudentLeads(),fetchPrivateClassEnquiries(user)]);
      const existing=legacy.status==="fulfilled"?legacy.value.leads||[]:[];
      const enquiries=privateResult.status==="fulfilled"?privateResult.value:[];
      if(legacy.status==="rejected")setPrivateError("Existing online lead sheet unavailable; payment matching may be incomplete.");
      if(privateResult.status==="rejected")setPrivateError(current=>[current,"Private class enquiries unavailable: "+(privateResult.reason?.message||"Could not load.")].filter(Boolean).join(" "));
      if(legacy.status==="rejected"&&privateResult.status==="rejected")throw Error("Neither online lead source could be loaded.");
      const combined=mergePrivateClassEnquiries(existing,enquiries);
      setLeads(combined);
      setDuplicateCount((legacy.status==="fulfilled"?legacy.value.duplicateCount||0:0)+existing.length+enquiries.length-combined.length);
      setTotalRows((legacy.status==="fulfilled"?legacy.value.total||0:0)+enquiries.length);
    } catch (err) {
      setError(err?.message || "Student leads could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(value, label) {
    try {
      const copied = await copyToClipboard(value);
      setCopyNotice(copied ? `${label} copied.` : `${label} could not be copied.`);
    } catch {
      setCopyNotice(`${label} could not be copied.`);
    }
    window.setTimeout(() => setCopyNotice(""), 1800);
  }

  async function handleDeleteLead(lead) {
    if (!isCompletedLead(lead)) {
      setError("Only completed, converted, registered, closed, or fully paid leads can be deleted.");
      return;
    }

    const leadLabel = lead.name || lead.email || lead.number || "this lead";
    const confirmed = window.confirm(
      `Delete completed lead "${leadLabel}"? This permanently removes the row from the Leads sheet.`,
    );
    if (!confirmed) return;

    setDeletingId(lead.id);
    setError("");
    try {
      await deleteStudentLead(lead);
      setLeads((current) => current.filter((item) => item.id !== lead.id));
      setTotalRows((current) => Math.max(0, current - 1));
      setCopyNotice(`Deleted completed lead: ${leadLabel}.`);
      window.setTimeout(() => setCopyNotice(""), 2500);
    } catch (deleteError) {
      setError(deleteError?.message || "Completed lead could not be deleted.");
    } finally {
      setDeletingId("");
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  const leadStats = useMemo(() => {
    const paidLeads = leads.filter((lead) => {
      const status = String(lead.paymentStatus || "").trim().toLowerCase().replace(/[_-]/g, " ");
      return ["paid", "registered paid", "success", "successful", "completed", "complete"].includes(status);
    });
    const totalReceived = leads.reduce((sum, lead) => {
      const amount = Number(String(lead.amountPaid || "").replace(/GHS|₵|,/gi, "").trim());
      return sum + (Number.isFinite(amount) && amount > 0 ? amount : 0);
    }, 0);
    return { paid: paidLeads.length, totalReceived };
  }, [leads]);

  const statusOptions = useMemo(() => [...new Set(leads.map((lead) => lead.status).filter(Boolean))].sort(), [leads]);
  const levelOptions = useMemo(() => [...new Set(leads.map((lead) => lead.level).filter(Boolean))].sort(), [leads]);

  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      if (levelFilter !== "all" && lead.level !== levelFilter) return false;
      return !needle || [
        lead.name, lead.email, lead.number, lead.level, lead.className,
        lead.status, lead.paymentStatus, lead.studentCode, lead.source,
      ].some((value) => String(value || "").toLowerCase().includes(needle));
    });
  }, [leads, query, statusFilter, levelFilter]);

  return (
    <div className="student-leads-panel" style={{ display: "grid", gap: 14 }}>
      <style>{responsiveLeadStyles}</style>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 215px), 1fr))", gap: 14 }}>
        {[
          { label: "Total leads", value: leads.length, helper: "Unique online enquiries" },
          { label: "Registered & paid", value: leadStats.paid, helper: leads.length ? Math.round(leadStats.paid / leads.length * 100) + "% of leads" : "No leads yet" },
          { label: "Payments received", value: formatMoney(leadStats.totalReceived), helper: "Sum of recorded amounts paid" },
        ].map((card) => <div key={card.label} style={{ background: "#fff", border: "1px solid #dce7e2", borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ fontSize: 13, color: "#657970" }}>{card.label}</div>
          <strong style={{ display: "block", fontSize: 28, margin: "9px 0", color: "#16372c" }}>{loading ? "—" : card.value}</strong>
          <small style={{ color: "#73877c" }}>{card.helper}</small>
        </div>)}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: "0 0 6px" }}>Student Leads</h2>
          <p style={{ margin: 0, opacity: 0.78 }}>
            Showing existing online leads and new, consented German and Kiswahili brochure enquiries. Duplicate enquiries for the same class are hidden automatically.
          </p>
        </div>
        <button type="button" onClick={loadLeads} disabled={loading}>{loading ? "Refreshing…" : "Refresh leads"}</button>
      </div>

      <div className="student-leads-source" style={{ padding: 12, border: "1px solid #bfdbfe", borderRadius: 10, background: "#eff6ff", color: "#1e3a8a" }}>
        Sources: existing <strong>{STUDENT_LEADS_SHEET_NAME}</strong> sheet and private authenticated class enquiries. New enquiry contact details are not published.
      </div>

      <div className="student-leads-filters" style={{ display: "grid", gridTemplateColumns: "minmax(210px, 2.4fr) minmax(155px, 1fr) minmax(135px, 1fr)", gap: 10, alignItems: "end", maxWidth: 1000 }}>
        <label className="student-leads-search" style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Search leads</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, contact, class, status or student code..."
            style={{ minHeight: 40, padding: "8px 10px", borderRadius: 8, border: "1px solid #ccd4e2" }} />
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Status</span>
          <select aria-label="Filter online lead status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}
            style={{ minHeight: 40, borderRadius: 8, padding: 8, border: "1px solid #ccd4e2", minWidth: 0 }}>
            <option value="all">All statuses</option>
            {statusOptions.map((status) => <option key={status} value={status}>{readableLabel(status)}</option>)}
          </select>
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Level</span>
          <select aria-label="Filter online lead level" value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}
            style={{ minHeight: 40, borderRadius: 8, padding: 8, border: "1px solid #ccd4e2", minWidth: 0 }}>
            <option value="all">All levels</option>
            {levelOptions.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
        </label>
      </div>

      {copyNotice ? (
        <div role="status" style={{ padding: "8px 10px", borderRadius: 8, background: "#ecfdf5", color: "#166534", width: "fit-content" }}>
          {copyNotice}
        </div>
      ) : null}

      {privateError ? <p role="status" style={{color:"#92400e"}}>{privateError}</p> : null}
      {loading ? <p>Loading student leads…</p> : null}
      {error ? <p style={{ color: "#a00000" }}>❌ {error}</p> : null}

      {!loading && !error ? (
        <>
          <p style={{ margin: 0 }}>
            Showing <strong>{filteredLeads.length}</strong> lead(s). Hidden duplicates: <strong>{duplicateCount}</strong>. Raw rows checked: <strong>{totalRows}</strong>.
          </p>

          {filteredLeads.length === 0 ? <p>No leads found.</p> : null}

          {filteredLeads.length > 0 ? (
            <div className="student-leads-table-wrap" style={{ overflowX: "auto", border: "1px solid #e5e7eb", borderRadius: 10 }}>
              <table className="student-leads-table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 1700 }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={headerCellStyle}>Name</th>
                    <th style={headerCellStyle}>Phone</th>
                    <th style={headerCellStyle}>Email</th>
                    <th style={headerCellStyle}>Level</th>
                    <th style={headerCellStyle}>Class</th>
                    <th style={headerCellStyle}>Lead status</th>
                    <th style={headerCellStyle}>Payment status</th>
                    <th style={headerCellStyle}>Amount paid</th>
                    <th style={headerCellStyle}>Balance</th>
                    <th style={headerCellStyle}>Student code</th>
                    <th style={headerCellStyle}>Registered</th>
                    <th style={headerCellStyle}>Next follow-up</th>
                    <th style={headerCellStyle}>Last follow-up</th>
                    <th style={headerCellStyle}>Source</th>
                    <th className="student-leads-actions-header" style={{ ...headerCellStyle, position: "sticky", right: 0, background: "#f8fafc" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead, index) => {
                    const phoneLink = callUrl(lead.number);
                    const emailLink = mailUrl(lead.email, lead);
                    const whatsappLink = whatsappUrl(lead.number, lead);
                    const canDelete = role === "admin" && !lead.privateEnquiry && isCompletedLead(lead);

                    return (
                      <tr key={`${lead.id}-${index}`} style={{ borderTop: "1px solid #e5e7eb" }}>
                        <td style={{ ...bodyCellStyle, fontWeight: 700 }}>{lead.name || "—"}</td>
                        <td style={bodyCellStyle}>{lead.number || "—"}</td>
                        <td style={bodyCellStyle}>{lead.email || "—"}</td>
                        <td style={bodyCellStyle}>{lead.level || "—"}</td>
                        <td style={bodyCellStyle}>{lead.className || "—"}{lead.language && <small style={{display:"block"}}>{lead.language==="swahili"?"Kiswahili":"German"}</small>}</td>
                        <td style={bodyCellStyle}><StatusPill value={lead.status} /></td>
                        <td style={bodyCellStyle}><StatusPill value={lead.paymentStatus} /></td>
                        <td style={bodyCellStyle}>{formatMoney(lead.amountPaid)}</td>
                        <td style={bodyCellStyle}>{formatMoney(lead.balance)}</td>
                        <td style={bodyCellStyle}>{lead.studentCode || "—"}</td>
                        <td style={bodyCellStyle}>{formatDateValue(lead.registrationDate)}</td>
                        <td style={bodyCellStyle}>{formatDateValue(lead.nextFollowUpAt)}</td>
                        <td style={bodyCellStyle}>{formatDateValue(lead.lastFollowUpAt)}</td>
                        <td style={bodyCellStyle}>{readableLabel(lead.source)}</td>
                        <td className="student-leads-actions-cell" style={{ ...bodyCellStyle, position: "sticky", right: 0, background: "#ffffff" }}>
                          <div className="student-leads-actions" style={{ display: "flex", gap: 8, flexWrap: "wrap", minWidth: 320 }}>
                            {whatsappLink ? <a href={whatsappLink} target="_blank" rel="noreferrer">WhatsApp</a> : null}
                            {phoneLink ? <a href={phoneLink}>Call</a> : null}
                            {emailLink ? <a href={emailLink}>Email</a> : null}
                            {lead.number ? (
                              <button type="button" onClick={() => handleCopy(lead.number, "Phone number")}>Copy phone</button>
                            ) : null}
                            {lead.email ? (
                              <button type="button" onClick={() => handleCopy(lead.email, "Email")}>Copy email</button>
                            ) : null}
                            {canDelete ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteLead(lead)}
                                disabled={deletingId === lead.id}
                                style={{ borderColor: "#fecaca", color: "#991b1b", background: "#fff5f5" }}
                              >
                                {deletingId === lead.id ? "Deleting…" : "Delete completed"}
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
