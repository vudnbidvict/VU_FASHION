import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    transporter = null;
    return null;
  }
  const port = Number(SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Wraps body HTML in the house email layout. */
export function emailLayout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#eeeee8;font-family:Arial,sans-serif;color:#1d2a23">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#f8f8f4">
<tr><td style="padding:28px 32px;border-bottom:1px solid #d6d9d2;font-family:Georgia,serif;font-size:28px;letter-spacing:2px">VU</td></tr>
<tr><td style="padding:32px"><h1 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 16px">${escapeHtml(title)}</h1>
${bodyHtml}</td></tr>
<tr><td style="padding:20px 32px;font-size:12px;color:#4d5a52;border-top:1px solid #d6d9d2">VU FASHION · 18 Hàng Bông, Hà Nội · 1900 0000</td></tr>
</table></td></tr></table></body></html>`;
}

/**
 * Sends an email. Never throws: a mail failure must not break checkout or
 * booking. Without SMTP settings, the message is logged instead.
 */
export async function sendMail(msg: { to: string; subject: string; html: string; replyTo?: string }) {
  const t = getTransporter();
  if (!t) {
    console.info(`[mail] SMTP not configured - skipped "${msg.subject}" to ${msg.to}`);
    return;
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, ...msg });
  } catch (err) {
    console.error("[mail] send failed:", err instanceof Error ? err.message : err);
  }
}
