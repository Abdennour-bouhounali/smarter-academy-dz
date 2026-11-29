/**
 * THE TABLETS of lesson `aksiya-talis` — where each rule gets its NAME, after the student forged it (`forges.js`, wave 2;
 * the screen `kit/Tablet.jsx`: `lines` through MathText, `math` as formulas, `notes` as plain text). Only here do the
 * names appear first: « الخاصية العكسية لخاصية طالس », « بالترتيب نفسه » (🔁), « المقارنة المضبوطة », « الجداءين
 * المتصالبين », « عدم التوازي » (🧭). At most two lines and two formulas (defects.md B17); every number is the story's,
 * computed from `math.js` (design §3.1, §3.2 — N1, N2, N6).
 */
import { K1, K2, NUMBERS, SITE, FIELD_RIGHT, over, rounded, tex, times, write } from './math';

const F = SITE.field;
const X2 = NUMBERS.madbuta.X2;
const fr = (a, b) => `\\dfrac{${tex(a)}}{${tex(b)}}`;
/** AQ, the length (Q is 24 m behind A: its signed abscissa is −24). */
const back = write(times('-1', FIELD_RIGHT.AQ));

export const TABLETS = {
  [K1]: {
    icon: '🔁',
    title: 'الخاصية العكسية لخاصية طالس',
    lines: [
      'إذا كانت النقط $O$ ، $A$ ، $C$ والنقط $O$ ، $B$ ، $D$ في استقامية وبالترتيب نفسه، وكانت $\\dfrac{OC}{OA} = \\dfrac{OD}{OB}$ ، فإنّ $(AB) \\parallel (CD)$: هذه الخاصية العكسية لخاصية طالس.',
      'نقارن النسبتين من نقطة التقاطع فقط؛ النسبة الثالثة لا تُثبت التوازي. والترتيب يُقرأ على الشكل.',
    ],
    math: [
      `${fr(F.AM, F.AB)} = ${fr(FIELD_RIGHT.AN, F.AC)} = ${tex(over(F.AM, F.AB))}`,
      `${fr(F.AP, F.AB)} = ${fr(back, F.AC)} \\text{ و } P \\text{ و } Q \\text{ وراء } A`,
    ],
    notes: [],
  },
  [K2]: {
    icon: '🧭',
    title: 'المقارنة المضبوطة وإثبات عدم التوازي',
    lines: [
      'لنحكم، نقارن $\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$ مقارنة مضبوطة: بالجداءين المتصالبين $OC \\times OB$ و $OD \\times OA$، أو بالكسرين مختزلين — لا بقيمتين مدوّرتين.',
      'إذا اختلفت النسبتان فالمستقيمان $(AB)$ و $(CD)$ غير متوازيين: لو توازيا لتساوت النسبتان حسب خاصية طالس.',
    ],
    math: [
      `${fr(X2.OC, X2.OA)} \\approx ${tex(rounded(X2.r1, 1))} \\approx ${fr(X2.OD, X2.OB)}`,
      `${X2.OC} \\times ${X2.OB} = ${X2.cross[0]} \\neq ${X2.cross[1]} = ${X2.OA} \\times ${X2.OD}`,
    ],
    notes: [],
  },
};
