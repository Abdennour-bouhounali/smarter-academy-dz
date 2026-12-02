/**
 * الدرس 3 من الوحدة 9 — إنشاءات هندسية وتطبيقات خاصية طالس (4AM, learning net item `4am.m2.r01`, unit « خاصية طالس »).
 * A v2 lesson since 2026-11-29: the student plays it in the world « الأهرامات » (`lesson.pack.js`, `world/`), built
 * from scratch on the platform's own numbers (docs/reports/UNIT9_L3_INSHAAT_TALIS_DESIGN.md); its module pages and its
 * mission player are deleted. The textbook only fixed its الكفاءات (LESSON_DEVELOPMENT_GUIDE §4ter).
 *
 * Every value below is a LITERAL (read by scripts/validate-lessons.mjs).
 */
export const LESSON_BASE_PATH = '/courses/moyen/4am/handasa/inshaat-talis';

export const LESSON_CONFIG = {
  id: 'inshaat-talis',
  kind: 'lesson',
  unit: 'khassiyat-talis',
  unitTitle: 'خاصية طالس',
  sequentialUnlock: true,
  // A v2 lesson (docs/architecture/LESSON_V2.md §2): the student's home is the game world of `lesson.pack.js`. Its module
  // PAGES, the mission player (`studentView`, `mission`) and « مسألة الدرس » (`lessonProblem`) are deleted. The
  // `modules` below stay as DATA: their ids and numbers are how progress is stored (the world's end marks them all,
  // `kit/storyEnd.js`), every report reads them, and their addresses redirect home. Modules 1–3 are the three keys of
  // the world, one each (🪢 P1, ⚖️ P1, 📏 P2 — world/evidence.js › POINTS); module 4 is the last ground's mission,
  // which needs the whole lesson.
  title: 'إنشاءات هندسية وتطبيقات خاصية طالس (تقسيم قطعة مستقيم)',
  description:
    'على ضفاف النيل يغرس التلميذ أوتاد البنّائين بالحبل والمدوّر والكوس، دون أن يقيس الطول المطلوب: يتوقّع ثمّ يرى أين تقع العلامة، ويبرّر كلّ إنشاء بخاصية طالس.',
  level: 'moyen',
  grade: '4am',
  chapter: 'handasa',
  chapterTitle: 'ميدان الهندسة',
  passingScore: 4,
  masteryThreshold: 0.8,
  emoji: '🧭',
  estimatedDurationMin: 45,
  // the catalogue's TWO learning points (P1, P2), in its own words
  skills: [
    'تقسيم قطعة مستقيم إلى عدد من القطع المتقايسة أو بنسبة معطاة باستعمال المسطرة غير المدرجة والمدور فقط',
    'إنشاء قطعة مستقيم طولها معلوم كنسبة غير ناطقة أو كسرية وتبرير الإنشاء هندسياً',
  ],
  teachingScope: {
    include: [
      'تقسيم قطعة إلى قطع متقايسة بنصف مستقيم مساعد وخطوات متساوية وموازيات، وتبريره بخاصية طالس',
      'النقطة التي تقسم قطعة بنسبة معلومة، بين طرفيها وخارجهما، بموازيين يشملان الطرفين',
      'إنشاء طول معلوم بالرابع المتناسب، وطول غير ناطق وترًا لمثلّث قائم',
    ],
    exclude: [
      'اكتشاف خاصية طالس وحساب الأطوال (الدرس 1)',
      'الخاصية العكسية وإثبات التوازي (الدرس 2)',
      'قياس الأطوال بالمسطرة المدرّجة',
    ],
  },
  knowledgeMap: true,
  // The lesson's progressive map is the world's « خريطة المعارف »: the `KNOWLEDGE_GRAPH` of the knowledge its pack declares
  // (`lesson.pack.js › knowledge`) — the only one; its home mounts no other (LESSON_V2.md §2).
  knowledgeMapMode: 'progressive',
  // what the lesson stands on (concept ids, data): drawing a parallel, equal segments by the compass, a proportion,
  // Thalès (lessons 1–2), the 3AM proportional lengths, Pythagoras
  priorKnowledge: [
    'insha-muwazi',
    'qitaa-mutaqayisa',
    'kitabat-tanasub',
    'talis-nisab',
    'talis-aksiya',
    'mustaqim-muntasafayn',
    'fithaghuris',
  ],
  resources: [
    // DATA only (exported to the DB; `sourceElementIds` are read by scripts/check-textbook-coverage.mjs): the
    // `segment-divider` lab below was the old module page's instrument; no page of this lesson mounts it any more.
    {
      kind: 'manipulation',
      code: 'segment-divider-tifo-3',
      type: 'segment-divider',
      module: 1,
      level: 'beginner',
      title: 'ثلاث قطع متقايسة دون قياس',
      objective:
        'تقسيم قطعة مستقيم بالمسطرة غير المدرّجة والمدور: قطع متقايسة على مستقيم مساعد وموازيات، وخاصية طالس تبرّر التقسيم',
      autonomy: '',
      experience: { type: 'platform_context', reason: 'platform_designed_entry', theme: 'tifo' },
      learningPointIds: ['4am_inshaat-talis_P1'],
      sourceElementIds: ['method-divide'],
    },
    {
      kind: 'manipulation',
      code: 'segment-divider-ratio-3-2',
      type: 'segment-divider',
      module: 1,
      level: 'advanced',
      title: 'نقطة تقسم قطعة بنسبة معلومة',
      objective:
        'تقسيم قطعة مستقيم بالمسطرة غير المدرّجة والمدور: قطع متقايسة على مستقيم مساعد وموازيات، وخاصية طالس تبرّر التقسيم',
      autonomy:
        'مستقيمان متوازيان يدرّجهما التلميذ بنفسه من الجهتين: يختار عدد العلامات على كل مستقيم وجهتها، ويبحث عن نقطتين من (AB) تحقّقان النسبة — داخل [AB] وخارجها',
      experience: {
        type: 'platform_adaptation',
        reason: 'improved_interactivity_and_age_appropriateness',
        theme: 'tifo',
      },
      learningPointIds: ['4am_inshaat-talis_P1', '4am_inshaat-talis_P2'],
      sourceElementIds: ['method-ratio-point'],
    },
    // Modules 4–6 — the « مسائل »: platform additions (their pages and content/problems.js are deleted since the v2 —
    // data here), never evidence of mastery.
    {
      kind: 'situation',
      code: 'masala-1',
      module: 4,
      title: 'مسألة الدرس — الحقل الجديد',
      learningPointIds: ['4am_inshaat-talis_P1', '4am_inshaat-talis_P2'],
    },
    { kind: 'situation', code: 'masala-2', module: 5, title: 'مسألة 2', learningPointIds: ['4am_inshaat-talis_P1'] },
    {
      kind: 'situation',
      code: 'masala-3',
      module: 6,
      title: 'مسألة 3',
      learningPointIds: ['4am_inshaat-talis_P1', '4am_inshaat-talis_P2'],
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
      slug: 'lafita',
      path: `${LESSON_BASE_PATH}/lafita`,
      title: 'حقل العائلات',
      desc: 'قطعة تُقسم إلى قطع متساوية لا تنتهي عند عقدة من الحبل.',
      stage: 'trigger',
      teachesLearningPointIds: ['4am_inshaat-talis_P1'],
      color: 'indigo',
      style: 'featured',
      estimatedMin: 13,
      difficulty: 2,
      actionText: 'أدخل الحقل',
    },
    {
      id: '02',
      number: 2,
      slug: 'taraiq',
      path: `${LESSON_BASE_PATH}/taraiq`,
      title: 'ضفّة النهر',
      desc: 'نقطة تُعيَّن بنسبة جزأين، بين الطرفين أو خارجهما.',
      stage: 'discovery',
      teachesLearningPointIds: ['4am_inshaat-talis_P1'],
      color: 'emerald',
      style: 'featured',
      estimatedMin: 12,
      difficulty: 3,
      actionText: 'أعيّن النقطة',
    },
    {
      id: '03',
      number: 3,
      slug: 'awazzif',
      path: `${LESSON_BASE_PATH}/awazzif`,
      title: 'الهضبة',
      desc: 'طول معلوم يُنشأ دون قياس، ولو لم تعطه عقدة.',
      stage: 'practice_lab',
      teachesLearningPointIds: ['4am_inshaat-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 10,
      difficulty: 3,
      actionText: 'أنشئ',
    },
    // The « مسائل » (track: 'problem'): they count in completion, never in mastery; the story's end completes them.
    {
      id: '04',
      number: 4,
      slug: 'masala-1',
      path: `${LESSON_BASE_PATH}/masala-1`,
      title: 'مسألة الدرس',
      desc: 'المهمّة الأخيرة: تحتاج الدرس كلّه.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['4am_inshaat-talis_P1', '4am_inshaat-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'أحلّ المسألة',
    },
    {
      id: '05',
      number: 5,
      slug: 'masala-2',
      path: `${LESSON_BASE_PATH}/masala-2`,
      title: 'مسألة 2',
      desc: 'وضعية تُحسب عند إتمام الدرس.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['4am_inshaat-talis_P1'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'أحلّ المسألة',
    },
    {
      id: '06',
      number: 6,
      slug: 'masala-3',
      path: `${LESSON_BASE_PATH}/masala-3`,
      title: 'مسألة 3',
      desc: 'وضعية أخرى تُحسب عند إتمام الدرس.',
      stage: 'practice_lab',
      track: 'problem',
      teachesLearningPointIds: ['4am_inshaat-talis_P1', '4am_inshaat-talis_P2'],
      color: 'amber',
      style: 'featured',
      estimatedMin: 8,
      difficulty: 3,
      actionText: 'أحلّ المسألة',
    },
    {
      id: '07',
      number: 7,
      slug: 'itqan',
      path: `${LESSON_BASE_PATH}/itqan`,
      title: 'التقويم',
      desc: 'تقويم الكفاءتين: أسئلة على منوال الامتحان.',
      stage: 'evaluation',
      color: 'slate',
      style: 'boss',
      estimatedMin: 6,
      difficulty: 3,
      actionText: 'أدخل التقويم',
    },
  ],
};
