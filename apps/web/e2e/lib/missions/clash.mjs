/**
 * THE SCENE'S LABELS FROM SEVERAL SIDES (design UNIT9_L4 « As built — the polish »): the view is turned with the mouse to
 * several angles and, at each, no two shown labels of the scene lie on each other, and none lies on Zero, on a person
 * (but her own name) or on the page's boxes over the scene (the answer box, the instruction, the paper) —
 * `window.__set.clashes()` reads what `missionIsle/labelDeclutter.js` laid out this frame.
 */
const DRAGS = [
  [22, -3],
  [-34, 2],
  [12, 10],
  [-18, -9],
  [30, 6],
];

export async function noClash(p, check, when) {
  await p.waitForTimeout(500);
  const c = await p.evaluate(() => window.__set.clashes());
  check(!c.length, `${when}: labels where they must not be — ${c.join(' · ')}`);
  return c.length === 0;
}

/** Turns the view to five angles from (x, y) and checks each; photographs the second and the fourth. */
export async function orbitRound(p, check, shot, name, [x, y] = [600, 380]) {
  for (const [k, [dx, dy]] of DRAGS.entries()) {
    await p.mouse.move(x, y);
    await p.mouse.down();
    for (let i = 1; i <= 10; i += 1) await p.mouse.move(x + i * dx, y + i * dy);
    await p.mouse.up();
    await p.waitForTimeout(900);
    await noClash(p, check, `${name}, angle ${k + 1}`);
    if (k === 1 || k === 3) await shot(`${name}-angle-${k + 1}`);
  }
}
