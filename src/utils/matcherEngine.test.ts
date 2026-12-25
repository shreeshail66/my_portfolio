import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_RESUME_TEXT,
  SAMPLE_JD_TEXT,
  extractMatchedCanonicalSkills,
  computeTfidfCosineSimilarity,
  runResumeJdMatch,
} from './matcherEngine';
import { INITIAL_PROMPTMAP_ENTRIES, filterPromptEntries } from './promptMapEngine';

test('extractMatchedCanonicalSkills normalizes aliases accurately', () => {
  const skills = extractMatchedCanonicalSkills('Built pipelines in py using sklearn, tfidf, and manifest v3');
  assert.ok(skills.includes('Python'));
  assert.ok(skills.includes('Scikit-learn'));
  assert.ok(skills.includes('Chrome Extensions (MV3)'));
});

test('computeTfidfCosineSimilarity yields high score for identical docs and 0 for empty', () => {
  assert.equal(computeTfidfCosineSimilarity('', 'python nlp'), 0);
  const selfSim = computeTfidfCosineSimilarity('python scikit learn pdfplumber', 'python scikit learn pdfplumber');
  assert.ok(selfSim > 0.99);
  const lowSim = computeTfidfCosineSimilarity('python scikit learn nlp', 'bakery sourdough flour oven');
  assert.ok(lowSim < 0.05);
});

test('runResumeJdMatch applies 70/30 blend and runs 9 ATS checks', () => {
  const res = runResumeJdMatch(SAMPLE_RESUME_TEXT, SAMPLE_JD_TEXT);
  assert.equal(res.atsChecks.length, 9);
  const expected = Math.round(res.skillScore * 0.7 + res.tfidfScore * 0.3);
  assert.equal(res.overallScore, expected);
  assert.ok(res.matchedSkills.includes('Python'));
  assert.ok(res.missingSkills.includes('Docker'));
  assert.ok(res.overallScore > 55);
});

test('filterPromptEntries filters by platform and keyword query', () => {
  const claudeOnly = filterPromptEntries(INITIAL_PROMPTMAP_ENTRIES, '', 'Claude');
  assert.ok(claudeOnly.length >= 2);
  assert.ok(claudeOnly.every((e) => e.platform === 'Claude'));

  const searchPytest = filterPromptEntries(INITIAL_PROMPTMAP_ENTRIES, 'pytest', 'All');
  assert.equal(searchPytest.length, 1);
  assert.equal(searchPytest[0].id, 'p2');
});
