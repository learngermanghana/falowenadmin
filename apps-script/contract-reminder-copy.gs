// Import into the existing Contract Reminder project. Pass the dates for the
// enrollment being billed, using YYYY-MM-DD text from the level ledger.
function buildContractPaymentReminder(input) {
  const deadline = parseContractReminderDay(input.paymentDeadline);
  const contractEnd = parseContractReminderDay(input.contractEnd);
  const lastAccess = new Date(Math.min(deadline.getTime(), contractEnd.getTime()));
  const lastPayment = new Date(deadline.getTime() + 30 * 86400000);
  const format = date => Utilities.formatDate(date, "UTC", "d MMMM yyyy");
  const course = input.course;
  return {
    subject: "Payment reminder for " + course,
    body: [
      "Dear " + input.name + ",",
      "You have paid " + input.paidText + " for " + course + ". You still owe " + input.balanceText +
        ". Your payment is due on " + format(deadline) + ".",
      "To pay, sign in to Falowen and open Account → Billing.",
      "If you still owe money after " + format(lastAccess) + ", your " + course + " access will pause.",
      "Pay the full balance by " + format(lastPayment) + " to get back into " + course +
        ". A part payment does not give you more time.",
      "If you miss the final date, your " + course +
        " enrolment will end. To join again, you will need to register and pay the course fee at that time. You cannot use your earlier payments for the new enrolment.",
      "You can still use any other Falowen course or exam access that is valid.",
      "If you need help, please reply to this email.",
      "Kind regards,\nLearn Language Education Academy",
    ].join("\n\n"),
  };
}

function parseContractReminderDay(value) {
  const date = new Date(value + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value) throw new Error("Invalid enrollment date");
  return date;
}
