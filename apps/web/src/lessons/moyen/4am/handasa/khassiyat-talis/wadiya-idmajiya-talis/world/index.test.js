import { describe, it, expect } from 'vitest';
import { lesson } from './index';
import { examLevelOpen, emptyExam } from '../../../../../../common/gameworld/kit/journey';

describe('« أدمج تعلّماتي » unit 9 — the content of its island', () => {
  it('has no key to forge, four missions in order and a bank mission', () => {
    expect(lesson.keys).toEqual([]);
    expect(lesson.missions.map((m) => m.id)).toEqual(['minaret-shadow', 'canal-pipe', 'cake-cover', 'ironing-board']);
    expect(lesson.missions.map((m) => m.title)).toEqual(['المهمّة 1', 'المهمّة 2', 'المهمّة 3', 'المهمّة 4']);
    expect(lesson.missions.map((m) => m.minutes)).toEqual([30, 25, 25, 30]);
    // none is a BEM session: the finale says « حللتَ وضعية إدماجية: … » (delta B7); mission 1 is BUILT on the isle's set
    // « minaret » (design v5.1/v6, the prototype), missions 2–4 are still played on the figure panel until the owner's word
    expect(lesson.missions.every((m) => m.bem === false)).toBe(true);
    expect(lesson.missions[0].set.id).toBe('minaret');
    expect(lesson.missions.slice(1).every((m) => m.scene.kind === 'figure')).toBe(true);
    expect(lesson.bank).toMatchObject({ id: 'bank-sheet', level: 5, title: 'المهمّة 5' });
    expect(new Set([...lesson.missions.map((m) => m.id), lesson.bank.id]).size).toBe(5);
    expect(lesson.backdrop).toBe('nile');
  });
  it('every mission is whole: a figure, its steps staged in order, its model and its marker', () => {
    for (const m of lesson.missions) {
      expect(m.figure || m.set, m.id).toBeTruthy();
      const stages = m.steps.map((s) => s.stage);
      expect(stages, m.id).toEqual([...stages].sort((a, b) => a - b));
      expect(new Set(m.steps.map((s) => s.id)).size, m.id).toBe(m.steps.length);
      expect(m.model.length, m.id).toBeGreaterThan(3);
      expect(m.marker.length, m.id).toBeGreaterThanOrEqual(5);
      // a step id is never the id of a datum (defects.md D51)
      expect(
        m.steps.filter((s) => !['data', 'goal'].includes(s.id)).some((s) => m.data.some((d) => d.id === s.id)),
      ).toBe(false);
    }
  });
  it('the exam space is open from the first minute, level by level', () => {
    expect(lesson.journey.examOpen([], {})).toBe(true);
    expect(examLevelOpen(emptyExam(), 1)).toBe(true);
    expect(examLevelOpen(emptyExam(), 2)).toBe(false);
    const { exam, result } = lesson.journey.applySitting(emptyExam(), 1, 8, 8, []);
    expect(result.passed).toBe(true);
    expect(examLevelOpen(exam, 2)).toBe(true);
  });
  it("the sitting is the lesson's own bank, five levels", () => {
    expect(lesson.sittings.lesson).toBe('wadiya-idmajiya-talis');
    expect(lesson.sittings.levels.map((l) => l.n)).toEqual([1, 2, 3, 4, 5]);
  });
  it("carries the unit's endless game: a title, its levels and a round maker", () => {
    expect(lesson.endless.title).toBe('سباق الأطوال');
    expect(lesson.endless.levels.length).toBeGreaterThanOrEqual(6);
    expect(lesson.endless.round(1).options).toHaveLength(3);
  });
  it('the recap names the three other lessons of the unit, once each; never evidence from a mission', () => {
    expect(lesson.recap.map((r) => r.id)).toEqual(['talis-hisab-atwal', 'aksiya-talis', 'inshaat-talis']);
    expect(lesson.evidence.payloadOf()).toBeNull();
    expect(lesson.evidence.verify()).toBe(false);
    expect(lesson.text.subtitle).toMatch(/أربع وضعيات/);
  });
});
