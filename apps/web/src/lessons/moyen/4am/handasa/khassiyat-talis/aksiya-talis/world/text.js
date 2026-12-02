/**
 * The sentences of lesson `aksiya-talis`:
 *   TEXT        what the kit's screens show — the names of the practice levels, the summary node;
 *   STORY_TEXT  the story's words over the world's (`story.text`, the shared contract § 5: `objective[stepId]`, `fact`
 *               — one vocabulary, under · on · over —, `prompt: { plant, drop }`) — design §2.5.
 * No sentence played before a seal says its key's rule or name (`story.test.js` reads every one); none says « wrong »;
 * none writes the size of a gap (gate P1).
 */
import { WORLD_TEXT } from '../../../../../../common/gameworld/nilePyramids/strings';
import { K1, K2 } from './math';

export const TEXT = {
  /**
   * One name per level of the practice ladder, by node — a place of the river or what its buoys ask, never a key's
   * name nor its rule (`practice.js › PRACTICE_NODES`; `text.test.js` reads the two together).
   */
  levels: {
    [K1]: ['رحلة: من الحقل إلى الساحة', 'رحلة: أوتاد أبعد'],
    [K2]: ['رحلة: من الساحة إلى الهضبة', 'رحلة: أعداد أكبر'],
    exam: ['رحلة: مراجعة شاملة', 'رحلة: إيقاع الامتحان'],
  },
  /** The real-world worlds of the lesson's cases: none. */
  worlds: {},
  /** The summary node of the practice hub. */
  summary: {
    icon: '🏆',
    title: 'تحدّي الامتحان',
    text: 'أسئلة من المفتاحين معًا، بإيقاع أسرع: مراجعة ما قبل الامتحان.',
  },
  busy: '',
};

/** The instruction of a planting slide (two sentences, N10): the canal's first end, the line, the two ways, the act. */
const plant = (what, first, line, V, more = '') =>
  `${what} تجري من $${first}$ إلى وتد تغرسه على $${line}$، نحو الضفّة أو وراء $${V}$${more}. خذ الحبل عند $${V}$، امشِ بالسهمين إلى العقدة التي تحسبها، ثمّ اضغط « اغرس الوتد هنا ».`;
/** The instruction of a measuring slide to a stake. */
const measure = (from, where, stake, more = '', fromWord = '') =>
  `قِس بالحبل من ${fromWord}$${from}$ ${where} حتّى الوتد $${stake}$: اضغط E عند $${from}$، ثمّ اضغط السهمين حتّى يبلغ الحبل $${stake}$${more}.`;

/** The facts of the carried rope, for one reference line (`ref`) and what runs beside it (`runs`). */
const facts = (ref, on, under, over) => ({
  on: `الحبل المنقول يبلغ ${ref} تمامًا: ${on}`,
  under: `الحبل المنقول يقف قبل ${ref}: ${under}`,
  over: `الحبل المنقول يتجاوز ${ref}: ${over}`,
});
const CANAL1 = facts(
  'الضفّة',
  'القناة على بُعد واحد منها عند طرفيها.',
  'القناة تبتعد عنها عند وتدك.',
  'القناة تقترب منها عند وتدك.',
);
const CANAL2 = facts(
  'القناة الأولى',
  'القناتان على بُعد واحد عند الطرفين.',
  'القناة الثانية تبتعد عنها عند وتدك.',
  'القناة الثانية تقترب منها عند وتدك.',
);
const TRACK = facts(
  'المسار القديم',
  'المساران على بُعد واحد عند الطرفين.',
  'المساران يتباعدان من جهة طريق النهر.',
  'المساران يقتربان من جهة طريق النهر.',
);
const ROAD = facts(
  'الطريق القديم',
  'البنّاؤون يرصفون الطريق الجديد.',
  'الطريقان يتباعدان بعد الوتد.',
  'الطريقان يقتربان بعد الوتد.',
);

export const STORY_TEXT = {
  /** This lesson's own title and end (gate B: the world's were lesson 1's story and a builder's note). */
  subtitle: 'ثلاثة مراسٍ على النيل: قنوات ومسارات يجب أن تتوازى. تغرس الأوتاد، والحبل يحكم، ثمّ تبرهن أنت.',
  end: { text: 'القنوات والمسارات متوازية، وبرهنتَ ذلك بالأعداد دون أن تمدّها.' },
  /** The whole instruction of each step, by its id (the shared contract § 5; it stays on screen — defects.md B14). */
  objective: {
    measureAM: measure('A', 'على $[AB]$', 'M', '، واتركه هناك: هذا وتد الفلّاحين'),
    plantN: plant('القناة', 'M', '(AC)', 'A'),
    measureAP: measure('A', 'على $(AB)$ وراء $A$، في الحقول الخلفيّة،', 'P', '، واتركه هناك'),
    plantQ: plant('القناة الثانية', 'P', '(AC)', 'A', '، على بُعد واحد من القناة الأولى'),
    [`forge:${K1}`]: WORLD_TEXT.stage.objective.forge,
    measureOC: measure('O', 'على طريق المقلع', 'C', '، واتركه هناك', 'البئر '),
    measureOD: measure('O', 'على طريق النهر', 'D', ': عنده ينقل البنّاؤون الحبل من $C$ إلى المسار القديم', 'البئر '),
    plantD2:
      "المسار الجديد يجري من $C$ إلى وتد $D'$ تغرسه على طريق النهر، بجانب المسار القديم. خذ الحبل عند البئر $O$، امشِ بالسهمين إلى العقدة التي تحسبها، ثمّ اضغط « اغرس الوتد هنا ».",
    [`forge:${K2}`]: WORLD_TEXT.stage.objective.forge,
    mission: 'افتح بطاقة المهمّة عند البئر $O$: من البوّابة $C$، أيّ الأوتاد الثلاثة يعطي طريقًا يوازي $(AB)$؟',
  },
  /** The two acts while he holds the rope on a planting slide (C4): the judged one, and the one that judges nothing. */
  prompt: { plant: 'اغرس الوتد هنا', drop: 'ضع الحبل' },
  /** The carried rope's facts: by step (the line it is laid to), the field's first canal for all; and the water. */
  fact: {
    ...CANAL1,
    water: 'هنا الماء: لا يمشي فيه الحبل.',
    plantN: CANAL1,
    plantQ: CANAL2,
    measureOD: TRACK,
    plantD2: TRACK,
    mission: ROAD,
  },
};
