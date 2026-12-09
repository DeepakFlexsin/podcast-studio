import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { siteConfig } from "@/config/site";
import { fmtTimeRange } from "@/lib/booking-slots";

/*
 * Outgoing email over SMTP. Defaults to Gmail with an App Password:
 *   SMTP_USER = you@gmail.com (or Google Workspace address)
 *   SMTP_PASS = the 16-character App Password (Google Account → Security →
 *               2-Step Verification → App passwords). NOT your normal password.
 * Other providers: also set SMTP_HOST / SMTP_PORT.
 * Recipients are managed by the admin in /admin/settings (notifyEmails).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "a@x.com, b@y.com\nc@z.com" → unique, valid, lower-cased addresses (max 20). */
export function parseEmails(input: string | null | undefined) {
  return Array.from(
    new Set(
      (input ?? "")
        .split(/[\s,;]+/)
        .map((e) => e.trim().toLowerCase())
        .filter((e) => EMAIL_RE.test(e)),
    ),
  ).slice(0, 20);
}

export const mailConfigured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter: Transporter | null = null;
function transport() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        // App passwords are shown with spaces ("abcd efgh ijkl mnop"); strip them.
        pass: (process.env.SMTP_PASS ?? "").replace(/\s+/g, ""),
      },
      // Never let a slow mail server hang the visitor's form submit.
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 10_000,
    });
  }
  return transporter;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(brand: string, title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f4f5;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7">
<tr><td style="background:#0a0a0c;padding:20px 28px;color:#fff;font-size:18px;font-weight:700"><span style="color:#ff5a36">●</span> ${esc(brand)}</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 20px;font-size:22px;line-height:1.3">${esc(title)}</h1>${body}</td></tr>
<tr><td style="padding:16px 28px;background:#fafafa;color:#71717a;font-size:12px">Sent automatically by ${esc(siteConfig.url.replace(/^https?:\/\//, ""))}</td></tr>
</table></td></tr></table></body></html>`;
}

export type EnquiryMail = {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string;
  about?: string | null; // talent name or service title
};

/** Notify the team about a new enquiry. Reply-To is the visitor, so "Reply" answers them directly. */
export async function sendEnquiryEmail(e: EnquiryMail, to: string[], brand: string) {
  const kind = e.type === "talent" ? "Talent booking" : e.type === "service" ? "Service enquiry" : "General enquiry";
  const rows: [string, string | null][] = [
    ["Type", e.about ? `${kind}: ${e.about}` : kind],
    ["Name", e.name],
    ["Email", e.email],
    ["Phone / WhatsApp", e.phone],
    ["Company / brand", e.company],
  ];
  const table = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #f4f4f5;color:#71717a;font-size:13px;width:150px;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:15px">${
          k === "Email" ? `<a href="mailto:${esc(v!)}" style="color:#ff5a36">${esc(v!)}</a>` : esc(v!)
        }</td></tr>`,
    )
    .join("");
  const wa = e.phone?.replace(/\D/g, "");
  const body = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${table}</table>
<p style="margin:24px 0 8px;color:#71717a;font-size:13px">Message</p>
<div style="white-space:pre-wrap;font-size:15px;line-height:1.6;background:#fafafa;border-radius:12px;padding:16px">${esc(e.message)}</div>
<p style="margin:28px 0 0">
<a href="mailto:${esc(e.email)}" style="display:inline-block;background:#ff5a36;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600;font-size:14px">Reply to ${esc(e.name.split(" ")[0])}</a>
${wa && wa.length >= 10 ? `&nbsp;<a href="https://wa.me/${wa}" style="display:inline-block;border:1px solid #e4e4e7;color:#18181b;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:600;font-size:14px">WhatsApp</a>` : ""}
&nbsp;<a href="${siteConfig.url}/admin/enquiries" style="display:inline-block;color:#71717a;padding:12px 8px;font-size:14px">Open in admin →</a>
</p>`;

  const text = [
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    "",
    e.message,
    "",
    `${siteConfig.url}/admin/enquiries`,
  ].join("\n");

  await transport().sendMail({
    from: { name: `${brand} Website`, address: process.env.SMTP_USER! },
    to,
    replyTo: { name: e.name, address: e.email },
    subject: `New ${kind.toLowerCase()} from ${e.name}${e.about ? ` (${e.about})` : ""}`,
    text,
    html: layout(brand, `New ${kind.toLowerCase()}`, body),
    headers: { "X-Entity-Ref-ID": e.id }, // stops Gmail threading unrelated enquiries together
  });
}

/** Used by the "Send test email" button in admin settings. */
export async function sendTestEmail(to: string[], brand: string) {
  await transport().sendMail({
    from: { name: `${brand} Website`, address: process.env.SMTP_USER! },
    to,
    subject: `Test email from ${brand}`,
    text: "Email notifications are working. New enquiries from the website will arrive at this address.",
    html: layout(brand, "Email notifications are working ✓", `<p style="font-size:15px;line-height:1.6">New enquiries from the website will arrive at this address.</p>`),
  });
}

/** Turn an SMTP error into advice an admin can act on. */
export function explainMailError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (/535|Username and Password not accepted|Invalid login|BadCredentials/i.test(msg))
    return "Gmail rejected the login. Use a 16-character App Password (not your normal password) and check SMTP_USER.";
  if (/ETIMEDOUT|ECONNECTION|ECONNREFUSED|ENOTFOUND|timeout/i.test(msg)) return "Couldn't reach the mail server (check SMTP_HOST / SMTP_PORT).";
  return msg.slice(0, 300);
}

/* ---------- Bookings ---------- */

export type BookingMail = {
  id: string;
  talentName: string;
  service: string;
  eventDate: Date;
  startTime?: string | null;
  endTime?: string | null;
  city: string;
  phone: string | null;
  details: string;
  status: string;
  adminNote: string | null;
};
type ClientMail = { name: string; email: string; company?: string | null };

const fmtDate = (d: Date) => new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "UTC" }).format(d);

function detailRows(rows: [string, string | null | undefined][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #f4f4f5;color:#71717a;font-size:13px;width:150px;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:15px">${esc(v!)}</td></tr>`,
    )
    .join("")}</table>`;
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#ff5a36;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600;font-size:14px">${esc(label)}</a>`;

/** New booking → the team's notification list. */
export async function sendBookingTeamEmail(b: BookingMail, c: ClientMail, to: string[], brand: string, kind: "new" | "cancelled" = "new") {
  const label = kind === "cancelled" ? "Booking cancelled" : "New booking";
  const rows: [string, string | null | undefined][] = [
    ["Talent", b.talentName],
    ["Needs", b.service],
    ["Date", fmtDate(b.eventDate)],
    ["Time", fmtTimeRange(b.startTime, b.endTime)],
    ["City", b.city],
    ["Client", c.name],
    ["Email", c.email],
    ["Phone", b.phone],
    ["Company", c.company],
  ];
  await transport().sendMail({
    from: { name: `${brand} Website`, address: process.env.SMTP_USER! },
    to,
    replyTo: { name: c.name, address: c.email },
    subject: `${label}: ${b.talentName} on ${fmtDate(b.eventDate)} (${c.name})`,
    text: [...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", b.details, "", `${siteConfig.url}/admin/bookings`].join("\n"),
    html: layout(
      brand,
      kind === "cancelled" ? `Booking cancelled by the client: ${b.talentName}` : `New booking request: ${b.talentName}`,
      `${detailRows(rows)}<p style="margin:24px 0 8px;color:#71717a;font-size:13px">Details</p>
<div style="white-space:pre-wrap;font-size:15px;line-height:1.6;background:#fafafa;border-radius:12px;padding:16px">${esc(b.details)}</div>
<p style="margin:28px 0 0">${button(`${siteConfig.url}/admin/bookings`, "Review in admin")}</p>`,
    ),
    headers: { "X-Entity-Ref-ID": b.id },
  });
}

const statusCopy: Record<string, { subject: string; title: string; line: string }> = {
  pending: {
    subject: "We've received your booking request",
    title: "Booking request received",
    line: "Thanks! We're checking availability and will confirm within 24 hours.",
  },
  confirmed: { subject: "Your booking is confirmed", title: "Booking confirmed 🎉", line: "Great news: your booking is confirmed. Our team will be in touch with next steps." },
  declined: {
    subject: "Update on your booking request",
    title: "We couldn't confirm this booking",
    line: "Unfortunately this booking isn't possible as requested. Reply to this email and we'll suggest alternatives.",
  },
  completed: { subject: "Thanks for booking with us", title: "Booking completed", line: "Thanks for working with us. We'd love to help with your next campaign." },
  cancelled: { subject: "Your booking was cancelled", title: "Booking cancelled", line: "This booking has been cancelled. You can make a new request any time." },
};

/** Booking received / status changed → the client. Reply-To is the team inbox. */
export async function sendBookingClientEmail(b: BookingMail, c: ClientMail, brand: string, replyTo?: string) {
  const copy = statusCopy[b.status] ?? statusCopy.pending;
  const rows: [string, string | null][] = [
    ["Talent", b.talentName],
    ["Needs", b.service],
    ["Date", fmtDate(b.eventDate)],
    ["Time", fmtTimeRange(b.startTime, b.endTime)],
    ["City", b.city],
    ["Status", b.status[0].toUpperCase() + b.status.slice(1)],
  ];
  const note = b.adminNote
    ? `<p style="margin:24px 0 8px;color:#71717a;font-size:13px">Message from our team</p><div style="white-space:pre-wrap;font-size:15px;line-height:1.6;background:#fff7ed;border-radius:12px;padding:16px">${esc(b.adminNote)}</div>`
    : "";
  await transport().sendMail({
    from: { name: brand, address: process.env.SMTP_USER! },
    to: { name: c.name, address: c.email },
    ...(replyTo ? { replyTo } : {}),
    subject: `${copy.subject}: ${b.talentName}`,
    text: [`Hi ${c.name.split(" ")[0]},`, "", copy.line, "", ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), b.adminNote ? `\n${b.adminNote}` : "", "", `${siteConfig.url}/account`].join("\n"),
    html: layout(
      brand,
      copy.title,
      `<p style="font-size:15px;line-height:1.6;margin:0 0 20px">Hi ${esc(c.name.split(" ")[0])}, ${esc(copy.line)}</p>${detailRows(rows)}${note}
<p style="margin:28px 0 0">${button(`${siteConfig.url}/account`, "View my bookings")}</p>`,
    ),
    headers: { "X-Entity-Ref-ID": `${b.id}-${b.status}` },
  });
}
