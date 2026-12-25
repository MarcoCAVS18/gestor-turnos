// functions/emailService.js
//
// Sends transactional emails via Resend (https://resend.com).
// Uses Node 20's native fetch — no extra npm package needed.
// Every email is built on the one layout (emailLayout.js): account emails in
// accountEmails.js, announcements in announcements.js, file notices in fileRetention.js.

const accountEmails = require('./accountEmails');

const FROM = 'Orary <noreply@orary.app>';

// ── Core sender ───────────────────────────────────────────────────────────────

/**
 * Send an HTML email via Resend REST API.
 * @param {{ to: string, subject: string, html: string, replyTo?: string }} options
 */
const sendEmail = async ({ to, subject, html, replyTo }) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured.');

  const payload = { from: FROM, to: [to], subject, html };
  if (replyTo) payload.reply_to = replyTo;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => String(response.status));
    throw new Error(`Resend error ${response.status}: ${errorText}`);
  }

  return response.json();
};

/**
 * Send up to 100 emails in one Resend batch call.
 * @param {Array<{ to: string, subject: string, html: string, headers?: object }>} emails
 * @param {string} [idempotencyKey] same key = Resend won't send the batch twice (24 h)
 */
const sendBatch = async (emails, idempotencyKey) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured.');
  if (!emails.length) return { data: [] };
  if (emails.length > 100) throw new Error('Resend batches are limited to 100 emails.');

  const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const response = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers,
    body: JSON.stringify(emails.map(({ to, subject, html, headers: h }) => ({
      from: FROM, to: [to], subject, html, ...(h ? { headers: h } : {}),
    }))),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => String(response.status));
    throw new Error(`Resend batch error ${response.status}: ${errorText}`);
  }

  return response.json();
};

// ── Account emails (accountEmails.js builds them, in the person's language) ──

const sendBuilt = (to, built) => sendEmail({ to, subject: built.subject, html: built.html });

/** @param {{ email, displayName, link, language }} params */
const sendVerificationEmail = ({ email, displayName, link, language }) =>
  sendBuilt(email, accountEmails.verificationEmail({ language, displayName, link }));

/** @param {{ email, link, language }} params */
const sendPasswordResetEmail = ({ email, link, language }) =>
  sendBuilt(email, accountEmails.passwordResetEmail({ language, email, link }));

/** Sent to the OLD address. @param {{ oldEmail, newEmail, displayName, language }} params */
const sendEmailChangeNotification = ({ oldEmail, newEmail, displayName, language }) =>
  sendBuilt(oldEmail, accountEmails.emailChangeEmail({ language, displayName, oldEmail, newEmail }));

/** @param {{ email, displayName, language }} params */
const sendMFAEnrollmentNotification = ({ email, displayName, language }) =>
  sendBuilt(email, accountEmails.mfaEnabledEmail({ language, displayName }));

/** @param {{ email, displayName, language, amountCents, currency, renewsAt, invoiceUrl }} params */
const sendSubscriptionConfirmationEmail = ({ email, ...rest }) =>
  sendBuilt(email, accountEmails.premiumWelcomeEmail(rest));

module.exports = {
  sendEmail,
  sendBatch,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendEmailChangeNotification,
  sendMFAEnrollmentNotification,
  sendSubscriptionConfirmationEmail,
};
