import { describe, it, expect } from 'vitest';
import { plain } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { PRACTICE_NODES } from './practice';
import { TEXT, STORY_TEXT } from './text';

/** The words that NAME a rule of the lesson (a level's name says a place or a question, never one of them). */
const RULE_WORDS = /العكسية|الترتيب|متصالب|مضبوط|مدوّر|طالس|توازي/;

describe('the sentences of « الخاصية العكسية لخاصية طالس » the kit shows', () => {
  it('a name for every level of every node, plain, and none says a key’s name or its rule', () => {
    expect(Object.keys(TEXT.levels)).toEqual(PRACTICE_NODES.map((n) => n.id));
    for (const node of PRACTICE_NODES) expect(TEXT.levels[node.id]).toHaveLength(node.levels.length);
    for (const name of Object.values(TEXT.levels).flat()) {
      plain(name);
      expect(name.startsWith('رحلة: '), name).toBe(true);
      expect(name).not.toMatch(RULE_WORDS);
    }
    for (const s of Object.values(TEXT.summary)) plain(s);
    expect(JSON.stringify([TEXT, STORY_TEXT])).not.toMatch(/خطأ|خاطئ|غلط/);
  });

  it('the story’s words: the three facts of the carried rope in one vocabulary — under · on · over — for every judged step', () => {
    for (const k of ['under', 'on', 'over']) expect(STORY_TEXT.fact[k], k).toBeTruthy();
    for (const step of ['plantN', 'plantQ', 'measureOD', 'plantD2', 'mission'])
      expect(Object.keys(STORY_TEXT.fact[step]).sort(), step).toEqual(['on', 'over', 'under']);
    expect(STORY_TEXT.fact.short).toBeUndefined();
  });
});
