import { SERVICES, SCOPES, TIMELINES, FEATURES, inr } from "./pricing.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const row = (k, v) => `<tr><td style="padding:6px 14px 6px 0"><b>${k}</b></td><td style="padding:6px 0">${esc(v)}</td></tr>`;
const wrap = (inner) => `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#18243a">${inner}</div>`;

function configured() {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL, NOTIFY_EMAIL } = process.env;
  return Boolean(BREVO_API_KEY && BREVO_SENDER_EMAIL && NOTIFY_EMAIL);
}

// One call to Brevo's transactional email API.
async function brevoSend({ to, replyTo, subject, htmlContent, tags }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: process.env.BREVO_SENDER_NAME || "Cynbit Estimator", email: process.env.BREVO_SENDER_EMAIL },
      to, replyTo, subject, htmlContent, tags,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

const summary = (lead) => {
  const e = lead.estimate;
  return [
    ["Service", SERVICES[lead.service].label], ["Scope", SCOPES[lead.scope].label],
    ["Timeline", TIMELINES[lead.timeline].label],
    ["Extras", lead.features.map((f) => FEATURES[f].label).join(", ") || "none"],
    ["Estimate", `${inr(e.low)} to ${inr(e.high)}, about ${e.weeks} weeks`],
  ];
};

// Alert to the team (NOTIFY_EMAIL) about a new lead.
export async function notifyTeam(lead) {
  if (!configured()) return false;
  const rows = [["Name", lead.name], ["Email", lead.email], ["Phone", lead.phone || "-"], ...summary(lead)];
  await brevoSend({
    to: [{ email: process.env.NOTIFY_EMAIL }],
    replyTo: { email: lead.email, name: lead.name },
    subject: `New lead: ${lead.name} (${SERVICES[lead.service].label})`,
    htmlContent: wrap(`<table>${rows.map(([k, v]) => row(k, v)).join("")}</table><p style="white-space:pre-wrap">${esc(lead.message || "(no message)")}</p>`),
    tags: ["estimator-lead"],
  });
  return true;
}

// Confirmation to the visitor who submitted the form. Replies go to NOTIFY_EMAIL.
export async function confirmToVisitor(lead) {
  if (!configured()) return false;
  const e = lead.estimate;
  await brevoSend({
    to: [{ email: lead.email, name: lead.name }],
    replyTo: { email: process.env.NOTIFY_EMAIL },
    subject: "Your project estimate request",
    htmlContent: wrap(
      `<p>Hi ${esc(lead.name)},</p>` +
      `<p>Thanks for your interest. Here is the ballpark we calculated from your answers:</p>` +
      `<p style="font-size:20px;margin:8px 0"><b>${inr(e.low)} to ${inr(e.high)}</b> &middot; about ${e.weeks} weeks</p>` +
      `<table>${summary(lead).slice(0, 4).map(([k, v]) => row(k, v)).join("")}</table>` +
      `<p>This is a rough range, not a quote. We have your details and will get back to you with next steps. You can reply to this email with any questions.</p>` +
      `<p style="color:#748196;font-size:12px">You received this because this address was entered in a project estimator form. If that wasn't you, you can ignore this email.</p>`
    ),
    tags: ["estimator-confirmation"],
  });
  return true;
}