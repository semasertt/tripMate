import "server-only";

// Transactional email via Resend's HTTP API. Without RESEND_API_KEY (local development)
// messages are printed to the server console so links can still be followed.

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY);

const appUrl = () => process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
export const absoluteUrl = (path: string) => new URL(path, appUrl()).toString();

type Email = {
  to: string;
  subject: string;
  heading: string;
  paragraphs: string[];
  action?: { label: string; url: string };
};

export async function sendEmail(email: Email) {
  if (!emailEnabled()) {
    console.info(
      `\n📧 [email to ${email.to}] ${email.subject}\n   ${email.paragraphs.join("\n   ")}${email.action ? `\n   ${email.action.label}: ${email.action.url}` : ""}\n`,
    );
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "TripMate <onboarding@resend.dev>",
      to: email.to,
      subject: email.subject,
      html: renderHtml(email),
      text: [email.heading, ...email.paragraphs, email.action ? `${email.action.label}: ${email.action.url}` : ""].join("\n\n"),
    }),
  });
  if (!res.ok) {
    console.error(`Resend error ${res.status}: ${await res.text()}`);
  }
}

// Notifications must never break the action that triggered them.
export async function sendEmailSafely(email: Email) {
  try {
    await sendEmail(email);
  } catch (error) {
    console.error("Email failed", error);
  }
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function renderHtml({ heading, paragraphs, action }: Email) {
  return `<!doctype html><html><body style="margin:0;background:#f8f9ff;font-family:Arial,Helvetica,sans-serif;color:#0d1c2f">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="100%" style="max-width:520px;background:#ffffff;border-radius:20px;padding:32px" cellpadding="0" cellspacing="0">
<tr><td style="font-size:20px;font-weight:700;color:#0057c1;padding-bottom:24px">🧭 TripMate</td></tr>
<tr><td style="font-size:22px;font-weight:700;padding-bottom:16px">${escape(heading)}</td></tr>
${paragraphs.map((p) => `<tr><td style="font-size:15px;line-height:24px;color:#424753;padding-bottom:12px">${escape(p)}</td></tr>`).join("")}
${action ? `<tr><td style="padding:16px 0 8px"><a href="${escape(action.url)}" style="display:inline-block;background:#0057c1;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:999px">${escape(action.label)}</a></td></tr>` : ""}
<tr><td style="font-size:12px;color:#727785;padding-top:24px">You're receiving this because you have a TripMate account.</td></tr>
</table></td></tr></table></body></html>`;
}
