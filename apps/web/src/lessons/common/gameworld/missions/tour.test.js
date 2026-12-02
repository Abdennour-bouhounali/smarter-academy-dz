// The way into the yard, shown once (`tour.js`) and looking back at any moment (`review.js`) — pure rules of the runner.
import { describe, it, expect } from 'vitest';
import { TOUR_SAYS, tourKept, tourNext, tourStart } from './tour';
import { passedStages, passedSteps, pointsMet, stepLines, stepQuestion } from './review';
import { MINARET_SHADOW } from '../../../moyen/4am/handasa/khassiyat-talis/wadiya-idmajiya-talis/missions/minaretShadow';
import { CAKE_COVER } from '../../../moyen/4am/handasa/khassiyat-talis/wadiya-idmajiya-talis/missions/cakeCover';
import { BEM_2022 } from '../../../moyen/4am/ansab_al_aadad_wal_hisab/aadad-tabiiya-natiqa/wadiya-idmajiya-aadad/missions/bem2022';

describe('the way into the yard (tour.js)', () => {
  it('a mission with a world opens on « إلى الساحة »; one without, or a resume that saw it, never shows it', () => {
    expect(tourStart(MINARET_SHADOW)).toBe('scene');
    expect(tourStart(MINARET_SHADOW, { i: 3 })).toBe('scene');
    expect(tourStart(MINARET_SHADOW, { i: 3, tour: 'done' })).toBe('done');
    expect(tourStart(BEM_2022)).toBe('done');
  });
  it('the yard opened moves it to « إلى الورقة »; back on the paper it is over, for good', () => {
    let t = tourNext('scene', 'open');
    expect(t).toBe('paper');
    t = tourNext(t, 'close');
    expect(t).toBe('done');
    for (const ev of ['open', 'close', 'answer', 'typed', 'faded']) expect(tourNext('done', ev)).toBe('done');
  });
  it('never blocks: an answer or typing on the paper makes the ring fade, then end', () => {
    expect(tourNext('scene', 'answer')).toBe('fade');
    expect(tourNext('scene', 'typed')).toBe('fade');
    expect(tourNext('fade', 'faded')).toBe('done');
    expect(tourNext('fade', 'open')).toBe('fade'); // a fading ring is not taken up again
    expect(tourNext('scene', 'close')).toBe('scene'); // the paper at the start is not the way back
  });
  it('the half-way save keeps only that it is over', () => {
    expect(tourKept('scene')).toBe(null);
    expect(tourKept('paper')).toBe(null);
    expect(tourKept('fade')).toBe('done');
    expect(tourKept('done')).toBe('done');
  });
  it('the bubbles INVITE, never command a task (gate B of unit 9 lesson 4, note 3)', () => {
    const says = [...Object.values(TOUR_SAYS), MINARET_SHADOW.sandbox.tour, CAKE_COVER.sandbox.tour];
    for (const s of says) {
      expect(s).toMatch(/يمكنك/);
      expect(s.length).toBeLessThan(105);
      // none opens on an imperative (« ادخل », « حرّك », « جرّب », « عُد », « اطلب »)
      expect(s).not.toMatch(/^(ادخل|حرّك|جرّب|عُد|اطلب|قُصّ|دُر)/);
    }
  });
  it('the bubbles are short and give no number', () => {
    for (const s of Object.values(TOUR_SAYS)) {
      expect(s.length).toBeLessThan(95);
      expect(s).not.toMatch(/\d/);
    }
  });
});

describe('looking back (review.js)', () => {
  const steps = MINARET_SHADOW.steps;
  const at = (id) => steps.findIndex((s) => s.id === id);
  it('the chips are the stages of the passed steps (the current stage too, when part of it is passed)', () => {
    expect(passedStages(steps, 0, 'play')).toEqual([]);
    expect(passedStages(steps, at('kl'), 'play')).toEqual([1, 2, 3, 4]);
    expect(passedStages(steps, at('ratio'), 'play')).toEqual([1, 2, 3, 4, 5]);
    expect(passedSteps(steps, 0, 'model')).toHaveLength(steps.length);
    expect(passedSteps(steps, 3, 'card')).toEqual([]);
  });
  it('a step shows its own lines and its question as asked', () => {
    const lines = [
      { id: 'hourPick', text: 'العاشرة' },
      { id: 'kl-0', tex: 'a' },
      { id: 'kl-1', tex: 'b' },
      { id: 'kw', tex: 'c' },
      { id: 'ok-3-0', text: 'try' },
    ];
    expect(stepLines(steps[at('kl')], lines).map((l) => l.id)).toEqual(['kl-0', 'kl-1']);
    expect(stepLines({ id: 'tries', kind: 'tries' }, lines).map((l) => l.id)).toEqual(['ok-3-0']);
    expect(stepQuestion(steps[at('hourPick')], {})).toContain('أيّ ظلّ للعصا');
    expect(stepQuestion(steps[0], {})).toBe('ما المعطيات؟');
  });
  it('the points: the statement’s from the start, W and L from their steps; none for a mission without points', () => {
    const ids = (i) => pointsMet(MINARET_SHADOW, i, 'play').map((p) => p.id);
    expect(ids(0)).toEqual(['K', 'S', 'E']);
    expect(ids(at('kw'))).toEqual(['K', 'S', 'E', 'W']);
    expect(ids(at('kl'))).toEqual(['K', 'S', 'E', 'W', 'L']);
    expect(pointsMet(BEM_2022, 0, 'play')).toEqual([]);
    for (const p of MINARET_SHADOW.points) expect(p.text).not.toMatch(/\d/); // a point is explained, never computed
  });
});
