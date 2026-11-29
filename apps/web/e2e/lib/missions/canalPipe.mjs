// Mission 2 of « أدمج تعلّماتي » (unit 9) — « أنبوب فوق القناة » (`missions/canalPipe.js`). Every value typed is the
// lesson's own (`missions/numbers.js › M2`); which option is right and which mistake comes first is this walk's own
// (design §7). The figure panel lays the pipe he computed from E — short of the basin's mouth M, or past it.
export const CANAL_PIPE = {
  id: 'canal-pipe',
  n: 2,
  data: ({ M2 }) => [M2.SE, M2.EF, M2.MN, M2.SH, M2.into, M2.piece],
  answers: ({ M2 }) => [
    ['distribute', [M2.left, M2.right]],
    ['solve', [M2.x]],
    ['verify', [M2.SM, M2.right]],
    ['width', [M2.HK]],
    ['buy', [M2.pipe]],
  ],
  async play({ N, work, dataStep, goalStep, planStep, review, halfWay }) {
    const { M2, times, plus } = N;
    await dataStep();
    await goalStep();
    await halfWay('plan');
    // the equality taken before the parallel lines: what it needs
    await planStep('eq', ['par', 'eq', 'x']);
    await work('parallel', {}, { choice: 'aligned', wrong: true });
    await work('parallel', {}, { choice: 'banks' });
    // the piece taken for the side: the world lays that pipe, and it passes M
    await work('equation', {}, { choice: 'piece', wrong: true, builds: true, name: 'equation-piece-laid' });
    await work('equation', {}, { choice: 'right' });
    await work('distribute', { a: M2.wrong.undistributed, b: M2.right }, { wrong: true });
    await work('distribute', { a: M2.left, b: M2.right });
    await work('solve', { x: M2.wrong.xPiece }, { wrong: true, builds: true, name: 'pipe-passes-M' });
    await work('solve', { x: M2.x }, { builds: true, name: 'pipe-found' });
    await work('verify', { sm: M2.x, p: times(M2.EF, M2.x) }, { wrong: true });
    await work('verify', { sm: M2.SM, p: times(M2.EF, M2.SM) });
    // the classmate's copy: its last sentence holds, SK taken for the width is the fault
    await review('c4', 'c3', { builds: true });
    await work('width', { hk: M2.wrong.width }, { wrong: true, name: 'width-SK' });
    await work('width', { hk: M2.HK }, { builds: true, name: 'width-found' });
    const pipe = plus(M2.x, times(2, M2.into));
    await work('buy', { e: M2.x, p: pipe }, { choice: 'two', wrong: true, name: 'buy-two' });
    await work('buy', { e: M2.x, p: pipe }, { choice: 'all' });
    await work('answer', { em: M2.x, hk: M2.HK, n: M2.pieces }, { name: 'answer' });
  },
};
