// Mission 2 of « أدمج تعلّماتي » (unit 9) — « الكعكة تحت الغطاء », BUILT — the WHOLE statement on paper and the SAME
// numbers in the bakery stall (`missions/cakeCover.js`, the set `missionIsle/sets/cake.js`, design v9.1, W2). Zero is
// PLACED at a lit point by the dev handle (`window.__set.place` — the walk's legs, never an answer); everything else is
// pressed as a student: E asks Sara for layers and ← → spread or lift them, E puts the glass through the axis then flat
// (← → move it), E has the cover lifted, E takes the tape and ← → slide it centimetre by centimetre, E ties it. Every
// value typed is the lesson's own (`numbers.js › M2S`); which mistake comes first is this walk's.
//   WORLD=0   the paper alone: the world is never touched (the owner: « he could absolutely not use the world »)
//   VIA_HOME=1  also left half-way and taken back from its card
import { typed } from './play.mjs';
import { noClash, orbitRound } from './clash.mjs';

const state = (p) => p.evaluate(() => window.__set.state());
async function place(p, id) {
  const ok = await p.evaluate((i) => window.__set.place(i, { x: 0, z: -1 }), id);
  await p.waitForTimeout(450);
  return ok;
}
async function press(p, key = 'KeyE', wait = 450) {
  await p.keyboard.press(key);
  await p.waitForTimeout(wait);
}
/** ← → until `read()` gives `target` (held while far, a tap at a time near it). */
async function slideUntil(p, read, target, limit = 200) {
  for (let k = 0; k < limit; k += 1) {
    const now = await read();
    if (now === target) return true;
    if (now == null) return false;
    const key = now < target ? 'ArrowRight' : 'ArrowLeft';
    const gap = Math.abs(target - now);
    if (gap > 8) {
      await p.keyboard.down(key);
      await p.waitForTimeout(Math.min(700, gap * 25));
      await p.keyboard.up(key);
      await p.waitForTimeout(250);
    } else await press(p, key, 90);
  }
  return false;
}
const tapeAt = async (p) => {
  const s = await state(p);
  return s.tape ? Number(s.tape.read) : null;
};

