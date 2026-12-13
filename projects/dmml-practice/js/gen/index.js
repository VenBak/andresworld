// Registry of all question generators. A generated question is identified by
// "gen:<generatorId>:<seed>" so it can be rebuilt exactly (for review / retry).
import { rng, statements, newSeed } from '../util.js';
import { CONCEPTS } from '../data/concepts.js';
import sim from './sim.js';
import data from './data.js';
import intro from './intro.js';
import explore from './explore.js';
import prep from './prep.js';
import pca from './pca.js';
import tree from './tree.js';
import evalGen from './eval.js';
import cv from './cv.js';
import prob from './prob.js';

const conceptGens = CONCEPTS.map((g, i) => ({
  id: `concept-${i}`, topic: g.topic, title: g.title, concept: true,
  make(r) {
    return statements(r, {
      topic: g.topic, title: g.title, lead: g.lead,
      trues: g.T.map(([s, why]) => ({ s, why })), falses: g.F.map(([s, why]) => ({ s, why })),
    });
  },
}));

export const GENERATORS = [...intro, ...data, ...prep, ...sim, ...explore, ...pca, ...tree, ...evalGen, ...cv, ...prob, ...conceptGens];
const byId = Object.fromEntries(GENERATORS.map((g) => [g.id, g]));

export function buildGenerated(genId, seed) {
  const g = byId[genId];
  if (!g) return null;
  // Deterministic retry: derive sub-seeds from the base seed until the generator succeeds.
  for (let k = 0; k < 60; k++) {
    let q = null;
    try { q = g.make(rng(`${seed}:${k}`)); } catch (e) { console.warn('generator failed', genId, e); q = null; }
    if (q) {
      q.id = `gen:${genId}:${seed}`;
      q.genId = genId; q.seed = seed; q.source = 'Generated';
      q.topic = q.topic || g.topic; q.title = q.title || g.title;
      return q;
    }
  }
  return null;
}

export function randomQuestion(topicIds, r = Math.random, opts = {}) {
  let pool = GENERATORS.filter((g) => !topicIds?.length || topicIds.includes(g.topic));
  if (opts.avoid?.size) { const fresh = pool.filter((g) => !opts.avoid.has(g.id)); if (fresh.length) pool = fresh; }
  if (!pool.length) return null;
  // Computational generators are weighted a bit higher than the concept banks.
  const w = pool.map((g) => (g.concept ? (opts.conceptWeight ?? 0.8) : 1));
  let x = r() * w.reduce((a, b) => a + b, 0), i = 0;
  while ((x -= w[i]) > 0) i++;
  const g = pool[Math.min(i, pool.length - 1)];
  opts.avoid?.add(g.id);
  return buildGenerated(g.id, newSeed());
}

export function generatorsFor(topic) { return GENERATORS.filter((g) => g.topic === topic); }
