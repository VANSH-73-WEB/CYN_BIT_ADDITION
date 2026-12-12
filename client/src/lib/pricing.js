// Mirror of server/src/pricing.js, used only for the live preview. The server recomputes the stored estimate.
// Shared by the browser (live preview) and the API (authoritative number).
// Prices are illustrative placeholders in INR; Cynbit can tune them here.
export const SERVICES = {
  web: { label: "Website or web app", hint: "Marketing sites, portals, dashboards", base: 25000 },
  app: { label: "Mobile app", hint: "iOS and Android", base: 60000 },
  ai: { label: "AI automation", hint: "Chatbots, workflows, data pipelines", base: 45000 },
  seo: { label: "SEO and growth", hint: "Audits, content, technical fixes", base: 15000 },
};

export const SCOPES = {
  small: { label: "Small", hint: "Up to about 5 pages or screens", mult: 1, weeks: 3 },
  medium: { label: "Medium", hint: "6 to 15 pages or screens", mult: 2, weeks: 6 },
  large: { label: "Large", hint: "15+ screens or custom modules", mult: 3.5, weeks: 12 },
};

export const TIMELINES = {
  flexible: { label: "Flexible", hint: "No hard deadline", mult: 1, wk: 1 },
  standard: { label: "Standard", hint: "Within 4 to 8 weeks", mult: 1.15, wk: 0.85 },
  rush: { label: "Rush", hint: "Under 4 weeks", mult: 1.4, wk: 0.6 },
};

export const FEATURES = {
  auth: { label: "User accounts and login", cost: 8000 },
  payments: { label: "Online payments", cost: 12000 },
  admin: { label: "Admin dashboard", cost: 15000 },
  integrations: { label: "Third-party integrations", cost: 10000 },
};

const round = (n) => Math.round(n / 5000) * 5000;

// Returns null until service, scope and timeline are chosen.
export function estimate({ service, scope, timeline, features = [] }) {
  const s = SERVICES[service], sc = SCOPES[scope], t = TIMELINES[timeline];
  if (!s || !sc || !t) return null;
  const extras = features.filter((f) => FEATURES[f]).reduce((a, f) => a + FEATURES[f].cost, 0);
  const mid = (s.base * sc.mult + extras) * t.mult;
  const weeks = Math.max(2, Math.round((sc.weeks + features.length) * t.wk));
  return { low: round(mid * 0.85), high: round(mid * 1.2), weeks };
}

export const inr = (n) => "₹" + n.toLocaleString("en-IN");
