import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describeKnowledge } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { KEYS, STAGES, journey } from './journey';
import { K1, K2, K3 } from './math';
import { KNOWLEDGE } from './knowledge';
import { ladder } from './practice';
import { lesson } from './index';
import { STORY } from './story';

const here = dirname(fileURLToPath(import.meta.url));

describeKnowledge({ knowledge: KNOWLEDGE, keys: KEYS, cards: lesson.cards });

describe('the road of « إنشاءات هندسية وتطبيقات خاصية طالس »', () => {
  it('ONE list of keys, in the order of the docks: the journey’s; math.js holds the same ids', () => {
    expect(KEYS).toEqual(['taqsim-qita', 'nuqtat-nisba', 'insha-tul']);
    expect([K1, K2, K3]).toEqual(KEYS);
    expect(lesson.keys).toBe(KEYS);
  });

  it('the status script finds the keys single-quoted in journey.js; forges.js (when written) quotes each one', () => {
    const text = readFileSync(join(here, 'journey.js'), 'utf8');
    const found = [...(/KEYS\s*=\s*\[([^\]]*)\]/.exec(text)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(found).toEqual(KEYS);
    const forges = join(here, 'forges.js');
    if (existsSync(forges))
      for (const k of found) expect(readFileSync(forges, 'utf8').includes(`'${k}'`), k).toBe(true);
  });

  it('the lesson holds every part the written world gives (the forges come from their agent)', () => {
    const parts = ['keys', 'legs', 'ladder', 'practiceMap', 'sittings', 'trainer', 'journey', 'evidence', 'cards'];
    for (const part of [...parts, 'knowledge', 'text', 'story', 'rules']) expect(lesson[part], part).toBeTruthy();
    expect(typeof lesson.trainer.evidenceOf).toBe('function');
    expect(typeof lesson.trainer.makeSession).toBe('function');
  });

  it('the cards a sitting of the BANK leaves open: each key’s notebook card, then the root card', () => {
    const { ofKey, ofExercise, fallback } = lesson.cards;
    expect(ofExercise).toEqual({});
    expect(Object.keys(ofKey)).toEqual(KEYS);
    const node = (id) => KNOWLEDGE.graph.nodes.find((n) => n.id === id);
    for (const key of KEYS) expect(node(ofKey[key])).toMatchObject({ notebook: true, requires: key });
    expect(node(fallback)).toBeTruthy();
  });

  it('the road: one stage per dock the story plays; the exam is open from the start', () => {
    expect(STAGES).toBe(STORY.stages.length);
    expect(journey.examOpen([], {})).toBe(true);
    const firstRuns = Object.fromEntries(ladder.nodes.map((n, i) => [ladder.levelId(i, 0), { stars: 1, best: 100 }]));
    expect(journey.nextStep({ finished: true, openKeys: KEYS, practice: {} }).do).toBe('game');
    expect(journey.nextStep({ finished: true, openKeys: KEYS, practice: firstRuns }).do).not.toBe('game');
    const p = journey.lessonProgress({ stage: 2, keys: [K1], know: { read: ['taqsim'] } });
    expect(p.road[0].label.replace(/\s/g, ' ')).toBe(`2 / ${STAGES}`);
  });
});
