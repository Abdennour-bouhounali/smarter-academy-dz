// A MISSION OF A LESSON'S ISLAND (« جزيرة المهمّات », `gameworld/missions/MissionRunner.jsx`), played through its UI at
// 1366×768 from the lesson's REAL address (`?world=1`, a student signed in on a mocked API): the home, the mission's card,
// the clock, the reading, then the lesson's PLAYER (`lib/missions/<mission>.mjs`) drives every step with the helpers below,
// then the finale, the model copy, the marker's list and the home again, the mission marked done.
//
// What fails the walk (design UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md §7): text of the mission under 18 px (an SVG label of
// the figure panel under 12 px ON SCREEN), text beyond the screen, a box wider than its column, a wrong answer with no
// fact, a success after a wrong answer, a fact that writes a value a step still asks, a typed value the figure did not
// build (`data-ms-built`), a page error. `VIA_HOME=1`: the mission is also left half-way and taken back from its card.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { GL_ARGS } from '../gpu.mjs';

const SIZE = (process.env.E2E_SIZE || '1366x768').split('x').map(Number);

/** A student on a lesson page, every `/api/` call answered by a mock (as `lib/walk.mjs › student`). */
export async function studentPage(browser, { uid, lessonId, url }) {
  const ctx = await browser.newContext({ viewport: { width: SIZE[0], height: SIZE[1] }, deviceScaleFactor: 1 });
  await ctx.addInitScript(
    ([id, lesson]) => {
      window.__paperFast = true;
      try {
        localStorage.setItem('token', 'qa-fake-token');
        const k = `u_${id}_smarter_launch_kit`;
        if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ lessons: { [lesson]: { tries: 1 } } }));
      } catch {
        /* noop */
      }
      const user = {
        id,
        name: 'تلميذ',
        firstName: 'ياسين',
        lastName: 'بلقاسم',
        role: 'student',
        roles: ['student'],
        email: 'eleve@example.test',
        email_verified_at: '2026-09-01T00:00:00Z',
        emailVerified: true,
        nameComplete: true,
        level: '4am',
        grade: '4am',
      };
      const real = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const u = typeof input === 'string' ? input : input.url;
        if (!u.includes('/api/')) return real(input, init);
        // every write is recorded (the game's evidence, the sitting's practice session and answers): nothing reaches a server
        if ((init?.method ?? 'GET') !== 'GET') (window.__posts ??= []).push({ url: u, body: init?.body ?? null });
        const res = u.includes('/auth/me') ? { success: true, user } : { success: true, data: [] };
        return new Response(JSON.stringify(res), { status: 200, headers: { 'Content-Type': 'application/json' } });
      };
    },
    [uid, lessonId],
  );
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('#root .root-spinner'), null, { timeout: 60000 });
  return { page, ctx };
}

/** A number as the screen and a decimal box write it (« 26,5 »), from the lesson's exact number. */
export const typed = (N, x) => (['number', 'string', 'bigint'].includes(typeof x) ? String(x) : N.write(x));

/** The numbers a sentence of the screen holds (KaTeX's « 26{,}5 » and the visible « 26,5 » alike). */
const numbersOf = (s) =>
  (
    String(s)
      .replace(/\{,\}/g, ',')
      .match(/\d+(?:,\d+)?/g) ?? []
  ).map((x) => x);
/** A value worth guarding: a whole number of 10 or more, or a decimal (small whole numbers are on every screen). */
const telling = (s) => /,/.test(s) || Number(s) >= 10;

/**
 * The walk of one mission: `play(api)` is the player's. Returns the number of defects (the process exit code is set).
 * `answers`: [[stepId, [exact values]], …] in the order of the steps — what each step asks; a fact must never write the
 * value of a step not yet answered (the data's own numbers, `data`, are left out: the paper prints them).
 */
