
import test from 'node:test';
import assert from 'node:assert/strict';
import roles from '../src/jobs.js';
import { matchRoles, scoreRole } from '../src/matcher.js';

test('matching ranks full stack internship highly for MERN profile', () => {
  const profile = {skills:['React','Node.js','MongoDB','JavaScript'],experience:'fresher',interests:['Engineering'],workPreference:'remote'};
  const matches = matchRoles(roles,profile);
  assert.equal(matches[0].slug,'full-stack-developer-intern');
  assert.ok(matches[0].score > 70);
  assert.ok(matches[0].matchedSkills.includes('React'));
});

test('score is bounded between zero and one hundred', () => {
  const result = scoreRole(roles[0],{skills:[],experience:'fresher',interests:[],workPreference:'any'});
  assert.ok(result.score >= 0 && result.score <= 100);
});

test('empty skill profile still returns every role with explanations', () => {
  const matches = matchRoles(roles,{skills:[],experience:'fresher',interests:[],workPreference:'any'});
  assert.equal(matches.length,20);
  assert.ok(matches.every(x=>Array.isArray(x.reasons) && x.reasons.length));
});
