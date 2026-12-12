import { useState, useMemo } from "react";
import { SERVICES, SCOPES, TIMELINES, FEATURES, estimate, inr } from "../lib/pricing.js";
import { API } from "../api.js";

const STEPS = ["Service", "Scope", "Details"];

function Choice({ selected, onClick, label, hint }) {
  return (
    <button type="button" className={"est-choice" + (selected ? " on" : "")} aria-pressed={selected} onClick={onClick}>
      <b>{label}</b>
      <span>{hint}</span>
    </button>
  );
}

function Wizard() {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState({ service: "", scope: "", timeline: "", features: [] });
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | done
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const est = useMemo(() => estimate(sel), [sel]);
  const set = (k, v) => setSel((s) => ({ ...s, [k]: v }));
  const toggleFeature = (f) =>
    setSel((s) => ({ ...s, features: s.features.includes(f) ? s.features.filter((x) => x !== f) : [...s.features, f] }));

  const canNext = step === 0 ? !!sel.service : step === 1 ? !!sel.scope && !!sel.timeline : true;

  async function submit(e) {
    e.preventDefault();
    setStatus("sending"); setError(""); setFieldErrors({});
    try {
      const res = await fetch(`${API}/estimate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...sel, ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong."); setFieldErrors(data.errors || {}); setStatus("idle");
        return;
      }
      setStatus("done");
    } catch {
      setError("Network error. Check your connection and try again."); setStatus("idle");
    }
  }

  if (status === "done")
    return (
      <section className="est-panel est-done" role="status">
        <h2>Request received</h2>
        <p>Your ballpark: <b>{inr(est.low)} to {inr(est.high)}</b>, about {est.weeks} weeks.</p>
<p>We have sent a confirmation to <b>{form.email}</b>. The team will follow up with next steps.</p>      </section>
    );

  return (
    <div className="est-layout">
      <section className="est-panel">
        <ol className="est-steps" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? "cur" : i < step ? "past" : ""} aria-current={i === step ? "step" : undefined}>{s}</li>
          ))}
        </ol>

        {step === 0 && (
          <div>
            <h2>What do you need built?</h2>
            <div className="est-grid">
              {Object.entries(SERVICES).map(([k, v]) => (
                <Choice key={k} selected={sel.service === k} onClick={() => set("service", k)} label={v.label} hint={v.hint} />
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2>How big is it?</h2>
            <div className="est-grid three">
              {Object.entries(SCOPES).map(([k, v]) => (
                <Choice key={k} selected={sel.scope === k} onClick={() => set("scope", k)} label={v.label} hint={v.hint} />
              ))}
            </div>
            <h2>When do you need it?</h2>
            <div className="est-grid three">
              {Object.entries(TIMELINES).map(([k, v]) => (
                <Choice key={k} selected={sel.timeline === k} onClick={() => set("timeline", k)} label={v.label} hint={v.hint} />
              ))}
            </div>
            <h2>Anything extra?</h2>
            <div className="est-checks">
              {Object.entries(FEATURES).map(([k, v]) => (
                <label key={k}>
                  <input type="checkbox" checked={sel.features.includes(k)} onChange={() => toggleFeature(k)} /> {v.label}
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={submit} noValidate>
            <h2>Where should we send the details?</h2>
            {[["name", "Your name", "text"], ["email", "Work email", "email"], ["phone", "Phone (optional)", "tel"]].map(([k, label, type]) => (
              <label className="est-field" key={k}>
                {label}
                <input type={type} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  aria-invalid={!!fieldErrors[k]} required={k !== "phone"} />
                {fieldErrors[k] && <em>{fieldErrors[k]}</em>}
              </label>
            ))}
            <label className="est-field">
              Tell us more (optional)
              <textarea rows={4} maxLength={1000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            {/* Honeypot: hidden from people, tempting to bots */}
            <input className="est-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })} />
            {error && <p className="est-error" role="alert">{error}</p>}
            <button className="est-btn" disabled={status === "sending"}>{status === "sending" ? "Sending..." : "Send my estimate"}</button>
          </form>
        )}

        <div className="est-nav">
          {step > 0 && <button type="button" className="est-btn ghost" onClick={() => setStep(step - 1)}>Back</button>}
          {step < 2 && <button type="button" className="est-btn" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</button>}
        </div>
      </section>

      <aside className="est-meter" aria-live="polite">
        <h3>Your estimate</h3>
        {est ? (
          <>
            <p className="est-range">{inr(est.low)}<small> to </small>{inr(est.high)}</p>
            <p className="est-weeks">About {est.weeks} weeks</p>
            <div className="est-bar"><i style={{ width: Math.min(100, (est.high / 400000) * 100) + "%" }} /></div>
            <p className="est-note">Ballpark only. Final pricing depends on requirements.</p>
          </>
        ) : (
          <p className="est-note">Choose a service, size and timeline and your range appears here.</p>
        )}
      </aside>
    </div>
  );
}

export default function Estimate() {
  return (
    <main>
      <section className="est-hero">
        <div className="eyebrow"><span></span> PROJECT ESTIMATOR · 1 MINUTE</div>
        <h1>What will your project<br /><em>cost?</em></h1>
        <p>Answer three quick questions for a ballpark range. A Cynbit engineer follows up with a firm quote.</p>
      </section>
      <div className="est-main"><Wizard /></div>
    </main>
  );
}