export async function walkMission({ lessonId, mission, out, uid = 9411, answers = [], data = [], play, N, url }) {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: GL_ARGS });
  const { page: p } = await studentPage(browser, { uid, lessonId, url });
  const errors = [];
  const bad = [];
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const fail = (msg) => {
    bad.push(msg);
    console.log('FAIL', msg);
  };
  // every check is counted: the walk's last line says how many held (a walk that checks nothing must show it)
  let oks = 0;
  const check = (ok, msg) => {
    if (ok) oks += 1;
    else fail(msg);
    return ok;
  };
  const appears = (sel, timeout = 20000) =>
    p.waitForSelector(sel, { timeout }).then(
      () => true,
      () => false,
    );
  const said = new Set(data.map((x) => typed(N, x)));
  const found = new Set();
  const owed = answers.map(([id, values]) => [
    id,
    values.map((x) => typed(N, x)).filter((s) => telling(s) && !said.has(s)),
  ]);

  let n = 0;
  const shot = async (name) => {
    n += 1;
    await p.screenshot({ path: `${out}/${String(n).padStart(2, '0')}-${name}.png` });
    const r = await p.evaluate(() => {
      let min = 99;
      let low = 0;
      document.querySelectorAll('.ms-root *').forEach((e) => {
        if (e.closest('svg')) return;
        if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return;
        if (e.closest('.katex')) return;
        const box = e.getBoundingClientRect();
        if (!box.width) return;
        min = Math.min(min, parseFloat(getComputedStyle(e).fontSize));
        low = Math.max(low, box.bottom);
      });
      // a control is whole on the screen too (a « كتبتُ على ورقتي » cut by the window's edge passed the text measure)
      document.querySelectorAll('.ms-root button, .ms-root input').forEach((e) => {
        const box = e.getBoundingClientRect();
        if (box.width && box.height) low = Math.max(low, box.bottom);
      });
      // the figure panel's labels, measured ON SCREEN (the drawing's own scale included: defects.md C22)
      let fig = 99;
      document.querySelectorAll('[data-ms-figure] svg text, [data-ms-choice-fig] svg text').forEach((t) => {
        if (!t.textContent.trim()) return;
        const bb = t.getBBox();
        const rr = t.getBoundingClientRect();
        if (!bb.height || !rr.height) return;
        const px = parseFloat(getComputedStyle(t).fontSize) * Math.min(rr.width / bb.width, rr.height / bb.height);
        fig = Math.min(fig, px);
        low = Math.max(low, rr.bottom);
      });
      let wide = [...document.querySelectorAll('.ms-paper,.ms-book,.ms-stage > *')].filter(
        (e) => e.scrollWidth > e.clientWidth + 2,
      ).length;
      // a line of « ورقتي » or of the paper wider than its sheet is CUT by its `overflow: hidden` (« HK = SK − SH = 11,2 −
      // 4,8 = » and no more): its content is measured against the sheet's box, whatever the box's own scroll says
      document.querySelectorAll('.ms-book, .ms-paper').forEach((sheet) => {
        const edge = sheet.getBoundingClientRect();
        sheet.querySelectorAll('li, p').forEach((li) => {
          const range = document.createRange();
          range.selectNodeContents(li);
          const r = range.getBoundingClientRect();
          if (r.width && (r.left < edge.left - 1 || r.right > edge.right + 1)) wide += 1;
        });
      });
      // a figure choice's drawing inside its button (it drew past it, cut by the row)
      document.querySelectorAll('[data-ms-choice-fig]').forEach((btn) => {
        const edge = btn.getBoundingClientRect();
        const r = btn.querySelector('svg')?.getBoundingClientRect();
        if (
          r &&
          (r.top < edge.top - 1 || r.bottom > edge.bottom + 1 || r.left < edge.left - 1 || r.right > edge.right + 1)
        )
          wide += 1;
      });
      // two labels of the figure panel on each other (« H », « 6 m » and « E » in one blot): the ink box of a glyph run is
      // about the middle 70 % of its font box, so boxes are taken that much in from top and bottom
      const ink = [...document.querySelectorAll('[data-ms-figure] svg text')]
        .filter((t) => t.textContent.trim())
        .map((t) => {
          const b = t.getBoundingClientRect();
          return {
            s: t.textContent.trim(),
            x0: b.left,
            x1: b.right,
            y0: b.top + b.height * 0.15,
            y1: b.bottom - b.height * 0.15,
          };
        });
      const clash = [];
      ink.forEach((a, i) =>
        ink.slice(i + 1).forEach((b) => {
          if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1)
            clash.push(`${a.s}/${b.s}`);
        }),
      );
      // every marked line of the statement (a datum, a question to tap, a question found) is READ: ink on its own fill
      // at 4,5:1 at least (gate B of unit 9 lesson 4, B2 — the questions stood dark on slate, 2,76:1)
      const rgb = (c) => (c.match(/[\d.]+/g) ?? []).map(Number);
      const lum = ([r0, g0, b0]) => {
        const f = (v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r0) + 0.7152 * f(g0) + 0.0722 * f(b0);
      };
      const dim = [];
      document.querySelectorAll('.ms-paper .ms-num, .ms-paper .ms-phrase').forEach((e) => {
        const cs = getComputedStyle(e);
        const bg = rgb(cs.backgroundColor);
        if (bg.length < 3 || bg[3] === 0) return; // no fill of its own: the paper's light ground
        const [a, b] = [lum(rgb(cs.color)), lum(bg)].sort((x, y) => y - x);
        const ratio = (a + 0.05) / (b + 0.05);
        if (ratio < 4.5) dim.push(`« ${e.textContent.trim().slice(0, 24)} » ${ratio.toFixed(2)}:1`);
      });
      // a page box over the scene never on another (gate B, second reading: the orbit hint lay on the model card and on
      // the second line of the header's question)
      const on = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const orbit = document.querySelector('.ms-orbit--paper');
      if (orbit && orbit.style.visibility !== 'hidden')
        for (const kid of orbit.children) {
          const k = kid.getBoundingClientRect();
          if (!k.width) continue;
          for (const b of document.querySelectorAll('[data-scene-avoid]')) {
            if (b === orbit || orbit.contains(b) || b.contains(orbit)) continue;
            const r0 = b.getBoundingClientRect();
            if (r0.width && on(k, r0)) dim.push(`the orbit hint on « ${b.dataset.sceneAvoid} »`);
          }
        }
      // THE LETTERS THE STEP NAMES ARE READ (gate B, second reading, N1: K faded to 0,22 at « كم من K إلى الجدار؟ »): each
      // point letter of the question is in the runner's focus, and each focus letter in the scene stands at 0,6 or more
      // — on the default view (the paper, the view not turned) it must be ON the screen
      const lost = [];
      const set = window.__set;
      if (set && document.querySelector('[data-ms-ask]') && !document.querySelector('[data-ms-looking]')) {
        const focus = set.focus?.() ?? [];
        const ids = new Set((set.points?.() ?? []).map((pt) => pt.id));
        const ask = document.querySelector('[data-ms-ask]').textContent;
        const asked = new Set([...ask].filter((ch) => ids.has(ch)));
        for (const ch of asked) if (!focus.includes(ch)) lost.push(`${ch} named, not in focus`);
        const boxes = set.boxes?.() ?? [];
        const still =
          document.querySelector('.ms-orbit--paper[data-ms-orbit="off"]') &&
          !document.querySelector('[data-ms-scene="on"]');
        for (const id of focus) {
          const b = boxes.filter((x) => String(x.text ?? '').trim() === id);
          // the letters of the QUESTION are seen on the default view; a letter the step names elsewhere (its shape,
          // its choices) may lie under a page box (« W » at the wall's foot under the statement), where nothing is seen
          if (asked.has(id) && still && !b.some((x) => x.alpha >= 0.6 && !x.under)) lost.push(`${id} not seen`);
          for (const x of b) if (x.alpha < 0.6 && !x.under) lost.push(`${id} at ${x.alpha}`);
        }
      }
      return { min, fig: Math.round(fig * 10) / 10, low: Math.round(low), wide, clash, dim, lost };
    });
    if (r.clash.length) console.log(`   labels on each other: ${r.clash.join(' · ')}`);
    if (r.dim.length)
      console.log(`   lines of the paper under 4,5:1, or page boxes on each other: ${r.dim.join(' · ')}`);
    if (r.lost.length) console.log(`   the step's letters not read: ${r.lost.join(' · ')}`);
    const flag =
      r.min < 18 || r.fig < 12 || r.low > SIZE[1] || r.wide || r.clash.length || r.dim.length || r.lost.length
        ? ' <<< DEFECT'
        : '';
    check(!flag, `${name}: the screen above has a defect`);
    console.log(
      `${String(n).padStart(2, '0')} ${name} | min ${r.min}px | figure ${r.fig}px | lowest ${r.low} | wide ${r.wide}${flag}`,
    );
  };
  const idle = async () => {
    await p.waitForTimeout(400);
    await p.waitForSelector('[data-ms-busy="false"]', { timeout: 120000 });
    await p.waitForTimeout(300);
  };
  const written = async () => {
    try {
      await p.waitForSelector('[data-ms-written]:not([disabled])', { timeout: 6000 });
      await p.click('[data-ms-written]');
      await p.waitForTimeout(200);
    } catch {
      /* no gate on this screen */
    }
  };
  const at = () => p.getAttribute('.ms-root', 'data-ms-at').catch(() => null);
  const built = async () => Number((await p.getAttribute('[data-ms-figure]', 'data-ms-built').catch(() => null)) ?? -1);
  const wins = [];
  const win = async (label, want) => {
    await p.waitForTimeout(250);
    const w = await p.locator('[data-ms-win]').count();
    wins.push(`${label}:${w}`);
    check(w > 0 === want, `success ${label}: ${w}, ${want ? 'one' : 'none'} expected`);
  };
  /** The fact on screen; it must exist after a wrong answer, and write no value a step still asks. */
  const factCheck = async (id, typedNow = []) => {
    const loc = p.locator('[data-ms-fact]');
    if (!check((await loc.count()) > 0, `${id}: a wrong answer got no fact`)) return null;
    const text = await loc.innerText();
    // what he typed now, and what a step already answered holds, are his: only the values still asked are guarded
    const now = new Set([...typedNow, ...owed.filter(([sid]) => found.has(sid)).flatMap(([, vs]) => vs)]);
    const leak = owed
      .filter(([sid]) => !found.has(sid))
      .flatMap(([, vs]) => vs)
      .filter((s) => !now.has(s) && numbersOf(text).includes(s));
    check(!leak.length, `${id}: the fact writes ${leak.join(', ')} — a value still asked (« ${text.slice(0, 80)} »)`);
    console.log(`   ${id} fact: « ${text.replace(/\s+/g, ' ').slice(0, 90)} »`);
    return text;
  };

  /**
   * One `work` step: fill its boxes (`values`: { box: exact value }), then its choice (`choice`) or « أكتبه في ورقتي ».
   * `wrong: true` — the answer is a mistake: a fact, no success, the step stays. `builds: true` — the figure panel must
   * draw what he typed (`data-ms-built` grows).
   */
  /** A built mission folds the paper on the verdict of a build: « أعد الورقة » brings it back (as a student would). */
  const paperBack = async () => {
    if (await p.locator('[data-ms-paper-back]').count()) {
      await p.click('[data-ms-paper-back]');
      await p.waitForTimeout(350);
    }
  };
  const work = async (
    id,
    values = {},
    { choice = null, wrong = false, builds = false, name = null, back = null } = {},
  ) => {
    await p.waitForSelector(`[data-ms-at="${id}"]`, { timeout: 20000 });
    await paperBack();
    await written();
    const before = await built();
    const sent = [];
    for (const [k, v] of Object.entries(values)) {
      const s = typed(N, v);
      sent.push(s);
      await p.fill(`[data-ms-in="${k}"]`, s);
    }
    await p.click(choice ? `[data-ms-name="${choice}"]` : '[data-ms-check]');
    await idle();
    if (name) await shot(name);
    if (builds) {
      const after = await built();
      check(after > before, `${id}: the figure did not build what he typed (built ${before} → ${after})`);
      // a wrong answer: the panel draws what he typed (this step's figure); a right one moves the mission on, and the
      // step now on screen may bring its own figure (drawn when it opens, `MissionRunner › draw`): either is right
      const from = await p.getAttribute('[data-ms-figure]', 'data-ms-figure').catch(() => null);
      const now = await at();
      check(
        from === id || (!wrong && from === now),
        `${id}: the figure panel shows « ${from} », not this step's figure (the step on screen: « ${now} »)`,
      );
    }
    if (back) {
      // a built answer that does not fit sends him back to the step that made the slip (`check › back`)
      await factCheck(id, sent);
      await win(`${id}-wrong`, false);
      check((await at()) === back, `${id}: the mission did not go back to « ${back} » (it is at « ${await at()} »)`);
    } else if (wrong) {
      await factCheck(id, sent);
      await win(`${id}-wrong`, false);
      check((await at()) === id, `${id}: a wrong answer moved the mission on`);
    } else {
      found.add(id);
      const now = await at();
      check(
        now !== id,
        `${id}: the right answer was refused (${await p
          .locator('[data-ms-fact]')
          .innerText()
          .catch(() => '')})`,
      );
    }
  };
  /** The data: the robot underlines the first, he taps every other target; the header counts them. */
  const dataStep = async () => {
    await p.waitForSelector('[data-ms-tap]', { timeout: 15000 });
    await p.waitForTimeout(2600); // the robot underlines the first datum
    await shot('data-robot');
    for (let k = 0; k < 30; k += 1) {
      const next = p.locator('[data-ms-tap].ms-target');
      if (!(await next.count())) break;
      await next.first().click();
      await p.waitForTimeout(120);
    }
    await shot('data-all');
    await written();
    await win('data', true);
  };
  const goalStep = async () => {
    await p.waitForSelector('[data-ms-goal]', { timeout: 15000 });
    await shot('goal');
    for (let k = 0; k < 8; k += 1) {
      const next = p.locator('[data-ms-goal]');
      if (!(await next.count())) break;
      await next.first().click();
      await p.waitForTimeout(150);
    }
    await written();
  };
  /** A plan: `early` taken first (its `needs`), then `order`. */
  const planStep = async (early, order) => {
    await p.waitForSelector('[data-ms-plan-pick]', { timeout: 20000 });
    await p.waitForTimeout(1700); // the success of the question has left
    await shot('plan');
    await p.click(`[data-ms-need="${early}"]`);
    check((await p.locator('[data-ms-fact]').count()) > 0, 'plan: a step taken too early got no answer');
    await win('plan-too-early', false);
    for (const k of order) await p.click(`[data-ms-need="${k}"]`);
    await shot('plan-done');
    await written();
    found.add('plan');
  };
  /** A classmate's copy: `sound` suspected first (why it holds), then `faulty` (its fact; the figure when the step has one). */
  const review = async (sound, faulty, { builds = false } = {}) => {
    await p.waitForSelector('[data-ms-review="open"]', { timeout: 20000 });
    await paperBack();
    await p.waitForTimeout(1700);
    await p.click(`[data-ms-suspect="${sound}"]`);
    await shot('copy-sound-line');
    check((await p.locator('[data-ms-fact]').count()) > 0, 'copy: a sound line suspected gets no answer');
    await win('copy-sound-line', false);
    const before = await built();
    await p.click(`[data-ms-suspect="${faulty}"]`);
    await idle();
    await shot('copy-faulty-line');
    check(
      (await p.getAttribute('[data-ms-review]', 'data-ms-review')) === faulty,
      'copy: the faulty line is not marked',
    );
    check(!builds || (await built()) > before, 'copy: the figure of the faulty copy is not drawn');
    await written();
  };
  /** Free tries: each `n` typed and carried out; `expect(n)` is the walk's own word for what the world must say. */
  const tries = async (list, word) => {
    for (const t of list) {
      await p.waitForSelector('[data-ms-try]', { timeout: 20000 });
      await p.fill('[data-ms-in="n"]', String(t));
      const before = await built();
      await p.click('[data-ms-try]');
      await idle();
      await shot(`try-${t}`);
      check((await built()) > before, `try ${t}: the figure did not build the try`);
      await p.click('[data-ms-open="work"]').catch(() => {});
      const lines = await p.locator('[data-ms-line]').allInnerTexts();
      const want = word(t);
      check(
        lines.some((l) => l.includes(want)),
        `try ${t}: « ${want} » is not written on his sheet (${lines.join(' | ')})`,
      );
      // a condition the world has just shown goes to his data
      if (await p.locator('[data-ms-sheet^="owed-"]').count()) {
        await shot(`try-${t}-owed`);
        await written();
      }
    }
    check(await appears('[data-ms-more]:not([disabled])'), 'tries: no way on');
    await p.click('[data-ms-more]');
    found.add('tries');
  };

  // ── the home, the card ──
  check(await appears('[data-gameworld="mission-isle"] [data-mi-home]', 120000), 'the island home is not on screen');
  await p.waitForTimeout(1000);
  await p.screenshot({ path: `${out}/00-home.png` });
  await p.click(`[data-mi-open="${mission}"]`);
  await p.waitForSelector('[data-ms-start]', { timeout: 60000 });
  await shot('card');
  await p.click('[data-ms-start]');
  await p.waitForSelector('[data-ms-clock-warn]');
  check(!(await p.locator('[data-ms-clock-warn] button').count()), 'the clock warning has a button');
  await p.waitForSelector('.is-reading', { timeout: 30000 });
  await shot('read');
  await p.waitForSelector('[data-ms-read-done]', { timeout: 20000 });
  await p.click('[data-ms-read-done]');

  const halfWay = async (step) => {
    if (process.env.VIA_HOME !== '1') return;
    // LEFT HALF-WAY: closed at `step`; the home says so and the card gives the step back, with his copy
    await p.waitForSelector(`[data-ms-at="${step}"]`, { timeout: 20000 });
    await p.click('.ms-head [data-ms-close]');
    await p.waitForSelector('[data-mi-home]', { timeout: 20000 });
    await p.screenshot({ path: `${out}/home-half-way.png` });
    check(
      (await p.locator(`[data-mi-card="${mission}"]`).innerText()).includes('توقّفتَ في منتصفها'),
      'the home does not say the mission was left half-way',
    );
    await p.click(`[data-mi-open="${mission}"]`);
    await p.waitForSelector('[data-ms-resume]', { timeout: 20000 });
    await shot('resume-card');
    await p.click('[data-ms-resume]');
    check(await appears(`[data-ms-at="${step}"]`), 'the step was not given back');
  };

  try {
    await play({
      p,
      N,
      shot,
      work,
      dataStep,
      goalStep,
      planStep,
      review,
      tries,
      written,
      halfWay,
      fail,
      idle,
      check,
      factCheck,
    });

    await p.waitForSelector('[data-ms-finale]', { timeout: 30000 });
    await p.waitForTimeout(1300);
    await shot('finale');
    const line = await p.locator('[data-ms-finale-line]').innerText();
    check(line.includes('حللتَ وضعية إدماجية'), `the finale says « ${line} » (a mission of the platform: bem false)`);
    console.log(
      'finale:',
      await p.getAttribute('[data-ms-stars]', 'data-ms-stars'),
      'stars |',
      await p.getAttribute('[data-ms-coins]', 'data-ms-coins'),
      'coins',
    );
    await p.click('[data-ms-finale-next]');
    await p.waitForTimeout(500);
    await shot('model');
    await p.click('[data-ms-corrected]');
    await p.waitForSelector('[data-ms-tick="0"]');
    await p.click('[data-ms-tick="0"]');
    await shot('marker');
    for (const id of ['data', 'goal', 'work']) {
      await p.click(`[data-ms-open="${id}"]`);
      await shot(`copy-${id}`);
    }
    await p.click('[data-ms-done]');
    await p.waitForSelector('[data-mi-home]', { timeout: 20000 });
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${out}/home-after.png` });
    const done = await p.locator(`[data-mi-card="${mission}"].is-done`).count();
    console.log('back home: card done', done);
    check(done > 0, 'the mission is not marked done on the home');
  } catch (e) {
    fail(`the walk stopped at « ${await at()} »: ${String(e).split('\n')[0]}`);
    await p.screenshot({ path: `${out}/zz-stopped.png` }).catch(() => {});
  }
  console.log('small successes:', wins.join(' '));
  console.log('page errors:', errors.length, errors);
  check(!errors.length, `page errors: ${errors.join(' | ')}`);
  console.log(bad.length ? `DEFECTS: ${bad.join(' | ')}` : 'NO DEFECT');
  console.log(`walk mission-${lessonId}-${mission} @ ${SIZE.join('x')}: ${oks} ok, ${bad.length} FAIL`);
  await browser.close();
  return bad.length;
}
