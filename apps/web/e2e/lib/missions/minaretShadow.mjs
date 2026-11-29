// Mission 1 of « أدمج تعلّماتي » (unit 9) — « ظلّ المئذنة », BUILT — the WHOLE statement on paper and the SAME numbers in the
// world (owner, 2026-11-29) (`missions/minaretShadow.js`, the set
// `missionIsle/sets/minaret.js`, design v5.1 §3.1 and §7). Zero is PLACED at a lit point facing a way by the dev handle
// (`window.__set.place` — the walk's legs, never an answer); everything else is pressed as a student: E takes the tape,
// ← → slide it mark by mark until the screen's reading says the mark, E ties it; the clock, Amina, the string, the
// ghost, the table, the paper. Every value typed is the lesson's own (`numbers.js › M1S`); which mistake comes first is
// this walk's (§7): one wrong act and the FACT that answers it, a measure he does not need simply written, the
// judgement built (his ray on E or not).
const state = (p) => p.evaluate(() => window.__set.state());
const markOf = (read) => Math.round(Number(String(read).replace(',', '.')) * 10);

/** Zero at a lit point, facing { x, z } (the set's frame), as if he had walked there and turned. */
async function place(p, id, face) {
  const ok = await p.evaluate(([i, f]) => window.__set.place(i, f), [id, face]);
  await p.waitForTimeout(450);
  return ok;
}
async function press(p, key = 'KeyE', wait = 450) {
  await p.keyboard.press(key);
  await p.waitForTimeout(wait);
}
/** ← → until `read()` gives `target`: held while far, a tap at a time near it (the slide's own ramp). */
async function slideUntil(p, read, target, { more = 'ArrowRight', less = 'ArrowLeft', limit = 300 } = {}) {
  let up = more;
  let down = less;
  for (let k = 0; k < limit; k += 1) {
    const now = await read();
    if (now === target) return true;
    if (now == null) return false;
    // the first press shows which arrow lengthens it on this screen (a student tries one, then the other)
    if (k === 0 && now < target) {
      await press(p, up, 120);
      if ((await read()) <= now) [up, down] = [down, up];
      continue;
    }
    const key = now < target ? up : down;
    const gap = Math.abs(target - now);
    if (gap > 20) {
      await p.keyboard.down(key);
      await p.waitForTimeout(Math.min(900, gap * 9));
      await p.keyboard.up(key);
      await p.waitForTimeout(200);
    } else await press(p, key, 70);
  }
  return false;
}
const tapeMarks = async (p) => {
  const s = await state(p);
  return s.tape ? markOf(s.tape.read) : null;
};

