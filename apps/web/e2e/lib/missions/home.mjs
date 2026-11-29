// THE HOME of a lesson's island (« جزيرة المهمّات »), walked from the lesson's REAL address (`?world=1`) at 1366×768:
// every mission card opens on its card and « ليس الآن » brings him back, the unit's recap, the exam door (five levels,
// the first open, a sitting of level 1 opened and left), the endless game's door, and MISSION 5 — a sheet of the bank in
// exam form (`lesson.bank`): it opens on the bank's sheet, its statement and its figure readable (12 px on screen, the
// drawing's own scale included), nothing below the screen; then it is ANSWERED as in an exam, every step from the bank's
// key on disk (`bankSheet.mjs › rightOf`, never the page), handed in: the copy comes back with every typed step right and
// the sheet's full points, what the hand-in sends is the evidence of the first try, and the home marks the card done.
// Text of the home under 18 px, anything beyond the screen, a page error: a defect. Every check is counted.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { GL_ARGS } from '../gpu.mjs';
import { bankOnDisk, rightOf } from '../bankSheet.mjs';
import { stepsOf, totalOf, typeStep } from '../sittingWalk.mjs';
import { entryOf, withWorld } from './data.mjs';
import { studentPage } from './play.mjs';

/**
 * `cards`: the ids of the cards the home must show, in order (the missions, then the bank's sheet); `recap`: the ids of
 * the unit's lessons the recap lists; `backdrop`: the home's `data-mi-backdrop`.
 */
