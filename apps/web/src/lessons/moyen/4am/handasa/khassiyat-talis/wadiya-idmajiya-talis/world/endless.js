/**
 * « سباق الأطوال » — THE ENDLESS GAME of unit 9, reached from the home of « أدمج تعلّماتي » (design §5): the robot runs,
 * the sign asks ONE BARE CALCULATION (no letter: « x » left the sign on 2026-11-29), three gates come — he steers left or right to the right one (the world's game,
 * `gameworld/missionIsle`). Bare calculations only (owner, 2026-11-27: no figure, no letter to read), taken from the
 * missions' own computations with NEW numbers: an equal fraction, a fourth proportional with a decimal, a side from its
 * pieces, the equation of a piece, Pythagoras, the two volumes. CONTENT ONLY, pure. A game — never evidence.
 *
 * A ROUND = { ask, tex, options: [{ t }], right, why: [null | string × 3] }: `why[i]` is what a wrong gate answers, ONE
 * line of numbers (plain text, left-to-right isolated: the HUD draws it as text) — never « خطأ ». Each wrong gate is a
 * real mistake. The numbers are FINITE POOLS (`POOLS`), so the test checks every case against the bank and the stories.
 */
import { over, minus, plus, read, tex, times, write } from '../../../../../../common/gameworld/kit/exact';
import { ltr } from '../../../../../../common/gameworld/missions/words';

const pick = (rand, xs) => xs[Math.floor(rand() * xs.length)];
const w = (x) => write(x);
const sq = (x) => times(x, x);

/** One right value and two wrong ones, laid on the three gates in an order drawn by `rand`. */
function round(rand, ask, tex, good, bad) {
  const right = Math.floor(rand() * 3);
  const options = [];
  const why = [];
  let k = 0;
  for (let i = 0; i < 3; i += 1) {
    if (i === right) {
      options.push({ t: w(good) });
      why.push(null);
    } else {
      options.push({ t: w(bad[k].v) });
      why.push(bad[k].why);
      k += 1;
    }
  }
  return { ask, tex, options, right, why };
}

/** The numbers of each kind of round: never a number of the missions, of the bank's lines, of another story's lines. */
export const POOLS = {
  /** a / b = □ / c */
  equal: [
    [2, 5, 35],
    [3, 8, 56],
    [5, 6, 42],
    [4, 7, 49],
    [7, 9, 54],
    [5, 8, 72],
    [2, 9, 27],
    [3, 11, 44],
  ],
  /** a × b ÷ c, a with a decimal */
  fourth: [
    ['1,5', 14, 3],
    ['2,4', 15, 4],
    ['1,8', 25, 6],
    ['3,5', 12, 7],
    ['0,9', 40, 12],
    ['4,5', 8, 9],
    ['2,8', 15, 7],
    ['1,4', 45, 9],
  ],
  /** a / (a + p) = x / c: the side rebuilt from its two pieces */
  side: [
    [2, 3, 15],
    [2, 4, 27],
    [3, 6, 24],
    [3, 10, 39],
    [7, 14, 33],
    [2, 5, 56],
    [4, 8, 51],
    [8, 10, 36],
  ],
  /** a / (a + x) = p / q: x is the piece */
  piece: [
    [6, 2, 5],
    [4, 2, 7],
    [9, 3, 7],
    [10, 5, 7],
    [12, 3, 4],
    [15, 5, 9],
    [14, 7, 11],
    [21, 3, 5],
  ],
  /** √(c² − a²), c the hypotenuse */
  right: [
    [13, 5],
    [17, 8],
    [25, 7],
    [29, 20],
    [41, 9],
    [37, 12],
    [85, 13],
    [53, 28],
  ],
  /** r² × h */
  cylinder: [
    [3, 7],
    [4, 11],
    [6, 7],
    [5, 13],
    [7, 4],
    [8, 3],
    [9, 2],
    [3, 13],
  ],
  /** ⅓ × r² × h, r × h a multiple of 3 */
  cone: [
    [3, 7],
    [3, 11],
    [4, 6],
    [5, 9],
    [9, 4],
    [2, 15],
    [7, 3],
    [6, 7],
  ],
};

