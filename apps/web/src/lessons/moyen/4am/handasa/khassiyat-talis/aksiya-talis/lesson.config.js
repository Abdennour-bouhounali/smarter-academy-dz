/**
 * الدرس 2 من الوحدة 9 — الخاصية العكسية لخاصية طالس وإثبات التوازي (4AM, learning net item `4am.m2.r01`, unit
 * « خاصية طالس »).
 * A v2 lesson since 2026-11-29: the student plays it in the world « الأهرامات » (`lesson.pack.js`, `world/`), built
 * from scratch on the platform's own numbers (docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md); its module pages and its
 * mission player are deleted. The textbook only fixed its الكفاءات (LESSON_DEVELOPMENT_GUIDE §4ter).
 *
 * Every value below is a LITERAL (read by scripts/validate-lessons.mjs).
 */
export const LESSON_BASE_PATH = '/courses/moyen/4am/handasa/aksiya-talis';

export const LESSON_CONFIG = {
  id: 'aksiya-talis',
  kind: 'lesson',
  unit: 'khassiyat-talis',
  unitTitle: 'خاصية طالس',
  sequentialUnlock: true,
  // A v2 lesson (docs/architecture/LESSON_V2.md §2): the student's home is the game world of `lesson.pack.js`. Its module
  // PAGES, the mission player (`studentView`, `mission`) and « مسألة الدرس » (`lessonProblem`) are deleted. The
  // `modules` below stay as DATA: their ids and numbers are how progress is stored (the world's end marks them all,
  // `kit/storyEnd.js`), every report reads them, and their addresses redirect home. Modules 1–2 are the two grounds of
  // the world, one key each (🔁 « حقل النيل », 🧭 « ورشة البنّائين » — world/evidence.js › POINTS gives 🔁 → P2,
  // 🧭 → P1); module 5 is the last ground's mission « طريق الحجارة », which needs the whole lesson.
  title: 'الخاصية العكسية لخاصية طالس وإثبات التوازي',
  description:
    'على ضفاف النيل يغرس التلميذ أوتاد القنوات ويتوقّع ثمّ يرى الحبل: متى يوازي الخطّ الجديد الخطّ القديم، ولماذا يهمّ ترتيب النقط، وكيف يقارن نسبتين مقارنة مضبوطة ليثبت أنّ مستقيمين غير متوازيين.',
  level: 'moyen',
  grade: '4am',
  chapter: 'handasa',
  chapterTitle: 'ميدان الهندسة',
  passingScore: 4,
  masteryThreshold: 0.8,
  emoji: '🪜',
  estimatedDurationMin: 56,
  // the catalogue's TWO learning points (P1, P2), in its own words
  skills: [
    'تطبيق الخاصية العكسية لخاصية طالس للبرهنة على توازي مستقيمين أو إثبات عدم توازيهما',
    'التأكيد والتحقق من شرط استقامية النقط وترتيبها بنفس الترتيب على المستقيمين المتقاطعين',
  ],
  teachingScope: {
    include: [
      'الخاصية العكسية لخاصية طالس: نسبتان متساويتان من نقطة التقاطع والنقط بالترتيب نفسه، في الوضعيتين',
      'الترتيب: نسبتان متساويتان لا تكفيان إذا كانت نقطة واحدة من الجهة الأخرى لنقطة التقاطع',
      'النسبة الثالثة لا تُثبت التوازي',
      'المقارنة المضبوطة بالجداءين المتصالبين، وإثبات عدم التوازي؛ القيم المدوّرة لا تكفي',
    ],
    exclude: [
      'حساب الأطوال بخاصية طالس (الدرس 1، يُستعمل هنا كمكتسب)',
      'تقسيم قطعة مستقيم وإنشاء الأطوال (الدرس 3)',
      'الوضعية الإدماجية للوحدة (أدمج تعلّماتي)',
    ],
  },
  knowledgeMap: true,
  // The lesson's progressive map is the world's « خريطة المعارف »: the `KNOWLEDGE_GRAPH` of the knowledge its pack declares
  // (`lesson.pack.js › knowledge`) — the only one; its home mounts no other (LESSON_V2.md §2).
  knowledgeMapMode: 'progressive',
  // what the lesson stands on (concept ids, data): two equal fractions (the cross product), the order of aligned points,
  // Thalès (lesson 1), the midpoint line and Pythagoras (earlier years)
  priorKnowledge: ['tasawi-kasrayn', 'tartib-nuqat', 'talis-mubashira', 'mustaqim-muntasafayn', 'fithaghuras'],
  resources: [
    // DATA only (exported to the DB; `sourceElementIds` are read by scripts/check-textbook-coverage.mjs): the field of the
    // world (module 1) is where the textbook's activity 2 lands — new lines judged parallel or not, one with the order
    // inverted. The old module page's lab `parallel-level` was deleted with it (nothing mounted it any more); the
    // lesson's instrument in « مختبري » is `rope-cross` (lessonlab/registry.js).
    {
      kind: 'situation',
      code: 'haql-nil',
      module: 1,
      title: 'حقل النيل — قناتان جديدتان',
      learningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      sourceElementIds: ['act-2'],
    },
    // Modules 5–7 — the « مسائل »: platform additions (their pages and content/problems.js are deleted since the v2 —
    // data here), never evidence of mastery.
    {
      kind: 'situation',
      code: 'masala-1',
      module: 5,
      title: 'مسألة الدرس — طريق الحجارة',
      learningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
    },
    {
      kind: 'situation',
      code: 'masala-2',
      module: 6,
      title: 'مسألة 2',
      learningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
    },
    {
      kind: 'situation',
      code: 'masala-3',
      module: 7,
      title: 'مسألة 3',
      learningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
    },
  ],
  // DATA: the numbers progress is stored by (ids, numbers, slugs and stages unchanged). The titles name what each number
  // stands for in the world.
  modules: [
    {
      id: '00',
      number: 0,
      slug: 'astaidd',
      path: `${LESSON_BASE_PATH}/astaidd`,
      title: 'أستعدّ',
      desc: 'ما يلزم قبل الدرس، تقيسه « عُدّة الانطلاق ».',
      stage: 'prerequisite_check',
      color: 'teal',
      style: 'diagnostic',
      estimatedMin: 5,
      difficulty: 1,
      actionText: 'أتحقّق من مكتسباتي',
    },
    {
      id: '01',
      number: 1,
      slug: 'nashat',
      path: `${LESSON_BASE_PATH}/nashat`,
      title: 'حقل النيل',
      desc: 'قناة جديدة توازي القديمة أم لا؟ الوتد يُغرس، والحبل يجيب.',
      stage: 'trigger',
      teachesLearningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      color: 'indigo',
      style: 'featured',
      estimatedMin: 13,
      difficulty: 1,
      actionText: 'أدخل الحقل',
    },
    {
      id: '02',
      number: 2,
      slug: 'maarif',
      path: `${LESSON_BASE_PATH}/maarif`,
      title: 'ورشة البنّائين',
      desc: 'مساران متقاربان: مقارنة لا تخدعها القيم المدوّرة.',
      stage: 'discovery',
      teachesLearningPointIds: ['4am_aksiya-talis_P1'],
      color: 'violet',
      style: 'featured',
      estimatedMin: 10,
      difficulty: 2,
      actionText: 'أدخل الورشة',
    },
    {
      id: '03',
      number: 3,
      slug: 'taraiq',
      path: `${LESSON_BASE_PATH}/taraiq`,
      title: 'البرهان المكتوب',
      desc: 'إثبات التوازي أو عدمه، سطرًا سطرًا.',
      stage: 'formalization',
      teachesLearningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      color: 'emerald',
      style: 'featured',
      estimatedMin: 9,
      difficulty: 2,
      actionText: 'أكتب البرهان',
    },
    {
      id: '04',
      number: 4,
      slug: 'awazzif',
      path: `${LESSON_BASE_PATH}/awazzif`,
      title: 'أوظّف تعلّماتي',
      desc: 'تمارين تُحسب عند إتمام الدرس.',
      stage: 'practice_lab',
      teachesLearningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 13,
      difficulty: 2,
      actionText: 'أتدرّب',
    },
    // The « مسائل » (track: 'problem'): they count in completion, never in mastery; the story's end completes them.
    {
      id: '05',
      number: 5,
      slug: 'masala-1',
      path: `${LESSON_BASE_PATH}/masala-1`,
      title: 'مسألة الدرس',
      desc: 'المهمّة الأخيرة: تحتاج الدرس كلّه.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'أحلّ المسألة',
    },
    {
      id: '06',
      number: 6,
      slug: 'masala-2',
      path: `${LESSON_BASE_PATH}/masala-2`,
      title: 'مسألة 2',
      desc: 'وضعية تُحسب عند إتمام الدرس.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'أحلّ المسألة',
    },
    {
      id: '07',
      number: 7,
      slug: 'masala-3',
      path: `${LESSON_BASE_PATH}/masala-3`,
      title: 'مسألة 3',
      desc: 'وضعية أخرى تُحسب عند إتمام الدرس.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['4am_aksiya-talis_P1', '4am_aksiya-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'أحلّ المسألة',
    },
    {
      id: '08',
      number: 8,
      slug: 'itqan',
      path: `${LESSON_BASE_PATH}/itqan`,
      title: 'التقويم',
      desc: 'تقويم الكفاءتين: أسئلة على منوال الامتحان.',
      stage: 'evaluation',
      color: 'slate',
      style: 'boss',
      estimatedMin: 6,
      difficulty: 2,
      actionText: 'أدخل التقويم',
    },
  ],
};
