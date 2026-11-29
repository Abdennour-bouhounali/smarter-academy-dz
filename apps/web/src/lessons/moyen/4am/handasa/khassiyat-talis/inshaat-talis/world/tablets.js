/**
 * THE TABLETS of lesson `inshaat-talis` — where each rule gets its NAME, after the student forged it (`forges.js`; the
 * screen `kit/Tablet.jsx`: `lines` through MathText, `math` as formulas, `notes` as plain text). Only here do the names
 * appear first: « متقايسة » (🪢), « جهتان مختلفتان », « الجهة نفسها », « الحدّ الأصغر » (⚖️), b × c / a (📏). Design
 * §4.1–§4.3, every line under 150 characters (N18) — ⚖️ and 📏 shortened 2026-11-29: on the board's naming card they
 * overflowed the card (the board walk), and ⚖️'s fractions in its lines are text-size; a tablet is at most two lines and two formulas (four lines in all —
 * defects.md B17: ⚖️'s note « هي فراشة الدرس الأوّل » closes its first line). Every number is computed from `math.js`
 * and checked in story.test.js.
 */
import { GIVENS, K1, K2, K3, NUMBERS, lenTex, tex, toWhole } from './math';

const F = GIVENS.field;
const RV = GIVENS.river;
const T = GIVENS.fourth;
const TN = NUMBERS.tul;
const fr = (p, q) => `\\dfrac{${p}}{${q}}`;

export const TABLETS = {
  [K1]: {
    icon: '🪢',
    title: 'تقسيم قطعة إلى قطع متقايسة',
    lines: [
      'على نصف مستقيم مساعد $n$ قطع متقايسة بأيّ فتحة؛ نصل العلامة الأخيرة $P_n$ بـ $B$، ومن الأخرى موازيات لـ $(P_nB)$.',
      'في المثلّث $AP_nB$ تعطي خاصية طالس $\\dfrac{AM_k}{AB} = \\dfrac{k}{n}$. ‹متساوية› و‹متقايسة› كلمتان لمعنى واحد.',
    ],
    math: [
      `\\dfrac{AM_2}{AB} = ${fr(2, F.n)}`,
      `AM_2 = ${fr(2, F.n)} \\times ${F.AB} = ${tex(NUMBERS.taqsim.R1.right[1])}`,
    ],
    notes: [],
  },
  [K2]: {
    icon: '⚖️',
    title: 'نقطة تقسم قطعة بنسبة معلومة',
    lines: [
      'لـ $\\tfrac{MA}{MB} = \\tfrac{p}{q}$: بفتحة واحدة، $p$ علامة على موازٍ من $A$ و $q$ على موازٍ من $B$؛ نصل آخر علامتين.',
      'جهتان مختلفتان: $M$ بين $A$ و $B$، $\\tfrac{AM}{AB} = \\tfrac{p}{p+q}$. الجهة نفسها: $M$ خارج $[AB]$، من جهة الحدّ الأصغر.',
    ],
    math: [
      `\\dfrac{MA}{MB} = ${fr(RV.M.p, RV.M.q)} \\Rightarrow \\dfrac{AM}{AB} = ${tex(toWhole(RV.M))}`,
      `\\dfrac{NA}{NB} = ${fr(RV.N.p, RV.N.q)} \\Rightarrow \\dfrac{AN}{AB} = ${fr(RV.N.p, RV.N.p - RV.N.q)}`,
    ],
    notes: [],
  },
  [K3]: {
    icon: '📏',
    title: 'إنشاء قطعة طولها معلوم',
    lines: [
      'على $[Ox)$ $OC = a$ و $OD = b$، وعلى $[Oy)$ $OE = c$: الموازي لـ $(CE)$ من $D$ يعيّن $F$، و $x = OF = \\dfrac{b \\times c}{a}$.',
      `طول لا تعطيه عقدة ($${lenTex(TN.R4.c)}$) يُرسم وترًا لمثلّث قائم ضلعاه $${T.R4.legs[0]}$ و $${T.R4.legs[1]}$.`,
    ],
    math: [`${fr(T.R1.a, T.R1.b)} = ${fr(T.R1.c, 'x')} \\Rightarrow x = ${tex(TN.R1.x)}`, `OF = ${lenTex(TN.R4.x)}`],
    notes: [],
  },
};
