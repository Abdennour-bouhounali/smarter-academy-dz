// Mission 3 of « أدمج تعلّماتي » (unit 9) — « الكعكة تحت الغطاء » (`missions/cakeCover.js`). Every value typed is the
// lesson's own (`missions/numbers.js › M3`); which option is right and which mistake comes first is this walk's own
// (design §7). The free tries put cakes under the cover: what the world says of each is computed HERE (the cover's
// radius at the cake's top against the cake's radius), never read from the lesson.
export const CAKE_COVER = {
  id: 'cake-cover',
  n: 3,
  data: ({ M3 }) => [M3.H, M3.R, M3.D],
  answers: ({ M3 }) => [
    ['radius', [M3.r]],
    ['solve', [M3.h]],
    ['volume', [M3.V]],
    ['round', [M3.Vround]],
    ['cover', [M3.cover.n, M3.cover.d].map(String)],
  ],
  async play({ N, work, dataStep, goalStep, review, tries, halfWay }) {
    const { M3, approx } = N;
    const [H, R, r] = [approx(M3.H), approx(M3.R), approx(M3.D) / 2];
    // the walk's own geometry: a cake of height t fits when the cover is still wider than it at its top
    const fit = (t) => {
      const at = (R * (H - t)) / H;
      return Math.abs(at - r) < 1e-9 ? 'تلمس' : at > r ? 'فراغ' : 'تخترق';
    };
    const top = (H * (R - r)) / R; // the touching height, for choosing the tries only
    const gapLow = Math.max(1, Math.floor(top) - 4);
    const gapHigh = Math.floor(top);
    const pierce = Math.ceil(top) + 2;
    await dataStep();
    await goalStep();
    await halfWay('radius');
    await work('radius', { r: M3.D }, { wrong: true });
    await work('radius', { r: M3.r });
    await work('cut', {}, { choice: 'circles', wrong: true, name: 'cut-circles' });
    await work('cut', {}, { choice: 'section', builds: true, name: 'cut-section' });
    // two gaps, then a cake that pierces: « the tallest cake touches » joins his data
    await tries([gapLow, gapHigh, pierce], fit);
    await work('equality', {}, { choice: 'h', wrong: true, builds: true, name: 'equality-h-pierces' });
    await work('equality', {}, { choice: 'SIM', builds: true, name: 'equality-SIM' });
    await work('solve', { h: M3.SI }, { wrong: true, builds: true, name: 'solve-SI' });
    await work('solve', { h: M3.h }, { builds: true, name: 'solve-touch' });
    await work('volume', { r: M3.r, h: M3.h, v: M3.wrong.VD }, { wrong: true });
    await work('volume', { r: M3.r, h: M3.h, v: M3.V });
    await work('round', { v: M3.wrong.V314round }, { wrong: true });
    await work('round', { v: M3.Vround });
    await work('cover', { n: String(M3.wrong.coverCyl.n), d: String(M3.wrong.coverCyl.d) }, { wrong: true });
    await work('cover', { n: String(M3.cover.n), d: String(M3.cover.d) });
    // the classmate's copy: its last line holds, the diameter for the radius is the fault
    await review('c4', 'c3', { builds: true });
    await work('answer', { h: M3.h, v: M3.V, a: M3.Vround }, { name: 'answer' });
  },
};
