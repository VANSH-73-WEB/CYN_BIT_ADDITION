import "dotenv/config";
import express from "express";
import cors from "cors";
import roles from "./jobs.js";
import { matchRoles } from "./matcher.js";
import estimateRouter from "./estimate.js";

const app = express();
const PORT = process.env.PORT || 5000;
const origins = (process.env.CLIENT_ORIGIN || "").split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
console.log("Allowed origins:", origins);
app.use(cors({ origin: origins.length ? origins : true }));
app.set("trust proxy", 1); // correct client IPs behind Render/Railway proxies
app.use(express.json({ limit: "30kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "cynbit-api" }));

app.get("/api/jobs", (req, res) => {
  const q = String(req.query.q || "").toLowerCase(), category = String(req.query.category || "").toLowerCase();
  const type = String(req.query.type || "").toLowerCase(), location = String(req.query.location || "").toLowerCase();
  const jobs = roles.filter((j) =>
    (!q || `${j.title} ${j.category} ${j.summary} ${j.skills.join(" ")}`.toLowerCase().includes(q)) &&
    (!category || j.category.toLowerCase() === category) &&
    (!type || j.type.toLowerCase() === type) &&
    (!location || j.workMode.toLowerCase().includes(location)));
  res.json({ count: jobs.length, jobs });
});

app.get("/api/jobs/:slug", (req, res) => {
  const job = roles.find((j) => j.slug === req.params.slug);
  job ? res.json({ job }) : res.status(404).json({ error: "Role not found" });
});

app.post("/api/match", (req, res) => {
  const { skills = [], experience = "fresher", interests = [], workPreference = "any" } = req.body || {};
  if (!Array.isArray(skills) || !Array.isArray(interests)) return res.status(400).json({ error: "skills and interests must be arrays" });
  if (skills.length > 50 || interests.length > 10) return res.status(400).json({ error: "Too many profile values" });
  const profile = { skills: skills.map((s) => String(s).slice(0, 40)), experience: String(experience), interests: interests.map(String), workPreference: String(workPreference) };
  res.json({ count: roles.length, matches: matchRoles(roles, profile) });
});

app.use("/api", estimateRouter);

app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: "Internal server error" }); });

app.listen(PORT, () => console.log(`Cynbit API running on port ${PORT}`));
