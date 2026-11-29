import { describe, it, expect } from 'vitest';
import {
  describeKnowledge,
  describeLimits,
  plain,
  said,
  stringsIn,
} from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { KNOWLEDGE } from './knowledge';
import { KEYS } from './journey';
import { lesson } from './index';
import { PRACTICE_MAP } from './practice';
import { FIGURES, NUMBERS, converse, equal, meetDistance, over, rounded, times } from './math';

describeKnowledge({ knowledge: KNOWLEDGE, keys: KEYS, cards: lesson.cards });
// the map and the practice hub against the limits the walks proved (the tablets and the forges: wave 2)
describeLimits({ forges: {}, keys: [], tablets: {}, knowledge: KNOWLEDGE, practiceMap: PRACTICE_MAP });

const card = (id) => KNOWLEDGE.graph.nodes.find((n) => n.id === id);
const memo = (i) => Object.values(KNOWLEDGE.modules).flat()[i].memo;

describe('« خريطة المعارف » of « الخاصية العكسية لخاصية طالس » — the lesson’s own', () => {
  it('two memo sheets, one per key, each on its notebook card; the cards of design §6.2', () => {
    expect(
      Object.values(KNOWLEDGE.modules)
        .flat()
        .map((x) => x.id),
    ).toEqual(KEYS);
    for (const key of KEYS) expect(card(lesson.cards.ofKey[key])).toMatchObject({ notebook: true, requires: key });
    expect(KNOWLEDGE.graph.nodes.map((n) => n.id).sort()).toEqual(
      ['aksiya', 'tartib', 'min-ar-ras', 'thalitha', 'madbuta', 'taqrib', 'adam', 'mawdi', 'khulasa'].sort(),
    );
    expect(card('thalitha').kind).toBe('common_mistake');
    expect(card('taqrib').kind).toBe('common_mistake');
  });

  it('the figures of the map: parallel ones parallel, the order ones not (equal ratios), the apart ones round alike', () => {
    for (const f of [...FIGURES.parallel, ...FIGURES.plant])
      expect(converse({ a: f.a, b: f.b, x: f.c, y: f.d }).parallel, JSON.stringify(f)).toBe(true);
    for (const f of FIGURES.order) {
      const c = converse({ a: f.a, b: f.b, x: f.c, y: f.d });
      expect([c.ratiosEqual, c.sameOrder], JSON.stringify(f)).toEqual([true, false]);
    }
    for (const f of FIGURES.apart) {
      const [r1, r2] = [over(f.c.replace('-', ''), f.a), over(f.d.replace('-', ''), f.b)];
      expect(equal(r1, r2)).toBe(false);
      expect(equal(rounded(r1, 1), rounded(r2, 1)), JSON.stringify(f)).toBe(true);
    }
  });

  it('every quiz has ONE right option, computed here', () => {
    const [m1, m2] = [memo(0), memo(1)];
    expect(m1.quiz[0].options[m1.quiz[0].correct]).toBe('$\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$');
    const o1 = FIGURES.order[1];
    expect(converse({ a: o1.a, b: o1.b, x: o1.c, y: o1.d }).parallel).toBe(false);
    expect(m1.quiz[1].options[m1.quiz[1].correct]).toBe('غير متوازيين');
    const a1 = FIGURES.apart[1];
    expect(equal(times(a1.c, a1.b), times(a1.a, a1.d))).toBe(false);
    expect(m2.quiz[0].options[m2.quiz[0].correct]).toContain('\\neq');
    expect(equal(rounded(over(a1.c, a1.a), 2), rounded(over(a1.d, a1.b), 2))).toBe(true);
    expect(m2.quiz[1].correct).toBe(0);
  });

  it('the numbers the cards state are computed: the rope’s two landings (35,1), the meeting 314 m away, 308 ≠ 304', () => {
    expect(card('thalitha').context.parts[1].text).toContain('35{,}1');
    expect(meetDistance(NUMBERS.madbuta.X5)).toBe(314);
    expect(card('taqrib').context.parts[1].text).toContain('314 م');
    expect(card('adam').context.text).toContain('= 308$');
    expect(card('adam').context.text).toContain('= 304$');
    expect(card('mawdi').context.list[1]).toContain('= 21$');
  });

  it('a card title is plain text; the memo’s hook and exam are plain, its trap through MathText; no « wrong »', () => {
    for (const n of KNOWLEDGE.graph.nodes) plain(n.title);
    for (const x of Object.values(KNOWLEDGE.modules).flat()) {
      for (const f of ['hook', 'exam']) plain(x.memo[f]);
      said(x.memo.trap);
    }
    for (const s of stringsIn(KNOWLEDGE.graph.nodes.map((n) => ({ ...n, edges: null }))))
      expect(s).not.toMatch(/خاطئ|غلط/);
  });
});
