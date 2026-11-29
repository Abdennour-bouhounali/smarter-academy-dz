import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KEYS, STAGES, journey } from './journey';
import { K1, K2 } from './math';
import { KNOWLEDGE } from './knowledge';
import { ladder } from './practice';
import { lesson } from './index';
import { STORY } from './story';

const here = dirname(fileURLToPath(import.meta.url));

describe('the road of « الخاصية العكسية لخاصية طالس »', () => {
  it('ONE list of keys, in the order of the stages: the journey’s; math.js holds the same ids', () => {
    expect(KEYS).toEqual(['al-aksiya', 'muqarana-madbuta']);
    expect([K1, K2]).toEqual(KEYS);
    expect(lesson.keys).toBe(KEYS);
  });

  it('the status script finds the keys single-quoted in journey.js; forges.js (wave 2) quotes each one', () => {
    const journeyText = readFileSync(join(here, 'journey.js'), 'utf8');
    const found = [...(/KEYS\s*=\s*\[([^\]]*)\]/.exec(journeyText)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(found).toEqual(KEYS);
    const forges = join(here, 'forges.js');
    if (existsSync(forges))
      for (const k of found) expect(readFileSync(forges, 'utf8').includes(`'${k}'`), k).toBe(true);
  });

  it('the lesson holds every part wave 1 writes; the forges come at wave 2', () => {
    for (const part of [
      'keys',
      'legs',
      'ladder',
      'practiceMap',
      'sittings',
      'trainer',
      'journey',
      'evidence',
      'cards',
      'knowledge',
      'text',
      'story',
      'rules',
    ])
      expect(lesson[part], part).toBeTruthy();
    expect(lesson.legs).toHaveLength(2);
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

  it('the road: one stage per dock of this story; the exam is open from the start', () => {
    expect(STAGES).toBe(STORY.stages.length);
    expect(journey.examOpen([], {})).toBe(true);
    const firstRuns = Object.fromEntries(ladder.nodes.map((n, i) => [ladder.levelId(i, 0), { stars: 1, best: 100 }]));
    expect(journey.nextStep({ finished: true, openKeys: KEYS, practice: {} }).do).toBe('game');
    expect(journey.nextStep({ finished: true, openKeys: KEYS, practice: firstRuns }).do).not.toBe('game');
    const p = journey.lessonProgress({ stage: 2, keys: [K1], know: { read: ['aksiya'] } });
    expect(p.road[0].label.replace(/\s/g, ' ')).toBe(`2 / ${STAGES}`);
  });
});
