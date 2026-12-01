import { useEffect, useMemo, useState } from "react";
import { saveAnnouncementRow } from "../services/communicationService";
import { useSearchParams } from "react-router-dom";
import {
  getUpcomingHolidays,
  importHolidays,
  syncHolidaysToSheet,
  saveSchoolBreak,
  updateHoliday,
} from "../services/holidayCalendarService";
import { listClasses } from "../services/classesService";
import OperationsCommunicationPanel from "../components/OperationsCommunicationPanel";

const currentYear = new Date().getFullYear();

function buildDefaultAdminNote(holiday) {
  const name = String(holiday.name || holiday.localName || "Holiday").trim() || "Holiday";
  const label = holiday.date ? `${name} (${holiday.date})` : name;
  return holiday.schoolClosed
    ? `School closed for ${label}.`
    : `School remains open for ${label}.`;
}

function getAdminNote(holiday) {
  const stored = holiday.adminNote ?? holiday.notes ?? "";
  return String(stored).trim() ? stored : buildDefaultAdminNote(holiday);
}

function isAutoAdminNote(holiday) {
  const stored = holiday.adminNote ?? holiday.notes ?? "";
  return holiday.adminNoteAuto === true || !String(stored).trim();
}

export default function HolidayCalendarPage() {
  const [searchParams] = useSearchParams();
  const requestedYear = Number(searchParams.get("year"));
  const [year, setYear] = useState(Number.isInteger(requestedYear) && requestedYear >= 2000 && requestedYear <= 2100 ? requestedYear : currentYear);
  const [holidays, setHolidays] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [updatingDate, setUpdatingDate] = useState("");
  const [sendingDate, setSendingDate] = useState("");
  const [previewByDate, setPreviewByDate] = useState({});
  const [selectedPreviewDate, setSelectedPreviewDate] = useState("");
  const [announcementAudience, setAnnouncementAudience] = useState({});
  const [classes, setClasses] = useState([]);
  const [breakStart, setBreakStart] = useState("");
  const [breakEnd, setBreakEnd] = useState("");
  const [savingBreak, setSavingBreak] = useState(false);
  const [breakStatus, setBreakStatus] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  const yearOptions = useMemo(() => [currentYear, currentYear + 1], []);

  async function loadHolidays(selectedYear) {
    setLoading(true);
    try {
      const list = await getUpcomingHolidays({ year: selectedYear, countryCode: "GH" });
      setHolidays(list);
      setStatus(`Loaded ${list.length} upcoming holiday(s) for ${selectedYear}.`);
    } catch (error) {
      setStatus(error.message || "Failed to load holidays.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHolidays(year);
  }, [year]);


  useEffect(() => {
    let cancelled = false;

    listClasses()
      .then((rows) => {
        if (!cancelled) setClasses(Array.isArray(rows) ? rows : []);
      })
      .catch((error) => {
        if (!cancelled) setStatus(error.message || "Failed to load classes.");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleImport() {
    setLoading(true);
    try {
      const result = await importHolidays({ year, countryCode: "GH" });
      await loadHolidays(year);
      setStatus(`Import complete for ${year}. Imported: ${result.imported || 0}.`);
    } catch (error) {
      setStatus(error.message || "Import failed.");
      setLoading(false);
    }
  }

  async function handleSyncSheet() {
    setSyncing(true);
    try {
      await syncHolidaysToSheet(year);
      setStatus("Holidays synced to Google Sheet.");
    } catch (error) {
      setStatus(`Google Sheet sync failed: ${error.message || "Unknown error."}`);
    } finally {
      setSyncing(false);
    }
  }

  async function handleSaveBreak(event) {
    event.preventDefault();
    if (savingBreak) return;
    setSavingBreak(true);
    setBreakStatus("");
    try {
      const count = await saveSchoolBreak({ start: breakStart, end: breakEnd, today });
      const startYear = Number(breakStart.slice(0, 4));
      if (year === startYear) await loadHolidays(year);
      else setYear(startYear);
      setBreakStatus(`School is closed for ${count} dates from ${breakStart} through ${breakEnd}. Review existing sessions in Live Classes.`);
    } catch (error) {
      setBreakStatus(error.message || "Could not save the school break.");
    } finally {
      setSavingBreak(false);
    }
  }

  function buildHolidayUpdate(holiday, fields = {}) {
    const nextHoliday = { ...holiday, ...fields };
    const adminNoteAuto = fields.adminNoteAuto === false
      ? false
      : (fields.adminNoteAuto === true ? true : isAutoAdminNote(nextHoliday));
    return {
      schoolClosed: Boolean(nextHoliday.schoolClosed),
      adminNote: adminNoteAuto ? buildDefaultAdminNote(nextHoliday) : getAdminNote(nextHoliday),
      adminNoteAuto,
      studentMessage: nextHoliday.studentMessage || "",
      autoSendNotice: false,
      noticeAudienceType: nextHoliday.noticeAudienceType === "class" ? "class" : "all_active",
      noticeClassName: nextHoliday.noticeAudienceType === "class" ? (nextHoliday.noticeClassName || "") : "",
    };
  }

  async function handleUpdate(date, fields) {
    const holiday = holidays.find((item) => item.date === date);
    if (!holiday) return;

    const payload = buildHolidayUpdate(holiday, fields);
    setUpdatingDate(date);
    try {
      const result = await updateHoliday({ date, countryCode: "GH", ...payload });
      setHolidays((prev) => prev.map((item) => (
        item.date === date
          ? {
            ...item,
            ...payload,
            schoolClosed: typeof result.schoolClosed === "boolean" ? result.schoolClosed : payload.schoolClosed,
            adminNote: typeof result.adminNote === "string" ? result.adminNote : payload.adminNote,
            adminNoteAuto: typeof result.adminNoteAuto === "boolean" ? result.adminNoteAuto : payload.adminNoteAuto,
            autoSendNotice: typeof result.autoSendNotice === "boolean" ? result.autoSendNotice : payload.autoSendNotice,
            noticeStatus: result.noticeStatus || item.noticeStatus,
          }
          : item
      )));
      setStatus(`Updated holiday for ${date}.`);
    } catch (error) {
      setStatus(error.message || "Update failed.");
    } finally {
      setUpdatingDate("");
    }
  }

  function draft(holiday) {
    const name = holiday.name || holiday.localName || "Holiday";
    const message = holiday.studentMessage?.trim() || (holiday.schoolClosed
      ? `There will be no classes on ${holiday.date} due to ${name}.`
      : `School remains open on ${holiday.date} (${name}).`);
    return { announcement: message, topic: "Holiday Notice", subject: `Holiday notice: ${name}`, date: holiday.date, className: announcementAudience[holiday.date] || "" };
  }

  function handlePreview(holiday) {
    const row = draft(holiday);
    if (!row.className) return setStatus("Select an announcement audience first.");
    setPreviewByDate(prev => ({ ...prev, [holiday.date]: row }));
    setSelectedPreviewDate(holiday.date);
  }

  async function handleSendNow(holiday) {
    const row = draft(holiday);
    if (!row.className || JSON.stringify(row) !== JSON.stringify(previewByDate[holiday.date])) {
      return setStatus("Preview this exact message and audience before sending.");
    }
    setSendingDate(holiday.date);
    try {
      const receipt = await saveAnnouncementRow(row);
      if (!receipt.sheet?.success) throw new Error("Announcement was not accepted.");
      setStatus(`Holiday announcement for ${holiday.date} accepted by the communication worker. Check Communication history for delivery status.`);
      setPreviewByDate(prev => ({ ...prev, [holiday.date]: null }));
      setSelectedPreviewDate("");
    } catch (error) {
      setStatus(error.message || "Announcement failed.");
    } finally {
      setSendingDate("");
    }
  }

  function updateLocalHoliday(date, fields) {
    setHolidays((prev) => prev.map((item) => (item.date === date ? { ...item, ...fields } : item)));
  }

  return (
    <div className="page-container holiday-calendar-page">
      <h1>Holiday Calendar (Ghana)</h1>
      <p>Upcoming holidays appear on the dashboard. Emails are manual only: preview the message and recipients, then send when ready.</p>
      <OperationsCommunicationPanel context="holidays" />
      <form onSubmit={handleSaveBreak} className="card" style={{ display: "grid", gap: 12, padding: 16, marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Add school break</h2>
        <p style={{ margin: 0 }}>Both dates are included. New timetables skip these dates. Review and reschedule existing sessions in <a href="/live-classes">Live Classes</a>.</p>
        <div className="holiday-calendar-toolbar" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <label>First day <input type="date" value={breakStart} min={today} max={`${currentYear + 1}-12-31`} required disabled={savingBreak} onChange={event => setBreakStart(event.target.value)} /></label>
          <label>Last day <input type="date" value={breakEnd} min={breakStart || today} max={`${currentYear + 1}-12-31`} required disabled={savingBreak} onChange={event => setBreakEnd(event.target.value)} /></label>
          <button type="submit" disabled={savingBreak || loading || Boolean(updatingDate)}>{savingBreak ? "Saving…" : "Save school break"}</button>
        </div>
        {breakStatus && <p role="status" style={{ margin: 0 }}>{breakStatus}</p>}
      </form>

      <div className="holiday-calendar-toolbar" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <label htmlFor="holiday-year">Year:</label>
        <select id="holiday-year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {yearOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <button type="button" onClick={handleImport} disabled={loading}>Import Ghana holidays</button>
        <button type="button" onClick={handleSyncSheet} disabled={loading || syncing}>
          {syncing ? "Syncing..." : "Sync to Holidays Sheet"}
        </button>
      </div>

      {status ? <p>{status}</p> : null}

      <p>Holiday emails use the existing Announcements sheet. Select an audience, preview, and send manually. No additional scheduled job is required.</p>
      {selectedPreviewDate && previewByDate[selectedPreviewDate] ? (
        <section className="card" style={{ marginBottom: 16, padding: 14 }}>
          <strong>Email preview — {selectedPreviewDate}</strong>
          <p>Audience: {previewByDate[selectedPreviewDate].className === "all_active" ? "All active students" : previewByDate[selectedPreviewDate].className}</p>
          <p>Subject: {previewByDate[selectedPreviewDate].subject}</p>
          <p style={{ whiteSpace: "pre-wrap" }}>{previewByDate[selectedPreviewDate].announcement}</p>
          <button type="button" onClick={() => setSelectedPreviewDate("")}>Close preview</button>
        </section>
      ) : null}

      <div className="holiday-calendar-table-wrap" style={{ overflowX: "auto" }}>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" }}>
            {holidays.map((holiday) => {
              const adminNote = getAdminNote(holiday);
              const studentMessage = holiday.studentMessage || "";
              const previewIsCurrent = JSON.stringify(previewByDate[holiday.date]) === JSON.stringify(draft(holiday));
              return (
                <section className="card" key={`${holiday.countryCode}_${holiday.date}`} style={{ display: "grid", gap: 10, padding: 14, minWidth: 0 }}>
                  <h2 style={{ margin: 0 }}>{holiday.name || holiday.localName || "School break"}</h2>
                  <div>{holiday.date} · {holiday.schoolClosed ? "School closed" : "School open"}</div>
                  <div>
                    <button
                      type="button"
                      disabled={updatingDate === holiday.date}
                      onClick={() => handleUpdate(holiday.date, {
                        schoolClosed: !holiday.schoolClosed,
                        ...(!holiday.schoolClosed ? {} : { autoSendNotice: false }),
                      })}
                    >
                      Set {holiday.schoolClosed ? "NO" : "YES"}
                    </button>
                  </div>
                  <div>
                    <input
                      type="text"
                      value={adminNote}
                      placeholder="Admin note"
                      onChange={(e) => {
                        const nextAdminNote = e.target.value;
                        updateLocalHoliday(holiday.date, {
                          adminNote: nextAdminNote,
                          adminNoteAuto: false,
                        });
                      }}
                      onBlur={(e) => {
                        const nextAdminNote = e.target.value;
                        handleUpdate(holiday.date, {
                          adminNote: nextAdminNote,
                          adminNoteAuto: !nextAdminNote.trim(),
                        });
                      }}
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={studentMessage}
                      placeholder="Optional student message"
                      onChange={(e) => {
                        const nextStudentMessage = e.target.value;
                        updateLocalHoliday(holiday.date, { studentMessage: nextStudentMessage });
                      }}
                      onBlur={(e) => handleUpdate(holiday.date, { studentMessage: e.target.value })}
                    />
                  </div>
                  <label style={{display:"grid", gap:6}}>
                    Announcement audience
                    <select value={announcementAudience[holiday.date] || ""} onChange={e => setAnnouncementAudience(prev => ({ ...prev, [holiday.date]: e.target.value }))} disabled={Boolean(sendingDate)}>
                      <option value="">Select audience</option>
                      <option value="all_active">All active students (not only affected classes)</option>
                      {classes.map(klass => {
                        const name = klass.name || klass.className || klass.classId || klass.id;
                        return name ? <option key={name} value={name}>{name}</option> : null;
                      })}
                    </select>
                  </label>
                  <p style={{margin:0}}>Select the affected class, or explicitly choose all active students. Leaving the student message blank uses the default holiday message.</p>
                  <button type="button" disabled={Boolean(sendingDate) || !announcementAudience[holiday.date]} onClick={() => handlePreview(holiday)}>Preview email</button>
                  <button type="button" disabled={Boolean(sendingDate) || !previewIsCurrent || selectedPreviewDate !== holiday.date || updatingDate === holiday.date} onClick={() => handleSendNow(holiday)}>{sendingDate === holiday.date ? "Sending..." : "Send holiday email manually"}</button>
                </section>
              );
            })}
        </div>
      </div>
    </div>
  );
}
