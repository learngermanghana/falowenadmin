function date(value, timezone) {
  return new Date(value).toLocaleString("en-GB", { timeZone: timezone, dateStyle: "medium", timeStyle: "short" });
}
export default function LiveClassChangePreview({ preview, timezone = "Africa/Accra" }) {
  if (preview.error) return <div role="alert" className="live-workspace-alert">{preview.error}</div>;
  if (!preview.plan) return null;
  const plan = preview.plan;
  return <section className="live-workspace-preview" aria-label="Schedule change preview">
    <strong>{plan.changes.length} lesson(s) affected · Time zone: {timezone} · New class end: {plan.endDate || "Unchanged"}</strong>

    <div style={{ maxHeight: 250, overflow: "auto" }}>
      <table><thead><tr><th>Lesson</th><th>Current date</th><th>After saving</th></tr></thead>
        <tbody>{plan.changes.map(change => <tr key={change.session.id}>
          <td>{change.session.topic}</td><td>{date(change.session.startsAt, timezone)}</td>
          <td>{change.plannedStatus === "cancelled" ? "Cancelled" : date(change.startsAt, timezone)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
