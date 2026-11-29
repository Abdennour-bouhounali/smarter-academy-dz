import { describe, it, expect } from 'vitest';
import { SCRIPT } from './script';
import { lesson } from '../world';
import { groupsOf, railOf } from '../../../../../../../features/classSession/lessonScripts';

describe('« أدمج تعلّماتي » unit 9 — the lesson on the board', () => {
  it("is made of the lesson's four missions, one station each, in the lesson's order", () => {
    expect(SCRIPT.title).toBe('أدمج تعلّماتي');
    expect(SCRIPT.steps.map((s) => s.kind)).toEqual(['mission', 'mission', 'mission', 'mission']);
    expect(SCRIPT.steps.map((s) => s.mission)).toEqual(lesson.missions.map((m) => m.id));
    expect(SCRIPT.steps.map((s) => s.id)).toEqual(lesson.missions.map((m) => m.id));
    SCRIPT.steps.forEach((s, i) => {
      const m = lesson.missions[i];
      expect(s.lesson).toBe('wadiya-idmajiya-talis');
      expect(s.world).toBe('mission-isle');
      expect(s.chapter).toBe('نحلّ');
      expect(s.title).toBe(`${m.title} — ${m.session}`);
      expect(s.title).toContain(`المهمّة ${i + 1}`);
    });
  });

  it("each station says what the class needs: a sheet, a pen and a calculator, the mission's own minutes", () => {
    SCRIPT.steps.forEach((s, i) => {
      expect(s.needs).toHaveLength(3);
      expect(s.needs[0]).toContain('ورقة');
      expect(s.needs[2]).toBe(`${lesson.missions[i].minutes} دقيقة`);
    });
    expect(lesson.missions.map((m) => m.minutes)).toEqual([20, 25, 25, 30]);
  });

  it('a cue is one short oral question: no Latin, no formula, 70 characters at most; no « DA », no « wrong »', () => {
    for (const s of SCRIPT.steps) {
      expect(s.cue.length, s.cue).toBeLessThanOrEqual(70);
      expect(s.cue).toMatch(/؟$/);
      expect(s.question).toMatch(/؟$/);
      for (const x of [s.cue, s.question, s.text]) {
        expect(x, x).not.toMatch(/[A-Za-z$\\=]/);
        expect(x, x).not.toMatch(/خطأ|خاطئ|الكتاب|نقطة التعلّم/);
      }
    }
  });

  it('names no tool in a cue before the class has read the situation: the first station asks for the reading', () => {
    expect(SCRIPT.steps[0].question).toContain('يقرأ الوضعية');
    // the converse is the class's choice in mission 4: no cue names it
    for (const s of SCRIPT.steps) expect(`${s.cue} ${s.question}`).not.toMatch(/العكسية|فيثاغورس|طالس/);
  });

  it("the board's rail and groups can be drawn from it", () => {
    expect(railOf(SCRIPT)).toHaveLength(4);
    expect(railOf(SCRIPT).filter((r) => r.first)).toHaveLength(1);
    expect(groupsOf(SCRIPT).flatMap((g) => g.steps)).toEqual([0, 1, 2, 3]);
  });
});