export const MINARET_SHADOW = {
  id: 'minaret-shadow',
  n: 1,
  // the statement's numbers (the paper prints them; a fact may say them)
  data: ({ M1S }) => [M1S.stick, M1S.ten, M1S.five, M1S.side, M1S.half, M1S.face, M1S.E, M1S.stairs, M1S.riser],
  answers: ({ M1S }) => [
    ['kw', [M1S.KW]],
    ['ratio', [M1S.LS]],
    ['height', [M1S.KS]],
    ['fit', [M1S.balcony]],
  ],
  async play({ p, N, shot, work, dataStep, goalStep, review, halfWay, check }) {
    const { M1S, write: w } = N;
    // WORLD=0: the paper alone, the world never touched (owner, 2026-11-29: « he could absolutely not use the world »)
    const world = process.env.WORLD !== '0';
    const at = () => p.getAttribute('.ms-root', 'data-ms-at').catch(() => null);
    const fact = async () => (await state(p)).fact?.text ?? '';
    const sceneOn = async () => (await p.locator('[data-ms-scene="on"]').count()) > 0;
    const labels = () => p.evaluate(() => window.__set.labels());
    const m = (x) => `${w(x)} m`;
    const shows = async (want, when) => {
      const got = await labels();
      const miss = want.filter((t) => !got.includes(t));
      check(!miss.length, `${when}: the statement's ${miss.join(' · ')} not in the scene (${got.join(' · ')})`);
    };
    /** One tape: E at the point facing `face`, slide to `target` marks; `loose`: first let go `loose` marks short. */
    const measure = async (point, face, target, { name = null, loose = null } = {}) => {
      check(await place(p, point, face), `${point}: no such lit point`);
      if (loose != null) {
        await press(p);
        await slideUntil(p, () => tapeMarks(p), loose);
        await press(p);
        console.log(`   ${point} let go at ${loose}: « ${await fact()} »`);
        await place(p, point, face);
      }
      await press(p);
      check((await state(p)).hold === 'tape', `${point}: E did not take the tape`);
      check(await slideUntil(p, () => tapeMarks(p), target), `${point}: the tape never read ${target / 10}`);
      if (name) await shot(name);
      await press(p);
    };
    const clockTo = async (hour) => {
      await place(p, 'clock', { x: -1, z: 0 });
      await press(p, 'KeyE', 3800);
      check((await state(p)).hour === hour, `the clock did not turn to ${hour}:00`);
    };
    /** Drag on the live scene: the view turns (the answer box, if focused, keeps the focus). */
    const orbit = async (x, y) => {
      const yaw0 = (await state(p)).orbit?.yaw ?? 0;
      await p.mouse.move(x, y);
      await p.mouse.down();
      for (let k = 1; k <= 10; k += 1) await p.mouse.move(x + k * 22, y - k * 3);
      await p.mouse.up();
      await p.waitForTimeout(900);
      const o = (await state(p)).orbit;
      check(o?.on && Math.abs(o.yaw - yaw0) > 0.3, `the view did not turn with the mouse (${JSON.stringify(o)})`);
    };

    await dataStep();
    await goalStep();
    await p.waitForSelector('[data-ms-at="hourPick"]', { timeout: 20000 });
    check(!(await sceneOn()), 'the scene opened by itself: the paper must never wait for the world');
    await shows(
      [m(M1S.side), m(M1S.face), m(M1S.E), m(M1S.riser), `${w(M1S.stairs)} درجة`, m(M1S.stick), m(M1S.ten), '؟'],
      'the live scene beside the paper',
    );
    await shows(['K', 'S', 'W', 'E'], 'the letters of the statement');
    check((await p.locator('[data-ms-orbit-hint]').count()) > 0, 'no hint « اسحب بالفأرة »');
    if (world) {
      // ── THE WORLD, FREELY (nothing asks for any of it) ──
      await p.waitForTimeout(1700);
      await orbit(560, 330);
      await shot('orbit-beside-paper');
      await p.click('[data-ms-orbit-reset]');
      await p.click('[data-ms-to-scene]');
      await p.waitForSelector('[data-ms-scene="on"]', { timeout: 15000 });
      await p.waitForTimeout(900);
      await shot('world-open');
      await p.click('[data-ms-scene-paper-open]');
      await shot('world-statement');
      await p.click('[data-ms-scene-paper-open]');
      await place(p, 'corner', { x: -1, z: 0 });
      await press(p);
      check(/لا يصعد المئذنة/.test(await fact()), `the minaret's face was not refused (« ${await fact()} »)`);
      await measure('stick', { x: 0, z: -1 }, 16, { name: 'tape-stick', loose: 14 });
      check(/كما في نصّ التمرين/.test(await fact()), `the tape on the stick says « ${await fact()} »`);
      await place(p, 'clock', { x: -1, z: 0 });
      await press(p, 'KeyE', 1600);
      await shot('sweep');
      await p.waitForTimeout(2400);
      await shot('yard-17-roofs');
      check((await state(p)).hour === 17, 'the clock did not turn to 17:00');
      await shows([m(M1S.stick), m(M1S.five)], 'Amina at 17:00');
      await clockTo(10);
      // the stick's triangle on the street: it stops at the wall's foot (a fact of the world)
      await place(p, 'ghostTake', { x: 0, z: -1 });
      await press(p);
      check((await state(p)).ghost === 'hand', 'the ghost was not taken');
      await place(p, 'face', { x: 1, z: 0 });
      await press(p);
      await p.keyboard.down('ArrowRight');
      await p.waitForFunction(() => window.__set.state()?.ghost === 'wall', null, { timeout: 20000 }).catch(() => {});
      await p.keyboard.up('ArrowRight');
      await p.waitForTimeout(500);
      check(/ينتهي على الجدار/.test(await fact()), `the ghost on the street got « ${await fact()} »`);
      await shot('ghost-street-wall');
      // the level string from E to the face, Zero on his board
      await place(p, 'wallFoot', { x: -1, z: 0 });
      await press(p);
      check((await state(p)).string === 'up', 'the string was not taken');
      for (let k = 0; k < 60 && (await state(p)).stringH < 2.5; k += 1)
        await p.keyboard.press('ArrowUp', { delay: 60 }).then(() => p.waitForTimeout(80));
      await shot('string-at-E');
      await press(p);
      check((await state(p)).string === 'level', `the string did not tie at E (${(await state(p)).string})`);
      await slideUntil(p, async () => (await state(p)).stringAt, 165, { more: 'ArrowLeft', less: 'ArrowRight' });
      await press(p);
      check((await state(p)).string === 'tied', 'the string was not tied at the face');
      await shows(['L'], 'the string tied');
      await place(p, 'ghostTake', { x: 0, z: -1 });
      await press(p);
      await place(p, 'stringEnd', { x: 1, z: 0 });
      await press(p);
      await p.keyboard.down('ArrowRight');
      await p.waitForFunction(() => window.__set.state()?.ghost === 'on-E', null, { timeout: 20000 }).catch(() => {});
      await p.keyboard.up('ArrowRight');
      await p.waitForTimeout(800);
      check((await state(p)).ghost === 'on-E', 'the ghost never reached E');
      await shot('ghost-on-E');
      await p.click('[data-ms-to-paper]');
      check(
        !(await sceneOn()) && (await at()) === 'hourPick',
        '« إلى الورقة » did not give the paper back on its step',
      );
    }
    // ── THE EXAM, on the paper ──
    await work('hourPick', {}, { choice: 'five', wrong: true, name: 'hour-17' });
    await work('hourPick', {}, { choice: 'ten' });
    await work('kw', { a: M1S.face, b: '0', kw: M1S.face }, { name: 'kw-16-5' });
    await halfWay('kl');
    if (world) {
      // the view turns with the mouse while the answer box is open and focused
      await p.waitForTimeout(1700);
      // « كتبتُ على ورقتي » shows the boxes (the sheet's own gate), then the box takes the focus
      await p.waitForSelector('[data-ms-written]:not([disabled])', { timeout: 8000 }).catch(() => {});
      if (await p.locator('[data-ms-written]').count()) await p.click('[data-ms-written]');
      await p.focus('[data-ms-in="kl"]');
      await orbit(600, 400);
      const focused = await p.evaluate(() => document.activeElement?.getAttribute('data-ms-in'));
      check(focused === 'kl', `the answer box lost the focus while the view turned (« ${focused} »)`);
      await shot('orbit-while-typing');
      await p.mouse.move(640, 380);
      await p.mouse.wheel(0, -400);
      await p.waitForTimeout(700);
      await shot('orbit-closer');
      await p.click('[data-ms-orbit-reset]');
    }
    await work('kl', { kl: M1S.E, le: '20' }, { wrong: true });
    await work('kl', { kl: M1S.E, le: M1S.face });
    await work('ratio', { le: M1S.face, a: M1S.ten, b: M1S.stick, ls: '12,375' }, { wrong: true });
    await work('ratio', { le: M1S.face, a: M1S.stick, b: M1S.ten, ls: '22' });
    // his height: 24,5 — the world SHOWS his ray (under E), the paper's check answers and sends him back to KW
    await work('height', { p: M1S.E, q: '22', ks: '24,5' }, { back: 'kw', name: 'ray-below-E' });
    await work('kw', { a: M1S.face, b: M1S.half, kw: M1S.KW });
    await work('kl', { kl: M1S.E, le: M1S.KW });
    await work('ratio', { le: M1S.KW, a: M1S.stick, b: M1S.ten, ls: M1S.LS });
    await work('height', { p: M1S.E, q: M1S.LS, ks: M1S.KS }, { name: 'ray-on-E' });
    await p.waitForTimeout(4200); // the world shows his ray (never waited for by the paper)
    check((await p.getAttribute('.ms-root', 'data-ms-ray')) === 'on-E', 'the world did not show his ray on E');
    check((await labels()).includes(m(M1S.KS)), 'his height is not written on the minaret');
    await shot('ray-on-E-shown');
    await work('fit', { b: M1S.balcony }, { choice: 'cant', wrong: true });
    await work('fit', { b: M1S.balcony }, { choice: 'fit', name: 'gallery-lit' });
    await review('c3', 'c1');
    await work('answer', { ks: M1S.KS, b: M1S.balcony }, { name: 'answer' });
    check(world || !(await sceneOn()), 'the scene opened in the paper-only run');
  },
};
