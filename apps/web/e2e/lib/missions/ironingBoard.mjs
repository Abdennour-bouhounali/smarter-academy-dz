// Mission 4 of « أدمج تعلّماتي » (unit 9) — « طاولة الكيّ » (`missions/ironingBoard.js`). Every value typed is the
// lesson's own (`missions/numbers.js › M4`); which tool and which option are right, and which mistake comes first, is
// this walk's own (design §7). The figure panel draws the board he computed, and tilts it once the hole is moved.
export const IRONING_BOARD = {
  id: 'ironing-board',
  n: 4,
  data: ({ M4 }) => [M4.OA, M4.OD, M4.ID, M4.low, M4.high, M4.OB2, M4.OC2],
  answers: ({ M4 }) => [
    ['lengths', [M4.CD, M4.AB]],
    ['OIstep', [M4.OI]],
    ['OJstep', [M4.OJ, M4.IJ]],
    ['products', [M4.p1, M4.p2]],
  ],
  async play({ N, work, dataStep, goalStep, review, halfWay }) {
    const { M4, plus } = N;
    const ratios = { a: M4.OA, b: M4.OD, c: M4.OB, d: M4.OC };
    await dataStep();
    await goalStep();
    await halfWay('toolA');
    // (ا): Pythagoras gives a length, not a parallel
    await work('toolA', {}, { choice: 'pyth', wrong: true, name: 'toolA-pyth' });
    await work('toolA', {}, { choice: 'converse' });
    await work('ratios', ratios, { choice: 'cant', wrong: true });
    await work('ratios', ratios, { choice: 'par' });
    // (ب): the converse again, when the parallel is already proved
    await work('toolB', {}, { choice: 'converse', wrong: true, name: 'toolB-converse' });
    await work('toolB', {}, { choice: 'k' });
    // CD taken as ID: the world draws the board he typed
    await work('lengths', { cd: M4.wrong.half, ab: M4.AB }, { wrong: true, builds: true, name: 'lengths-half' });
    await work('lengths', { cd: M4.CD, ab: M4.AB }, { builds: true, name: 'lengths-found' });
    await work('first', {}, { choice: 'OJ', wrong: true });
    await work('first', {}, { choice: 'OI' });
    // the squares added (the classmate's ≈ value): longer than the hypotenuse
    await work('OIstep', { oi: M4.copy.OI }, { wrong: true });
    await work('OIstep', { oi: M4.OI }, { builds: true });
    await work(
      'OJstep',
      { oj: M4.wrong.OJsame, ij: plus(M4.OI, M4.wrong.OJsame) },
      { wrong: true, builds: true, name: 'board-drawn-OJ-same' },
    );
    await work('OJstep', { oj: M4.OJ, ij: M4.IJ }, { builds: true, name: 'board-height' });
    // the classmate's copy: its last line holds (and is impossible), the squares added are the fault
    await review('c4', 'c1', { builds: true });
    await work('toolD', {}, { choice: 'thales', wrong: true });
    await work('toolD', {}, { choice: 'converse' });
    // « it stays level »: after his choice the world tilts the board
    await work('products', { p: M4.p1, q: M4.p2 }, { choice: 'stays', wrong: true, builds: true, name: 'board-tilts' });
    await work('products', { p: M4.p1, q: M4.p2 }, { choice: 'tilts', builds: true });
    const answer = { ab: M4.AB, ij: M4.IJ, lo: M4.low, hi: M4.high };
    await work('answer', answer, { choice: 'both', wrong: true });
    await work('answer', answer, { choice: 'right', name: 'answer' });
  },
};