export const CAKE_COVER = {
  id: 'cake-cover',
  n: 2,
  data: ({ M2S }) => [M2S.H, M2S.R, M2S.D],
  answers: ({ M2S }) => [
    ['radius', [M2S.r]],
    ['solve', [M2S.h]],
    ['volume', [M2S.V]],
    ['round', [M2S.Vround]],
    ['cover', ['15200']],
  ],
  async play({ p, N, shot, work, dataStep, goalStep, review, halfWay, check }) {
    const { M2S, write: w } = N;
    const world = process.env.WORLD !== '0';
    let s = null;
    const at = () => p.getAttribute('.ms-root', 'data-ms-at').catch(() => null);
    const fact = async () => (await state(p)).fact?.text ?? '';
    const sceneOn = async () => (await p.locator('[data-ms-scene="on"]').count()) > 0;
    const labels = () => p.evaluate(() => window.__set.labels());
    const cm = (x) => `${w(x)} cm`;
    const shows = async (want, when) => {
      const got = await labels();
      const miss = want.filter((t) => !got.includes(t));
      check(!miss.length, `${when}: ${miss.join(' · ')} not in the scene (${got.join(' · ')})`);
    };
    const orbit = async (x, y) => {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + 1, y);
      await p.waitForTimeout(150);
      // the yaw once the drag has started (the orbit starts where the camera stands: an older orbit's yaw means nothing)
      const yaw0 = (await state(p)).orbit?.yaw ?? 0;
      for (let k = 1; k <= 10; k += 1) await p.mouse.move(x + k * 22, y - k * 3);
      await p.mouse.up();
      await p.waitForTimeout(900);
      const o = (await state(p)).orbit;
      check(o?.on && Math.abs(o.yaw - yaw0) > 0.3, `the view did not turn with the mouse (${JSON.stringify(o)})`);
    };
    const tape = async (point, target, { name, loose = null } = {}) => {
      check(await place(p, point), `${point}: no such lit point`);
      if (loose != null) {
        await press(p);
        await slideUntil(p, () => tapeAt(p), loose);
        await press(p);
        check(!/كما في نصّ التمرين/.test(await fact()), `${point}: a tape let go at ${loose} said it agrees`);
        console.log(`   ${point} let go at ${loose}: « ${await fact()} »`);
        await place(p, point);
      }
      await press(p);
      check((await state(p)).hold === 'tape', `${point}: E did not take the tape`);
      check(await slideUntil(p, () => tapeAt(p), target), `${point}: the tape never read ${target}`);
      if (name) await shot(name);
      await press(p);
      check(/كما في نصّ التمرين/.test(await fact()), `${point}: the tape tied on ${target} says « ${await fact()} »`);
    };

    // ── THE WAY INTO THE STALL, once (tour.js): the ring on « إلى الساحة », then on « إلى الورقة » ──
    const tour = () => p.getAttribute('.ms-root', 'data-ms-tour').catch(() => null);
    const rings = () => p.locator('[data-ms-beacon="on"], [data-ms-tour-bubble]').count();
    check(
      await p
        .waitForSelector('[data-ms-to-scene][data-ms-beacon="on"]', { timeout: 15000 })
        .then(() => true)
        .catch(() => false),
      'no ring on « إلى الساحة » at the mission’s start',
    );
    const bubble = await p
      .locator('[data-ms-tour-bubble="scene"]')
      .innerText()
      .catch(() => '');
    check(/سارة/.test(bubble), `the bubble beside « إلى الساحة » is not the stall's (« ${bubble} »)`);
    await p.waitForTimeout(700);
    await shot('tour-to-stall');
    if (world) {
      await p.click('[data-ms-to-scene]');
      await p.waitForSelector('[data-ms-scene="on"]', { timeout: 15000 });
      check(
        (await p.locator('[data-ms-to-paper][data-ms-beacon="on"]').count()) === 1,
        'the ring did not move to « إلى الورقة » once the stall was open',
      );
      await p.waitForTimeout(1400);
      await shot('tour-to-paper');
      await p.click('[data-ms-to-paper]');
      await p.waitForSelector('[data-ms-paper]', { timeout: 15000 });
    }
    await dataStep();
    await p.waitForTimeout(800);
    check(
      (await tour()) === 'done' && !(await rings()),
      `the ring is still there after his answers (« ${await tour()} »)`,
    );
    await goalStep();
    await p.waitForSelector('[data-ms-at="radius"]', { timeout: 20000 });
    // the legend « النقاط »: the statement's six points
    await p.click('[data-ms-legend-open]');
    const legend = (await p.getAttribute('[data-ms-legend]', 'data-ms-legend').catch(() => '')) ?? '';
    check(legend === 'S,O,A,I,M,N', `the legend lists « ${legend} », not S,O,A,I,M,N`);
    await shot('legend');
    await p.click('[data-ms-legend-open]');
    check(!(await sceneOn()), 'the scene opened by itself: the paper must never wait for the world');
    // EVERY number of the statement is a label of the scene, every letter too, « ؟ » on [IO]
    await shows([cm(M2S.H), cm(M2S.R), cm(M2S.D), '؟'], 'the statement’s numbers beside the paper');
    await shows(['S', 'O', 'A', 'I', 'M', 'N', 'سارة', 'لا طبقة'], 'the letters, Sara and her board');
    const st0 = await state(p);
    check(
      st0.layers === 0 && !st0.baked && st0.cover === 'on',
      `the cake is baked or begun before he acts (${JSON.stringify(st0)})`,
    );
    check((await p.locator('[data-ms-orbit-hint]').count()) > 0, 'no hint « اسحب بالفأرة »');
    await shot('paper-and-stall');

    if (world) {
      // ── THE SANDBOX, freely (nothing asks for any of it) ──
      await p.waitForTimeout(900);
      await orbit(560, 360);
      await shot('orbit-beside-paper');
      await orbitRound(p, check, shot, 'labels-beside-paper', [560, 360]);
      await p.click('[data-ms-orbit-reset]');
      await p.click('[data-ms-to-scene]');
      await p.waitForSelector('[data-ms-scene="on"]', { timeout: 15000 });
      await p.waitForTimeout(1900);
      await shot('stall-open');
      await noClash(p, check, 'the stall opened');
      // Sara's layers from the empty tray: 9 leave a gap, 10 pierce — never exactly touching
      check(await place(p, 'sara'), 'no lit point at Sara');
      await press(p);
      check((await state(p)).hold === 'layers', 'E at Sara did not ask for layers');
      for (let k = 0; k < 9; k += 1) await press(p, 'ArrowRight', 160);
      s = await state(p);
      check(s.layers === 9 && s.layersFit === 'gap', `9 layers: ${s.layers}, ${s.layersFit}`);
      check(/فراغ/.test(await fact()), `9 layers: « ${await fact()} »`);
      await shows(['9 طبقات'], 'Sara’s board');
      await p.waitForTimeout(500);
      // the magnifier at M: the true room between the top edge and the cover, written
      const lens = await p.evaluate(() => window.__set.inset());
      check(
        lens?.value === '≈ 0,26 cm' && /فراغ/.test(lens.word),
        `9 layers: the close-up says ${JSON.stringify(lens)}`,
      );
      await noClash(p, check, '9 layers');
      await shot('layers-9-gap');
      await press(p, 'ArrowRight', 500);
      s = await state(p);
      check(s.layers === 10 && s.layersFit === 'pierce', `10 layers: ${s.layers}, ${s.layersFit}`);
      check(/تخترق/.test(await fact()), `10 layers: « ${await fact()} »`);
      const lens10 = await p.evaluate(() => window.__set.inset());
      // the pierce SHOWN, with no number: « بعمق 0,5 cm » gave h = 10 − 0,5 (gate B, second reading, N2)
      check(
        /تخترق/.test(lens10?.word ?? '') && !/[0-9]/.test(`${lens10?.word}${lens10?.value}`),
        `10 layers: the close-up writes a number ${JSON.stringify(lens10)}`,
      );
      await shot('layers-10-pierce');
      await press(p);
      check(!(await state(p)).hold, 'E did not let Sara go');
      // the glass: through the axis (the axial section), then flat (two circles), then back on its stand
      check(await place(p, 'glass'), 'no lit point at the glass');
      await press(p, 'KeyE', 900);
      check((await state(p)).glass === 'axis', `the glass is « ${(await state(p)).glass} », not through the axis`);
      await shot('cut-axis');
      await orbit(600, 380);
      await shot('cut-axis-turned');
      await orbitRound(p, check, shot, 'labels-stall', [600, 380]);
      await p.click('[data-ms-orbit-reset]').catch(() => {});
      await place(p, 'glass');
      await press(p);
      s = await state(p);
      check(s.glass === 'flat' && s.hold === 'glass', `the glass did not go flat in his hand (${s.glass}, ${s.hold})`);
      for (let k = 0; k < 6; k += 1) await press(p, 'ArrowRight', 140);
      await p.waitForTimeout(400);
      check((await state(p)).glassY === 12, `the flat glass at ${(await state(p)).glassY} cm, 12 expected`);
      await shot('cut-flat');
      await press(p);
      await place(p, 'glass');
      await press(p);
      check((await state(p)).glass === 'off', 'the glass did not go back to its stand');
      // the cover lifted, then put back
      check(await place(p, 'cover'), 'no lit point at the cover');
      await press(p, 'KeyE', 1700);
      check((await state(p)).cover === 'up', 'Sara did not lift the cover');
      await shot('cover-up');
      await place(p, 'cover');
      await press(p, 'KeyE', 1700);
      check((await state(p)).cover === 'on', 'Sara did not put the cover back');
      // the tape on the statement's lengths only: it checks them, it reads anything else
      await tape('mould', 30, { name: 'tape-mould-30' });
      await tape('SO', 38, { name: 'tape-axis-38' });
      await tape('OA', 20, { name: 'tape-OA-20', loose: 17 });
      await p.click('[data-ms-to-paper]');
      check(!(await sceneOn()) && (await at()) === 'radius', '« إلى الورقة » did not give the paper back on its step');
    }

    // ── THE EXAM, on the paper ──
    await work('radius', { r: M2S.D }, { wrong: true, name: 'radius-30' });
    await work('radius', { r: M2S.r });
    await halfWay('cut');
    if (process.env.VIA_HOME === '1')
      check((await tour()) === 'done' && !(await rings()), 'the ring came back after the resume');
    await work('cut', {}, { choice: 'flat', wrong: true });
    await work('cut', {}, { choice: 'top', wrong: true, name: 'cut-top' });
    await work('cut', {}, { choice: 'axis' });
    await work('equality', {}, { choice: 'h', wrong: true, name: 'equality-h' });
    await work('equality', {}, { choice: 'SIM' });
    if (world) {
      // the view turns with the mouse while the answer box is open and focused
      await p.waitForSelector('[data-ms-written]:not([disabled])', { timeout: 8000 }).catch(() => {});
      if (await p.locator('[data-ms-written]').count()) await p.click('[data-ms-written]');
      await p.focus('[data-ms-in="h"]');
      await orbit(600, 400);
      const focused = await p.evaluate(() => document.activeElement?.getAttribute('data-ms-in'));
      check(focused === 'h', `the answer box lost the focus while the view turned (« ${focused} »)`);
      await shot('orbit-while-typing');
      await noClash(p, check, 'the view turned while typing');
      await p.mouse.move(640, 380);
      await p.mouse.wheel(0, -300);
      await p.waitForTimeout(700);
      await shot('orbit-closer');
      await p.click('[data-ms-orbit-reset]');
    }
    // looking back: step 3 read-only, then back to the step
    await p.waitForSelector('[data-ms-written]:not([disabled])', { timeout: 8000 }).catch(() => {});
    if (await p.locator('[data-ms-written]').count()) await p.click('[data-ms-written]');
    await p.click('[data-ms-peek="3"]');
    const card = (
      await p
        .locator('[data-ms-past="3"]')
        .innerText()
        .catch(() => '')
    ).replace(/\s+/g, ' ');
    check(/نصف قطر الكعكة/.test(card), `step 3 read-only shows « ${card.slice(0, 120)} »`);
    await p.waitForTimeout(500); // the card fades in (gate B, note 4: it was shot half transparent)
    await shot('review-step-3');
    await p.click('[data-ms-peek-back]');
    // the legend: M lit in the scene
    await p.click('[data-ms-legend-open]');
    await p.click('[data-ms-point="M"]');
    await p.waitForTimeout(1300);
    check((await state(p)).spot === 'M', `M was not shown in the scene (spot « ${(await state(p)).spot} »)`);
    await shot('legend-M');
    await p.click('[data-ms-legend-open]');
    // his h BAKED: 28,5 pierces (it is SI), 9 leaves a gap, 9,5 touches — « ؟ » becomes his number
    await work('solve', { h: M2S.SI }, { wrong: true });
    await p.waitForTimeout(2600);
    s = await state(p);
    check(s.baked?.fit === 'pierce', `28,5 baked: ${JSON.stringify(s.baked)}`);
    check((await labels()).includes(cm(M2S.SI)), 'his 28,5 is not written on [IO]');
    await shot('baked-28-5-pierces');
    await work('solve', { h: '9' }, { wrong: true });
    await p.waitForTimeout(2600);
    check((await state(p)).baked?.fit === 'gap', 'his 9 did not leave a gap');
    await work('solve', { h: M2S.h }, {});
    await p.waitForTimeout(2600);
    s = await state(p);
    check(s.baked?.fit === 'touch', `9,5 baked: ${JSON.stringify(s.baked)}`);
    check((await labels()).includes(cm(M2S.h)), 'his 9,5 is not written on [IO]');
    check(!(await labels()).includes('؟'), '« ؟ » still on [IO] after his h');
    await shot('baked-9-5-touches');
    // his V POURED into the mould: the radius not squared (short), the diameter (it overflows), then to the line
    await work('volume', { r: M2S.r, h: M2S.h, v: M2S.wrong.Vflat }, { wrong: true });
    await p.waitForTimeout(2600);
    check((await state(p)).poured === w(M2S.wrong.Vflat), 'his 142,5 was not poured');
    await shot('poured-short');
    await work('volume', { r: M2S.D, h: M2S.h, v: M2S.wrong.VD }, { wrong: true });
    await p.waitForTimeout(2600);
    await shot('poured-over');
    await work('volume', { r: M2S.r, h: M2S.h, v: M2S.V }, {});
    await p.waitForTimeout(2600);
    check((await state(p)).poured === w(M2S.V), 'his 2137,5 was not poured');
    await shot('poured-to-the-line');
    await work('round', { v: M2S.wrong.V314round }, { wrong: true });
    await work('round', { v: M2S.Vround });
    await work('cover', { n: '15200', d: '1' }, { wrong: true });
    await work('cover', { n: '15200', d: '3' }, {});
    await p.waitForTimeout(1200);
    check((await labels()).includes('15200/3 π cm³'), 'the cover’s volume is not written on the cover');
    await shot('cover-volume');
    await review('c4', 'c3');
    await p.waitForTimeout(1800);
    check((await state(p)).mate === true, 'the classmate’s cake is not on the tray');
    await shot('classmate-cake');
    await work('answer', { h: M2S.h, v: M2S.V, a: typed(N, M2S.Vround) }, { name: 'answer' });
    check(world || !(await sceneOn()), 'the scene opened in the paper-only run');
  },
};