const equal = (rand) => {
  const [a, b, c] = pick(rand, POOLS.equal).map(read);
  const k = over(c, b);
  const good = times(a, k);
  return round(rand, 'العدد الناقص', `\\dfrac{${w(a)}}{${w(b)}} = \\dfrac{\\square}{${w(c)}}`, good, [
    {
      v: plus(a, minus(c, b)),
      why: `${ltr(`${w(c)} ÷ ${w(b)} = ${w(k)}`)}: المقام ضُرب في ${w(k)}، فالبسط يُضرب فيه: ${ltr(`${w(a)} × ${w(k)} = ${w(good)}`)}.`,
    },
    { v: k, why: `${ltr(`${w(a)} × ${w(k)} = ${w(good)}`)}: ${w(k)} هو ما ضُرب فيه المقام.` },
  ]);
};
const fourth = (rand) => {
  const [a, b, c] = pick(rand, POOLS.fourth).map(read);
  const ab = times(a, b);
  const good = over(ab, c);
  const steps = `${ltr(`${w(a)} × ${w(b)} = ${w(ab)}`)} و ${ltr(`${w(ab)} ÷ ${w(c)} = ${w(good)}`)}`;
  return round(rand, 'حاصل الحساب', `\\dfrac{${tex(a)} \\times ${w(b)}}{${w(c)}}`, good, [
    { v: ab, why: `${steps}: بقيت القسمة على ${w(c)}.` },
    { v: times(good, 10), why: `${steps}: انتبه للفاصلة.` },
  ]);
};
const side = (rand) => {
  const [a, p, c] = pick(rand, POOLS.side).map(read);
  const whole = plus(a, p);
  const good = over(times(a, c), whole);
  // the side from its pieces, as ONE bare calculation (owner: no letter on the sign) — a × c ÷ (a + p)
  return round(rand, 'حاصل الحساب', `\\dfrac{${w(a)} \\times ${w(c)}}{${w(a)} + ${w(p)}}`, good, [
    {
      v: over(times(a, c), p),
      why: `${ltr(`${w(a)} + ${w(p)} = ${w(whole)}`)}: المقام الضلع كلّه، و ${ltr(`${w(a)} × ${w(c)} ÷ ${w(whole)} = ${w(good)}`)}.`,
    },
    {
      v: over(times(whole, c), a),
      why: `${ltr(`${w(a)} × ${w(c)} ÷ ${w(whole)} = ${w(good)}`)}: الجداء المتصالب، لا مقلوبه.`,
    },
  ]);
};
// the unknown piece, as ONE bare calculation: the whole side a × q ÷ p, less the piece a
const piece = (rand) => {
  const [a, p, q] = pick(rand, POOLS.piece).map(read);
  const aq = times(a, q);
  const whole = over(aq, p);
  const good = minus(whole, a);
  const line = `${ltr(`${w(a)} × ${w(q)} = ${w(aq)}`)} و ${ltr(`${w(aq)} ÷ ${w(p)} = ${w(whole)}`)} و ${ltr(`${w(whole)} − ${w(a)} = ${w(good)}`)}`;
  return round(rand, 'حاصل الحساب', `\\dfrac{${w(a)} \\times ${w(q)}}{${w(p)}} - ${w(a)}`, good, [
    { v: whole, why: `${line}: بقي الطرح.` },
    { v: minus(q, p), why: `${line}: القسمة قبل الطرح.` },
  ]);
};
const pythagoras = (rand) => {
  const [c, a] = pick(rand, POOLS.right).map(read);
  const d = minus(sq(c), sq(a));
  const good = read(String(Math.round(Math.sqrt(Number(w(d))))));
  const line = `${ltr(`${w(c)}² − ${w(a)}² = ${w(sq(c))} − ${w(sq(a))} = ${w(d)} = ${w(good)}²`)}`;
  return round(rand, 'الطول', `\\sqrt{${w(c)}^2 - ${w(a)}^2}`, good, [
    { v: minus(c, a), why: `${line}: تُطرح المربّعات، لا الأطوال.` },
    { v: plus(c, a), why: `${line}: تُطرح المربّعات، لا تُجمع الأطوال.` },
  ]);
};
const cylinder = (rand) => {
  const [r, h] = pick(rand, POOLS.cylinder).map(read);
  const good = times(sq(r), h);
  const line = ltr(`${w(r)}² × ${w(h)} = ${w(sq(r))} × ${w(h)} = ${w(good)}`);
  return round(rand, 'حاصل الحساب', `${w(r)}^2 \\times ${w(h)}`, good, [
    { v: times(times(2, r), h), why: `${line}: ${ltr(`${w(r)}² = ${w(r)} × ${w(r)}`)}، لا ${ltr(`2 × ${w(r)}`)}.` },
    { v: times(r, h), why: `${line}: نصف القطر مربّع.` },
  ]);
};
const cone = (rand) => {
  const [r, h] = pick(rand, POOLS.cone).map(read);
  const full = times(sq(r), h);
  const good = over(full, 3);
  const line = ltr(`${w(r)}² × ${w(h)} = ${w(full)} و ${w(full)} ÷ 3 = ${w(good)}`);
  return round(rand, 'حاصل الحساب', `\\dfrac{1}{3} \\times ${w(r)}^2 \\times ${w(h)}`, good, [
    { v: full, why: `${line}: بقي الثلث.` },
    { v: over(times(r, h), 3), why: `${line}: نصف القطر مربّع.` },
  ]);
};

/** From the easiest to the unit's own computations. `from`: where he met it. */
export const LEVELS = [
  { name: 'كسران متساويان', from: '1 متوسط', make: [equal] },
  { name: 'الرابع المتناسب', from: '3 متوسط', make: [fourth] },
  { name: 'الضلع من قطعتيه', from: 'الدرس 1', make: [side] },
  { name: 'القطعة المجهولة', from: 'المهمّة 2', make: [piece] },
  { name: 'خاصية فيثاغورس', from: '3 متوسط', make: [pythagoras] },
  { name: 'حجم الأسطوانة', from: 'المهمّة 3', make: [cylinder] },
  { name: 'حجم المخروط', from: 'المهمّة 3', make: [cone] },
  { name: 'كلّ الحسابات، أسرع', from: 'الوحدة كلّها', make: [equal, fourth, side, piece, pythagoras, cylinder, cone] },
];

export const endless = {
  title: 'سباق الأطوال',
  say: 'الروبوت يجري. اللافتة تطلب حسابًا، وثلاثة أبواب تقترب: وجّه الروبوت نحو الباب الصحيح بالسهمين ← و →.',
  levels: LEVELS.map(({ name, from }) => ({ name, from })),
  /** Right gates needed to leave a level. */
  gates: 5,
  /** A round of level `level` (1-based; past the last one, the last one). */
  round(level, rand = Math.random) {
    const L = LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1];
    return pick(rand, L.make)(rand);
  },
};
