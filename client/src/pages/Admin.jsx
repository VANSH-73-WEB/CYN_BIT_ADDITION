import { useState } from "react";
import { API } from "../api.js";
import { SERVICES, SCOPES, TIMELINES, inr } from "../lib/pricing.js";

export default function Admin() {
  const [key, setKey] = useState("");
  const [leads, setLeads] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const res = await fetch(`${API}/admin/leads`, { headers: { "x-admin-key": key } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setLeads(data.leads);
    } catch (err) { setError(err.message); setLeads(null); }
    finally { setBusy(false); }
  }

  return (
    <main className="est-main">
      <h1 style={{ font: "800 32px Manrope", letterSpacing: "-1px" }}>Estimator leads</h1>
      <form onSubmit={load} className="est-field" style={{ maxWidth: 420, margin: "18px 0 24px" }}>
        Admin key
        <input type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" required />
        {error && <em>{error}</em>}
        <button className="est-btn" disabled={busy}>{busy ? "Loading..." : "View leads"}</button>
      </form>
      {leads && (leads.length === 0 ? <p>No leads yet.</p> : (
        <div className="est-tablewrap">
          <table className="est-table">
            <thead><tr><th>When</th><th>Name</th><th>Contact</th><th>Project</th><th>Estimate</th><th>Message</th></tr></thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l._id}>
                  <td>{new Date(l.createdAt).toLocaleString("en-IN")}</td>
                  <td>{l.name}</td>
                  <td>{l.email}<br />{l.phone}</td>
                  <td>{SERVICES[l.service]?.label}, {SCOPES[l.scope]?.label}, {TIMELINES[l.timeline]?.label}<br />{l.features.join(", ")}</td>
                  <td>{l.estimate ? `${inr(l.estimate.low)} to ${inr(l.estimate.high)} (${l.estimate.weeks} wk)` : "-"}</td>
                  <td>{l.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </main>
  );
}
