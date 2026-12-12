import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main>
      <section className="est-hero">
        <div className="eyebrow"><span></span> TWO IMPROVEMENTS FOR CYNBIT.IN</div>
        <h1>Help the right people<br /><em>find the right fit.</em></h1>
        <p>One tool helps candidates discover the roles that suit them. The other helps clients understand what a project costs before they reach out.</p>
      </section>
      <div className="est-main">
        <div className="est-home">
          <Link className="est-card" to="/careers"><div className="eyebrow dark">FOR CANDIDATES</div><h3>Career Assistant</h3><p>Build a quick skills profile and get Cynbit roles ranked with a clear score and the reasons behind it.</p><b>Find my matches ↗</b></Link>
          <Link className="est-card" to="/estimate"><div className="eyebrow dark">FOR CLIENTS</div><h3>Project Estimator</h3><p>Pick a service, size and timeline to see a live cost range, then send your details to the team.</p><b>Estimate my project ↗</b></Link>
        </div>
      </div>
    </main>
  );
}
