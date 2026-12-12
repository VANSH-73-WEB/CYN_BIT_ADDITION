import React, { useEffect, useMemo, useState } from "react";
import { API } from "../api.js";

const SKILLS = ['JavaScript','TypeScript','React','Node.js','Express','MongoDB','PostgreSQL','Python','AWS','Docker','Kubernetes','Figma','Manual Testing','Automation Testing','SEO','Content Writing','Social Media','Sales','Communication','Prompt Engineering','Machine Learning','HTML','CSS','Redis','Git'];
const INTERESTS = ['Engineering','AI & Machine Learning','Design','Quality Assurance','Marketing','Business'];

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState({ skills: ['JavaScript','React','Node.js'], experience: 'fresher', interests: ['Engineering'], workPreference: 'any' });
  const [results, setResults] = useState([]);
  const [hasMatched, setHasMatched] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    fetch(`${API}/jobs`).then(r => r.json()).then(d => setJobs(d.jobs || [])).catch(() => setError('Could not load opportunities. Check that the API is running.'));
  }, []);

  const categories = useMemo(() => ['All', ...new Set(jobs.map(j => j.category))], [jobs]);
  const visibleJobs = useMemo(() => {
    const source = hasMatched ? results : jobs;
    return source.filter(j => (category === 'All' || j.category === category) &&
      `${j.title} ${j.category} ${j.summary} ${j.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  }, [jobs, results, hasMatched, category, query]);

  function toggleSkill(skill) {
    setProfile(p => ({...p, skills: p.skills.includes(skill) ? p.skills.filter(s => s !== skill) : [...p.skills, skill]}));
  }
  function addCustomSkill() {
    const s = skillInput.trim();
    if (s && !profile.skills.some(x => x.toLowerCase() === s.toLowerCase())) setProfile(p => ({...p, skills:[...p.skills,s]}));
    setSkillInput('');
  }
  function toggleInterest(value) {
    setProfile(p => ({...p, interests:p.interests.includes(value) ? p.interests.filter(x => x !== value) : [...p.interests,value]}));
  }
  async function findMatches(e) {
    e?.preventDefault(); setLoading(true); setError('');
    try {
      const res = await fetch(`${API}/match`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(profile)});
      if (!res.ok) throw new Error('Matching request failed');
      const data = await res.json(); setResults(data.matches || []); setHasMatched(true); setCategory('All');
      document.getElementById('opportunities')?.scrollIntoView({behavior:'smooth'});
    } catch { setError('Unable to calculate matches. Please check the API and try again.'); }
    finally { setLoading(false); }
  }
  function showAll() { setHasMatched(false); setCategory('All'); setQuery(''); setResults([]); }

  return <div className="app-shell">
    
    <main>
      <section className="hero">
        <div className="hero-glow"></div>
        <div className="hero-content">
          <div className="eyebrow"><span></span> CAREERS · FIND YOUR FIT</div>
          <h1>Your next chapter<br/><em>starts here.</em></h1>
          <p>Tell us what you’re good at. We’ll help you discover opportunities where your skills can make an impact.</p>
          <div className="hero-meta"><span>✦ &nbsp;20 curated opportunities</span><span>↗ &nbsp;Remote / Jaipur</span><span>⌁ &nbsp;Personalized matches</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="orbit-core"><span>✳</span></div><div className="orbit-label label-one">SKILLS</div><div className="orbit-label label-two">POTENTIAL</div><div className="orbit-label label-three">GROWTH</div></div>
        <div className="hero-bottom"><span>BUILT FOR THE CURIOUS.</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="intro-row">
        <div><div className="eyebrow dark">A MORE INTENTIONAL SEARCH</div><h2>Find work that<br/><span>fits your ambition.</span></h2></div>
        <p>Skip the endless scrolling. Build a quick profile and get a shortlist ranked against the skills, interests, and experience you bring to the table.</p>
      </section>

      <section className="workspace">
        <form className="profile-panel" onSubmit={findMatches}>
          <div className="panel-heading"><div><div className="eyebrow dark">01 / YOUR PROFILE</div><h3>Let’s get to know you.</h3></div><span className="step-pill">2 MIN SETUP</span></div>
          <label className="field-label">Your skills <small>Select all that apply</small></label>
          <div className="skill-cloud">{SKILLS.map(s=><button type="button" key={s} onClick={()=>toggleSkill(s)} className={`skill-chip ${profile.skills.includes(s)?'chosen':''}`}>{profile.skills.includes(s)?'✓ ': '+'}{s}</button>)}</div>
          <div className="custom-skill"><input value={skillInput} onChange={e=>setSkillInput(e.target.value)} placeholder="Add another skill..." aria-label="Add another skill"/><button type="button" onClick={addCustomSkill}>Add</button></div>
          {profile.skills.filter(s=>!SKILLS.includes(s)).length>0 && <div className="custom-list">{profile.skills.filter(s=>!SKILLS.includes(s)).map(s=><button type="button" onClick={()=>toggleSkill(s)} key={s}>{s} ×</button>)}</div>}
          <div className="form-grid">
            <div><label className="field-label" htmlFor="experience">Experience level</label><select id="experience" value={profile.experience} onChange={e=>setProfile(p=>({...p,experience:e.target.value}))}><option value="fresher">Fresher / Student</option><option value="0-1">0–1 years</option><option value="1-3">1–3 years</option><option value="3+">3+ years</option></select></div>
            <div><label className="field-label" htmlFor="work">Work preference</label><select id="work" value={profile.workPreference} onChange={e=>setProfile(p=>({...p,workPreference:e.target.value}))}><option value="any">Remote or Jaipur</option><option value="remote">Remote only</option><option value="jaipur">Jaipur</option></select></div>
          </div>
          <label className="field-label interest-label">What are you interested in?</label>
          <div className="interest-grid">{INTERESTS.map(i=><button type="button" key={i} className={`interest-option ${profile.interests.includes(i)?'selected':''}`} onClick={()=>toggleInterest(i)}><span>{profile.interests.includes(i)?'✓':'+'}</span>{i}</button>)}</div>
          <button className="match-button" type="submit" disabled={loading}>{loading?'Finding your matches...':'Find my matches'} <span>↗</span></button>
          <p className="privacy-note">Your profile stays in this session. We don’t submit or store your personal information.</p>
        </form>

        <aside className="side-note">
          <div className="side-number">01—03</div><div className="eyebrow">HOW IT WORKS</div>
          <div className="how-item"><span>01</span><div><b>Tell us about you</b><p>Choose skills, experience and the kind of work you want to do.</p></div></div>
          <div className="how-item"><span>02</span><div><b>See your fit</b><p>Roles are ranked with a clear score and reasons behind each match.</p></div></div>
          <div className="how-item"><span>03</span><div><b>Take the next step</b><p>Explore the role and continue to Cynbit’s official application page.</p></div></div>
          <div className="note-card"><span>✳</span><p><b>Not a hiring decision.</b><br/>Match scores are guidance to help you explore. Every role is open for you to review.</p></div>
        </aside>
      </section>

      <section className="opportunities" id="opportunities">
        <div className="opportunity-heading"><div><div className="eyebrow dark">02 / OPEN OPPORTUNITIES</div><h2>{hasMatched?'Your recommended roles.':'Explore all roles.'}</h2><p>{hasMatched?`${results.length} roles ranked for your profile.`:'Discover where you could make your mark at Cynbit.'}</p></div><button className="text-button" onClick={showAll}> {hasMatched?'View all openings':'Reset filters'} ↗</button></div>
        <div className="filters"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search roles, skills, teams..."/></div><select aria-label="Filter by category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select><span className="result-count">{visibleJobs.length} RESULTS</span></div>
        {error && <div className="error-banner">{error}</div>}
        <div className="job-grid">{visibleJobs.map(job=><article className="job-card" key={job.slug}>
          <div className="job-card-top"><span className="job-category">{job.category}</span>{hasMatched&&<span className="match-score">{job.score}% MATCH</span>}</div>
          <h3>{job.title}</h3><p className="job-summary">{job.summary}</p>
          <div className="job-meta"><span>⌁ {job.workMode}</span><span>◷ {job.type}</span></div>
          {hasMatched&&<div className="match-explain"><b>{job.matchedSkills?.length?`Skills match: ${job.matchedSkills.slice(0,3).join(', ')}`:'Profile fit based on your preferences'}</b><span>{job.reasons?.[0]||'Explore the role to learn more.'}</span></div>}
          <div className="card-footer"><button onClick={()=>setSelected(job)}>View role details <span>↗</span></button><span className="arrow-circle">↗</span></div>
        </article>)}</div>
        {!visibleJobs.length&&<div className="empty-state"><span>⌕</span><h3>No roles found</h3><p>Try another search or clear your category filter.</p><button onClick={()=>{setQuery('');setCategory('All')}}>Clear filters</button></div>}
      </section>
      <section className="closing"><div className="eyebrow">DON’T SEE YOUR ROLE?</div><h2>Good people make<br/>great things happen.</h2><p>Tell Cynbit what you’d love to build. The team is open to hearing from people with a point of view.</p><a href="mailto:opportunities@cynbit.in?subject=Career%20opportunity%20at%20Cynbit">Reach out to the team ↗</a></section>
    </main>
    
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Close">×</button><div className="eyebrow dark">{selected.category}</div><h2 id="modal-title">{selected.title}</h2><p>{selected.summary}</p><div className="modal-meta"><span>{selected.workMode}</span><span>{selected.type}</span><span>{selected.experienceLabel}</span></div><h4>What you’ll work on</h4><ul>{selected.responsibilities.map(x=><li key={x}>{x}</li>)}</ul><h4>Skills to bring</h4><div className="skill-cloud modal-skills">{selected.skills.map(s=><span className="skill-chip" key={s}>{s}</span>)}</div><a className="match-button apply-link" href={selected.url} target="_blank" rel="noreferrer">Continue to Cynbit ↗</a><small className="modal-disclaimer">You’ll continue to Cynbit’s official website to view current details and apply.</small></div></div>}
  </div>;
}

