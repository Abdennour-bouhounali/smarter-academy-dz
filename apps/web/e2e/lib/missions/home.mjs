// THE HOME of a lesson's island (« جزيرة المهمّات »), walked from the lesson's REAL address (`?world=1`) at 1366×768:
// every mission card opens on its card and « ليس الآن » brings him back, the unit's recap, the exam door (five levels,
// the first open, a sitting of level 1 opened and left), the endless game's door, and MISSION 5 — a sheet of the bank in
// exam form (`lesson.bank`): it opens on the bank's sheet, its statement and its figure readable (12 px on screen, the
// drawing's own scale included), nothing below the screen, then « خروج » brings him home. Text of the home under 18 px,
// anything beyond the screen, a page error: a defect.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { GL_ARGS } from '../gpu.mjs';
import { withWorld } from './data.mjs';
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
    if (flag) bad.push(name);
    console.log(`${String(n).padStart(2, '0')} ${name} | min ${r.min}px | figure ${r.fig}px | lowest ${r.low}${flag}`);
  };
  const home = () => p.waitForSelector('[data-mi-home]', { timeout: 30000 });

  try {
    await p.waitForSelector('[data-gameworld="mission-isle"] [data-mi-home]', { timeout: 120000 });
    await p.waitForTimeout(1200);
    await shot('home');
    const shown = await p.locator('[data-mi-card]').evaluateAll((els) => els.map((e) => e.dataset.miCard));
    console.log('cards:', shown.join(' · '));
    if (JSON.stringify(shown) !== JSON.stringify(cards)) fail(`cards ${shown.join(',')} — ${cards.join(',')} expected`);
    if (backdrop) {
      const b = await p.getAttribute('[data-mi-home]', 'data-mi-backdrop');
      if (b !== backdrop) fail(`backdrop « ${b} », « ${backdrop} » expected`);
    }
    if (!(await p.locator('[data-mi-door="run"]').count())) fail('no door to the endless game');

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
    if (JSON.stringify(listed) !== JSON.stringify(want)) fail(`recap ${listed.join(',')} — ${want.join(',')} expected`);
    await p.click('[data-mi-recap-close]');
    await home();

    const sitting = async (name) => {
      await p
        .waitForSelector('[data-xs-start], [data-xs-clock], [data-xs-envelope]', { timeout: 90000 })
        .catch(() => fail(`${name}: the sitting did not open`));
      await p.waitForTimeout(900);
      const sheets = await p.locator('[data-xs-bank]').count();
      console.log(name, '| a bank sheet is on screen:', sheets);
      if (!sheets) fail(`${name}: no sheet of the bank on screen`);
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
    if (levels !== 5) fail(`${levels} exam levels, 5 expected`);
    if (open < 1) fail('no exam level open on a new save');
    await p.click('[data-mi-level="1"]');
    await sitting('sitting-level-1');

    // mission 5: a sheet of the bank's last level, in exam form, whatever the ladder
    await p.click(`[data-mi-open="${bank}"]`);
    await sitting('mission-5-bank-sheet');
    await shot('home-again');
  } catch (e) {
    fail(`the walk stopped: ${String(e).split('\n')[0]}`);
    await p.screenshot({ path: `${out}/zz-stopped.png` }).catch(() => {});
  }
  console.log('page errors:', errors.length, errors);
  console.log(bad.length ? `DEFECTS: ${bad.join(' | ')}` : 'NO DEFECT');
  await browser.close();
  return bad.length + errors.length;
}
