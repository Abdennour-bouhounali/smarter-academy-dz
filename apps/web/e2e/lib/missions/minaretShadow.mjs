// Mission 1 of « أدمج تعلّماتي » (unit 9) — « ظلّ المئذنة » (`missions/minaretShadow.js`). Every value typed is the
// lesson's own (`missions/numbers.js › M1`); which option is right and which mistake comes first is this walk's own
// (design §7). The figure panel must draw what he typed: the summit he computed, the triangle he chose.
export const MINARET_SHADOW = {
  id: 'minaret-shadow',
  n: 1,
  data: ({ M1 }) => [M1.stick, M1.ten, M1.five, M1.ground, M1.wall, M1.stairs, M1.riser],
  answers: ({ M1 }) => [
    ['rectangle', [M1.KL, M1.LE]],
    ['equality', [M1.LS]],
    ['height', [M1.KS]],
    ['fit', [M1.balcony]],
  ],
  async play({ N, work, dataStep, goalStep, review, halfWay }) {
    const { M1 } = N;
    await dataStep();
    await goalStep();
    await halfWay('hourPick');
    // the 17:00 stick: the world draws its ray, which misses E
    await work('hourPick', {}, { choice: 'five', wrong: true, builds: true, name: 'hour-17-ray' });
    await work('hourPick', {}, { choice: 'ten' });
    // the triangle ending at the wall's foot, tinted
    await work('triangle', {}, { choice: 'SKW', wrong: true, builds: true, name: 'triangle-SKW-tinted' });
    await work('triangle', {}, { choice: 'SLE', builds: true, name: 'triangle-SLE' });
    await work('rectangle', { kl: M1.KL, le: M1.LE });
    // the ratio upside down: the world builds the summit he would get
    await work(
      'equality',
      { le: M1.LE, a: M1.ten, b: M1.stick, ls: M1.wrong.LSflip },
      { wrong: true, builds: true, name: 'ratio-flipped-built' },
    );
    await work('equality', { le: M1.LE, a: M1.stick, b: M1.ten, ls: M1.LS }, { builds: true, name: 'ray-at-LS' });
    // the wall forgotten: the shadow would end at the wall's foot
    await work(
      'height',
      { p: M1.KL, q: M1.LS, ks: M1.wrong.KSnoWall },
      { wrong: true, builds: true, name: 'height-wall-forgotten' },
    );
    await work('height', { p: M1.KL, q: M1.LS, ks: M1.KS });
    await work('fit', { b: M1.balcony }, { choice: 'cant', wrong: true });
    await work('fit', { b: M1.balcony }, { choice: 'fit' });
    // the classmate's copy: its last line holds, its first is the fault (the 17:00 shadow)
    await review('c3', 'c1', { builds: true });
    await work('answer', { ks: M1.KS, b: M1.balcony }, { name: 'answer' });
  },
};
