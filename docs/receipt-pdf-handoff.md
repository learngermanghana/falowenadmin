# Falowen tuition payment receipt PDFs

The verified payment announcement source now supports a short payment-confirmation email with an **attached branded PDF receipt** instead of a text-only receipt.

## Deployment order (two independent runtimes)

1. Deploy the updated `sendStudentPaymentUpdateEmail` Firebase trigger from `functions/studentPaymentUpdateEmails.js` using the usual verified production workflow. While the older Apps Script is still installed, it can continue sending the existing legacy text notice with the additional JSON fields ignored.
2. Replace the **entire** bound Announcements Apps Script source with the provided full handoff file `Falowen_Announcements_PDF_Receipts_20261122.gs`. It preserves certificate/transcript generation, the existing webhook token, and the existing outbox; do not paste only a partial helper.
3. Save and **redeploy a new web-app version** of the Apps Script. A GitHub or Vercel deployment alone does not redeploy Apps Script. Older queued student payment updates without structured JSON remain legacy notices during the cutover; newly structured verified events get PDF attachments. Malformed nonempty payloads never silently downgrade.
4. Verify with **test-mode or otherwise non-charging** payment events: first and second student instalments, a fully-paid student, and an organisation receipt. Inspect the PDF attachment and make sure the email does not create another student credit.

## Financial invariants

- Only the already existing verified finance webhook sends these receipt types. Manually edited Announcements rows do not become official payment receipts.
- `payment_update` has a versioned `receipt_payload_json` with **the latest transaction amount**, total tuition credited, optional remaining balance, payment reference, student identity and provider; the PDF amount must be **the latest transaction amount**, not the cumulative total.
- `organisation_payment_receipt` continues to receive the versioned, server-verified organisation allocation payload. The PDF shows the transaction amount, allocation breakdown, fees and outstanding amount only where confirmed.
- If a **nonempty** financial payload is invalid or PDF conversion fails, the Apps Script must not silently fall back to a text-only financial receipt. Empty historical student payment payloads can retain legacy notice behavior during the deployment transition.
- The existing MailApp/Outbox attachment storage and recipient/event dedupe continue to apply. No new scheduled trigger, paid PDF API, or external document service is needed.
- Historical receipt emails and completed transaction records remain unchanged. **Do not auto-resend them solely because this template changed.**

## Smoke tests

- Student: initial verified tuition credit GHS 2,000, remaining GHS 1,000 -> PDF shows GHS 2,000 received, GHS 2,000 total paid, GHS 1,000 due.
- Student: later verified credit GHS 1,000 -> separate PDF shows GHS 1,000 received, GHS 3,000 total paid, GHS 0 due (if supported by the ledger).
- A balance-only edit, an unverified or replayed Paystack reference, or an impossible total should produce **no new receipt**.
- Organisation: partial manual payment must reconcile with the sum of student allocations and must show remaining tuition separately. A Paystack organisation checkout keeps processing charges separate from tuition credits.

## Verified level-enrollment receipts

The Admin webhook and existing syncLevelEnrollmentSheet worker submit an individual payment_update receipt after the verified level allocation is committed. No new scheduler or trigger is required. The sender verifies the paid payment intent and both reference-keyed ledger copies. New allocations preserve the post-transaction tuition total and balance in receiptTotals, regardless of subsequent payments or programme switches. The receipt email explicitly separates tuition credit, processing surcharge and gross amount; the existing PDF renderer receives the same structured fields. Verify its deployed template displays the fee fields before declaring PDF fee rendering complete.

The Admin Payments / Payment Links panel's **Verify Paystack / recover payment & receipt** action accepts an exact existing payment reference. An allocated payment only rechecks synchronization and receipt submission; it is never credited again. For historical transactions without receiptTotals only the latest recorded Paystack reference can use current reconciled enrollment totals. Older references need staff review. A per-reference levelPaymentReceiptStates record prevents duplicate submissions and checks the legacy sender's matching reference. An acknowledged webhook is recorded as submitted, not confirmed delivered. An ambiguous timeout is marked uncertain and requires checking Outbox/Sent before any reissue; no automatic historical batch resend occurs.

Deploy Admin API and syncLevelEnrollmentSheet worker first, then Campus payment backend for immutable snapshots. Test a non-charging receipt payload against the existing announcement Apps Script and verify delivery and attached PDF before production recovery.
