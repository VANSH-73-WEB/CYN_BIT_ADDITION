
const normalize = value => String(value || '').trim().toLowerCase();
const categoryForInterest = interest => ({
  'engineering':'tech',
  'ai & machine learning':'ai',
  'design':'design',
  'quality assurance':'qa',
  'marketing':'marketing',
  'business':'business'
}[normalize(interest)] || normalize(interest));

export function scoreRole(role, profile) {
  const original = new Map();
  for (const raw of profile.skills || []) { const k = normalize(raw); if (k && !original.has(k)) original.set(k, String(raw).trim()); }
  const candidateSkills = [...original.keys()];
  const roleSkills = role.skills.map(normalize);
  const matchedSkills = candidateSkills.filter(skill =>
    roleSkills.some(required => required === skill || required.includes(skill) || skill.includes(required))
  );
  const skillScore = candidateSkills.length ? matchedSkills.length / candidateSkills.length : 0;
  const matchedLabels = matchedSkills.map(k => original.get(k));
  const exp = normalize(profile.experience || 'fresher');
  let experienceScore = 0.55;
  if (role.experience === 'fresher') experienceScore = ['fresher','0-1'].includes(exp) ? 1 : 0.55;
  else experienceScore = exp === '3+' || exp === '1-3' ? 1 : exp === '0-1' ? 0.65 : 0.35;

  const interests = (profile.interests || []).map(categoryForInterest);
  const roleCategory = normalize(role.category);
  const interestFit = interests.length ? (interests.some(i => roleCategory.includes(i) || (i==='ai' && role.title.toLowerCase().includes('ai')) || (i==='tech' && roleCategory.includes('tech')) || (i==='business' && roleCategory.includes('business')) || (i==='marketing' && roleCategory.includes('marketing'))) ? 1 : 0.25) : 0.5;
  const pref = normalize(profile.workPreference || 'any');
  const workFit = pref === 'any' || (pref === 'remote' && role.workMode.toLowerCase().includes('remote')) || (pref === 'jaipur' && role.workMode.toLowerCase().includes('jaipur')) ? 1 : 0.2;

  const score = Math.round((skillScore * 60 + experienceScore * 25 + interestFit * 10 + workFit * 5));
  const reasons = [];
  if (matchedSkills.length) reasons.push(`${matchedSkills.length} of your selected skills overlap with this role.`);
  if (experienceScore >= 0.9) reasons.push('The listed experience level aligns with your selection.');
  if (interestFit >= 0.9) reasons.push('This role is in one of your areas of interest.');
  if (workFit >= 0.9) reasons.push('The work arrangement matches your preference.');
  if (!reasons.length) reasons.push('This role may still be worth exploring; review the requirements before applying.');
  return {...role, score, matchedSkills: matchedLabels, reasons};
}

export function matchRoles(roles, profile) {
  return roles.map(role => scoreRole(role, profile))
    .sort((a,b) => b.score-a.score || a.title.localeCompare(b.title));
}
