import { Router } from "express";
import crypto from "node:crypto";
import { leadsCollection } from "./db.js";
import { notifyTeam, confirmToVisitor } from "./mail.js";
import { estimate, SERVICES, SCOPES, TIMELINES, FEATURES } from "./pricing.js";

const router = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Per-IP limiter (in-memory; fine for a single long-running server).
const buckets = new Map();
function limited(bucket, ip, max, windowMs) {
  const now = Date.now(), k = `${bucket}:${ip}`;
  const recent = (buckets.get(k) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  buckets.set(k, recent);
  if (buckets.size > 5000) for (const [key, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(key);
  return recent.length > max;
}

router.post("/estimate", async (req, res) => {
  if (limited("estimate", req.ip, 5, 10 * 60 * 1000))
    return res.status(429).json({ error: "Too many requests. Try again in a few minutes." });

  const b = req.body || {};
  // Honeypot: bots fill the hidden field. Pretend success and store nothing.
  if (b.website) return res.json({ ok: true });

  const name = String(b.name || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const phone = String(b.phone || "").trim().slice(0, 20);
  const message = String(b.message || "").trim().slice(0, 1000);
  const features = Array.isArray(b.features) ? b.features.filter((f) => FEATURES[f]) : [];

  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = "Enter your name.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  if (!SERVICES[b.service] || !SCOPES[b.scope] || !TIMELINES[b.timeline]) errors.estimate = "Choose a service, scope and timeline.";
  if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });

  // Recompute here so the stored number can't be tampered with.
  const lead = {
    name, email, phone, message, features,
    service: b.service, scope: b.scope, timeline: b.timeline,
    estimate: estimate({ service: b.service, scope: b.scope, timeline: b.timeline, features }),
    createdAt: new Date(),
  };

  try {
    await (await leadsCollection()).insertOne(lead);
  } catch (err) {
    console.error("DB error:", err.message);
    return res.status(500).json({ error: "Could not save your request. Please try again." });
  }

  // Emails are best-effort: a mail failure must not lose the lead.
  try { await notifyTeam(lead); } catch (err) { console.error("Team mail error:", err.message); }
  // At most 2 confirmations per address per hour, so the form can't be used to spam someone else's inbox.
  if (!limited("confirm", email, 2, 60 * 60 * 1000)) {
    try { await confirmToVisitor(lead); } catch (err) { console.error("Visitor mail error:", err.message); }
  }

  res.json({ ok: true, estimate: lead.estimate });
});

function keyMatches(given) {
  const want = process.env.ADMIN_KEY || "";
  if (!want || !given) return false;
  const a = Buffer.from(String(given)), c = Buffer.from(want);
  return a.length === c.length && crypto.timingSafeEqual(a, c);
}

router.get("/admin/leads", async (req, res) => {
  if (limited("admin", req.ip, 20, 10 * 60 * 1000)) return res.status(429).json({ error: "Too many attempts." });
  if (!keyMatches(req.get("x-admin-key"))) return res.status(401).json({ error: "Invalid admin key." });
  try {
    const leads = await (await leadsCollection()).find().sort({ createdAt: -1 }).limit(200).toArray();
    res.json({ count: leads.length, leads });
  } catch (err) {
    console.error("DB error:", err.message);
    res.status(500).json({ error: "Could not load leads." });
  }
});

export default router;