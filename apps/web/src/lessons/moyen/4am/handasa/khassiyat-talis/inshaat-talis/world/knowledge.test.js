import { describe, it, expect } from 'vitest';
import {
  describeLimits,
  plain,
  said,
  stringsIn,
} from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { KNOWLEDGE } from './knowledge';
import { KEYS } from './journey';
import { lesson } from './index';
import { PRACTICE_MAP } from './practice';
import { equal, over, read, times, write } from './math';

// the map and the practice hub against the limits the walks proved (the shared map checks run in journey.test.js)
describeLimits({ forges: {}, keys: [], tablets: {}, knowledge: KNOWLEDGE, practiceMap: PRACTICE_MAP });

const card = (id) => KNOWLEDGE.graph.nodes.find((n) => n.id === id);
const valueOf = (s) => {
  const t = s
    .replace(/\$/g, '')
    .replace('{,}', ',')
    .replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, '$1/$2');
  try {
    return write(read(t));
  } catch {
    return null;
  }
};
const rightOf = (quiz, test) =>
  quiz.options
    .map((o, i) => [i, test(o)])
    .filter(([, t]) => t)
    .map(([i]) => i);
const CARDS = ['taqsim', 'tabrir', 'alamat', 'fatha', 'muwaziyan', 'jihatan', 'juz-kull', 'maqluba-nisba'];

describe('« خريطة المعارف » of « إنشاءات هندسية وتطبيقات خاصية طالس » — the lesson’s own', () => {
  it('thirteen cards (design §7.3), three memo sheets, one per key, each on its notebook card', () => {
    expect(KNOWLEDGE.graph.nodes.map((n) => n.id).sort()).toEqual(
      [...CARDS, 'rabi', 'maqluba', 'ghayr-natiq', 'fithaghuris', 'khulasa'].sort(),
    );
    expect(
      Object.values(KNOWLEDGE.modules)
        .flat()
        .map((x) => x.id),
    ).toEqual(KEYS);
    for (const key of KEYS) expect(card(lesson.cards.ofKey[key])).toMatchObject({ notebook: true, requires: key });
  });

  it('every quiz has ONE right option, computed here', () => {
    const [m1, m2, m3] = Object.values(KNOWLEDGE.modules)
      .flat()
      .map((x) => x.memo.quiz);
    expect(m1[0].options[m1[0].correct]).toBe(`$${5 - 1}$`);
    expect(rightOf(m1[1], (o) => valueOf(o) != null && equal(valueOf(o), '4/9'))).toEqual([m1[1].correct]);
    expect(rightOf(m2[0], (o) => valueOf(o) != null && equal(valueOf(o), over('7', '15')))).toEqual([m2[0].correct]);
    // NA / NB = 8/3 > 1: N nearer B, outside: after B
    expect(m2[1].options[m2[1].correct]).toBe('بعد $B$');
    expect(rightOf(m3[0], (o) => valueOf(o) != null && equal(valueOf(o), over(times('10', '6'), '4')))).toEqual([
      m3[0].correct,
    ]);
    expect(m3[1].options[m3[1].correct]).toBe(`$\\sqrt{${2 * 2 + 3 * 3}}$`);
  });

  it('the numbers the cards state are the story’s, computed: 47/7, 47/6, 230/9, 180/13, √41 and 6/7 √41', () => {
    expect(card('taqsim').subtitle).toBe('$47 \\div 7 = \\dfrac{47}{7}$');
    expect(card('alamat').context.parts[1].text).toContain('\\dfrac{47}{6}');
    expect(card('juz-kull').context.parts[2].text).toContain('\\dfrac{230}{9}');
    expect(card('maqluba').context.parts[1].text).toContain('= \\dfrac{180}{13}$');
    expect(card('ghayr-natiq').context.list[2]).toBe('$x = \\dfrac{6\\sqrt{41}}{7}$');
    expect(card('tabrir').context.text).toContain('AM_3 = \\dfrac{141}{7}');
    // no card gives the mission's answers away (765, 7/9, 7/3)
    expect(JSON.stringify(KNOWLEDGE)).not.toMatch(/765|\\\\dfrac\{7\}\{9\}|\\\\dfrac\{7\}\{3\}/);
  });

  it('a card title is plain text; the memo’s hook and exam are plain, summary and trap through MathText; no « wrong »', () => {
    for (const n of KNOWLEDGE.graph.nodes) plain(n.title);
    // the summary and the trap are written through MathText (UnitSummaryPage.jsx, KnowledgePage.jsx)
    for (const x of Object.values(KNOWLEDGE.modules).flat()) {
      said(x.summary);
      for (const f of ['hook', 'exam']) plain(x.memo[f]);
      said(x.memo.trap);
    }
    for (const s of stringsIn(KNOWLEDGE.graph.nodes.map((n) => ({ ...n, edges: null }))))
      expect(s).not.toMatch(/خاطئ|غلط/);
  });
});