export async function walkHome({
  lessonId,
  url,
  out,
  cards,
  bank = 'bank-sheet',
  recap = [],
  backdrop = null,
  uid = 9412,
}) {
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
  let oks = 0;
  const check = (ok, msg) => {
    if (ok) oks += 1;
    else fail(msg);
    return ok;
  };
  let n = 0;
  /** `floor`: 18 px for the home and its panels, 12 px for a bank sheet (the sitting's floor). */
  const shot = async (name, scope = '.mi-home, .mi-panel', floor = 18) => {
    n += 1;
    await p.screenshot({ path: `${out}/${String(n).padStart(2, '0')}-${name}.png` });
    const r = await p.evaluate((sel) => {
      let min = 99;
      let low = 0;
      document.querySelectorAll(sel).forEach((root) =>
        root.querySelectorAll('*').forEach((e) => {
          if (e.closest('svg') || e.closest('.katex')) return;
          if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return;
          const box = e.getBoundingClientRect();
          if (!box.width) return;
          // the size on screen: a fitted sheet is zoomed (`currentCSSZoom`, Chrome)
          min = Math.min(min, parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom ?? 1));
          low = Math.max(low, box.bottom);
        }),
      );
      let fig = 99;
      document.querySelectorAll(`${sel.split(',').join(' svg text,')} svg text`).forEach((t) => {
        if (!t.textContent.trim()) return;
        const bb = t.getBBox();
        const rr = t.getBoundingClientRect();
        if (!bb.height || !rr.height) return;
        fig = Math.min(
          fig,
          parseFloat(getComputedStyle(t).fontSize) * Math.min(rr.width / bb.width, rr.height / bb.height),
        );
        low = Math.max(low, rr.bottom);
      });
      return { min: Math.round(min * 10) / 10, fig: Math.round(fig * 10) / 10, low: Math.round(low) };
    }, scope);
    const flag = r.min < floor || r.fig < 12 || r.low > 768 ? ' <<< DEFECT' : '';
    check(!flag, `${name}: the screen above has a defect`);
    console.log(`${String(n).padStart(2, '0')} ${name} | min ${r.min}px | figure ${r.fig}px | lowest ${r.low}${flag}`);
  };
  const home = () => p.waitForSelector('[data-mi-home]', { timeout: 30000 });

  try {
    await p.waitForSelector('[data-gameworld="mission-isle"] [data-mi-home]', { timeout: 120000 });
    await p.waitForTimeout(1200);
    await shot('home');
    const shown = await p.locator('[data-mi-card]').evaluateAll((els) => els.map((e) => e.dataset.miCard));
    console.log('cards:', shown.join(' · '));
    check(JSON.stringify(shown) === JSON.stringify(cards), `cards ${shown.join(',')} — ${cards.join(',')} expected`);
    if (backdrop) {
      const b = await p.getAttribute('[data-mi-home]', 'data-mi-backdrop');
      check(b === backdrop, `backdrop « ${b} », « ${backdrop} » expected`);
    }
    check((await p.locator('[data-mi-door="run"]').count()) > 0, 'no door to the endless game');

    // each mission opens on its card, and « ليس الآن » brings him back
    for (const id of cards.filter((c) => c !== bank)) {
      await p.click(`[data-mi-open="${id}"]`);
      await p.waitForSelector('[data-ms-card]', { timeout: 20000 });
      await shot(`card-${id}`, '.ms-root');
      await p.click('[data-ms-card] [data-ms-close]');
      await home();
    }

    // the unit's recap: the lessons of the unit that have a world (a lesson without its pack yet shows nothing)
    await p.click('[data-mi-door="recap"]');
    await p.waitForFunction(() => Number(document.querySelector('[data-mi-recap]')?.dataset.miRecap) >= 0, null, {
      timeout: 60000,
    });
    await p.waitForTimeout(800);
    await shot('recap');
    const listed = await p
      .locator('[data-mi-recap-lesson]')
      .evaluateAll((els) => els.map((e) => e.dataset.miRecapLesson));
    const want = withWorld(recap);
    console.log('recap:', listed.join(' · '), '| rules listed', await p.locator('[data-mi-recap-lesson] li').count());
    check(JSON.stringify(listed) === JSON.stringify(want), `recap ${listed.join(',')} — ${want.join(',')} expected`);
    await p.click('[data-mi-recap-close]');
    await home();

    const sitting = async (name) => {
      check(
        await p.waitForSelector('[data-xs-start], [data-xs-clock], [data-xs-envelope]', { timeout: 90000 }).then(
          () => true,
          () => false,
        ),
        `${name}: the sitting did not open`,
      );
      await p.waitForTimeout(900);
      const sheets = await p.locator('[data-xs-bank]').count();
      console.log(name, '| a bank sheet is on screen:', sheets);
      check(sheets > 0, `${name}: no sheet of the bank on screen`);
      await shot(name, '[data-xs-bank]', 12);
      await p.click('[data-xs-quit]').catch(() => fail(`${name}: no way out`));
      await p.click('[data-xs-quit-yes]').catch(() => {});
      await home();
    };

    // the exam door: five levels, the first open
    await p.click('[data-mi-door="exam"]');
    await p.waitForSelector('[data-mi-exam]');
    await shot('exam-levels');
    const levels = await p.locator('[data-mi-level]').count();
    const open = await p.locator('[data-mi-level]:not([disabled])').count();
    console.log('exam levels', levels, '| open', open);
    check(levels === 5, `${levels} exam levels, 5 expected`);
    check(open >= 1, 'no exam level open on a new save');
    await p.click('[data-mi-level="1"]');
    await sitting('sitting-level-1');

    // mission 5: a sheet of the bank's last level, in exam form, whatever the ladder — read, ANSWERED, handed in
    await p.evaluate(() => {
      window.__sitting = null;
      window.__posts = [];
    });
    await p.click(`[data-mi-open="${bank}"]`);
    check(
      await p.waitForSelector('[data-xs="read"]', { timeout: 90000 }).then(
        () => true,
        () => false,
      ),
      'mission 5: the sitting did not open',
    );
    await p.waitForFunction(() => window.__sitting?.subject, null, { timeout: 20000 });
    await p.waitForTimeout(900);
    const subject = await p.evaluate(() => window.__sitting.subject);
    const disk = bankOnDisk(entryOf(lessonId).grade, lessonId);
    check(
      subject.level === 5 && subject.exercises.length === 1 && disk.has(subject.exercises[0].bankId),
      `mission 5: ONE sheet of the bank's level 5 (drawn: level ${subject.level}, ${subject.exercises.map((e) => e.bankId).join(', ')})`,
    );
    console.log('mission 5 | the sheet:', subject.exercises.map((e) => e.bankId).join(', '));
    await shot('mission-5-read', '[data-xs-bank]', 12);
    await p.click('[data-xs-start]');
    await p.waitForSelector('[data-xs="sit"]');
    const steps = stepsOf(subject, disk);
    const typed = steps.filter((q) => !q.paper);
    await p.click('[data-xs-page="0"]').catch(() => {});
    for (const q of typed) await typeStep(p, q, rightOf(q));
    await shot('mission-5-answered', '[data-xs-bank]', 12);
    check(
      (await p.locator('.xs-pen, .xs-total, .xs-red, [data-xs-mark]').count()) === 0,
      'mission 5: no verdict of any kind during the sitting',
    );
    await p.click('[data-xs-hand]');
    if (await p.waitForSelector('[data-xs-forgot-go]', { timeout: 1500 }).catch(() => null)) {
      await p.click('[data-xs-forgot-go]');
      await p.click('[data-xs-hand]');
    }
    await p.waitForSelector('[data-xs-hand-yes]', { timeout: 5000 });
    await p.click('[data-xs-hand-yes]');
    await p.waitForSelector('[data-xs="back"]', { timeout: 20000 });
    await p.waitForTimeout(700);
    const full = totalOf(steps);
    const total = Number(await p.getAttribute('[data-xs-total]', 'data-xs-total'));
    check(full > 0 && total === full, `mission 5: a full paper, ${total} / ${full} (the sheet's points on disk)`);
    const marks = await p
      .locator('[data-xs-row]')
      .evaluateAll((els) => Object.fromEntries(els.map((e) => [e.dataset.xsRow, e.dataset.xsMark])));
    check(
      steps.every((q) => marks[q.id] === (q.paper ? 'paper' : 'ok')),
      `mission 5: every typed step marked right on the copy (${JSON.stringify(marks)})`,
    );
    await shot('mission-5-copy', '[data-xs-bank], .xs-root', 12);
    const posts = await p.evaluate(() => window.__posts ?? []);
    console.log('mission 5 | evidence sent:', posts.length, posts.map((x) => x.url.split('/api/')[1]).join(' · '));
    const sent = (re) => posts.filter((x) => re.test(x.url.split('?')[0]));
    check(
      sent(new RegExp(`/lessons/${lessonId}/practice/sessions$`)).length === 1 && sent(/\/answers$/).length >= 1,
      'mission 5: the hand-in sends the first try (a practice session of level 5 and its answers: the server re-judges them)',
    );
    await p.click('[data-xs-close]');
    await p.waitForSelector('[data-di-promotion], [data-mi-home]', { timeout: 20000 });
    if (await p.locator('[data-di-promotion]').count()) {
      await p.waitForTimeout(900); // its entrance
      // the kit's promotion screen (trusted.md, the exam sitting): the platform's 12 px floor, not a mission's 18
      await shot('mission-5-promotion', '[data-di-promotion]', 12);
      await p.click('[data-di-promo-ladder], [data-di-exit]');
    }
    await home();
    await p.waitForTimeout(600);
    await shot('home-again');
    check(
      (await p.locator(`[data-mi-card="${bank}"].is-done`).count()) === 1,
      'mission 5: the card is marked done on the home',
    );
  } catch (e) {
    fail(`the walk stopped: ${String(e).split('\n')[0]}`);
    await p.screenshot({ path: `${out}/zz-stopped.png` }).catch(() => {});
  }
  console.log('page errors:', errors.length, errors);
  check(!errors.length, `page errors: ${errors.join(' | ')}`);
  console.log(bad.length ? `DEFECTS: ${bad.join(' | ')}` : 'NO DEFECT');
  console.log(`walk mission-home-${lessonId} @ 1366x768: ${oks} ok, ${bad.length} FAIL`);
  await browser.close();
  return bad.length;
}
