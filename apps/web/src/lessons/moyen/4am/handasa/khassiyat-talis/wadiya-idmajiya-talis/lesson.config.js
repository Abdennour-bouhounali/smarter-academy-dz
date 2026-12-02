/**
 * أدمج تعلّماتي — الوحدة 9 « خاصية طالس » (kind: synthesis), the LAST lesson of the unit.
 * A v2 lesson since 2026-11-28, and NOT a lesson of keys (docs/reports/INTEGRATION_LESSON_PLAN.md, design
 * docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md): the student plays it on « جزيرة المهمّات » before the Nile
 * (`lesson.pack.js`, `world/`, `missions/`) — four situations of the platform's own (a height by shadows, a crossing and
 * its equation, a cylinder in a cone, one object and four tools), a sheet of its bank in exam form, the unit's recap and
 * its bank as training exams. Its module pages, its mission player and its knowledge map are deleted; `modules` stay as
 * DATA (progress is stored by their numbers: the world marks them all when the missions are done, kit/storyEnd.js).
 *
 * Every value below is a LITERAL (read by scripts/validate-lessons.mjs).
 */
export const LESSON_BASE_PATH = '/courses/moyen/4am/handasa/wadiya-idmajiya-talis';

export const LESSON_CONFIG = {
  id: 'wadiya-idmajiya-talis',
  kind: 'synthesis',
  unit: 'khassiyat-talis',
  unitTitle: 'خاصية طالس',
  sequentialUnlock: true,
  title: 'أدمج تعلّماتي — ترييض وضعيات هندسية مركبة بتوظيف خاصية طالس',
  description:
    'أربع وضعيات إدماجية بالورقة والقلم والشكل يرسم ما يكتبه التلميذ: ارتفاع مئذنة بظلّين، أنبوب فوق قناة ومعادلته، أسطوانة داخل مخروط وحجمها، طاولة كيّ وأدوات الوحدة الأربع — ثم وضعية من تمارين الوحدة في ورقة امتحان.',
  level: 'moyen',
  grade: '4am',
  chapter: 'handasa',
  chapterTitle: 'ميدان الهندسة',
  passingScore: 4,
  masteryThreshold: 0.8,
  emoji: '🕌',
  estimatedDurationMin: 31,
  textbookRef: { unit: 9, pages: '103, 112' },
  skills: [
    'تجنيد خاصية طالس وعكسيتها لحل وضعيات واقعية مركبة: ارتفاع مئذنة بطريقة الظل، عرض نهر',
    'ربط المجسّمات (المخروط والأسطوانة) بمقطعها المحوري، وصياغة معادلة لحساب بُعد ثم حجم',
    'اختيار استراتيجية الحل وتنفيذها والتحقّق من ملاءمة النتيجة للواقع',
  ],
  teachingScope: {
    include: [
      'أربع وضعيات إدماجية تجنّد دروس الوحدة الثلاثة (خاصية طالس، عكسيتها، الإنشاءات)',
      'وضعية من تمارين الوحدة في ورقة امتحان',
    ],
    exclude: ['أي مفهوم جديد', 'حجم المخروط وحساب القيمة العظمى لحجم الأسطوانة'],
  },
  // no knowledge map of its own: the unit's rules are shown by the island's recap, from the worlds of its lessons
  knowledgeMap: false,
  priorKnowledge: ['talis-mubashira', 'talis-aksiya', 'rabi-mutanasib', 'maqta-mihwari', 'hajm-ustuwana', 'muadala-ula'],
  // DATA only since the v2 (exported to the DB; no page of this lesson mounts these labs any more)
  resources: [
    {
      kind: 'situation',
      code: 'situation-ustuwana-makhrut',
      module: 7,
      title: 'وضعية: أسطوانة داخل مخروط',
      learningPointIds: ['4am_wadiya-idmajiya-talis_P2', '4am_wadiya-idmajiya-talis_P3'],
      sourceElementIds: ['situation'],
    },
    {
      kind: 'manipulation',
      code: 'shadow-world-midhana',
      type: 'shadow-world',
      module: 7,
      level: 'beginner',
      title: 'الشمس والظلال وارتفاع المئذنة',
      objective: 'ترييض وضعية بمثلثين في وضعية طالس وحل معادلة لإيجاد طول غير مباشر',
      autonomy:
        'عالم كامل بدل سكّة واحدة: التلميذ يحرّك الشمس، يقيس الظلال، يتوقّع ظلّ ما يُنصب، ويكتب قاعدته بنفسه فيختبرها العالم على كل الأشياء',
      experience: { type: 'textbook', reason: '', theme: 'minaret' },
      learningPointIds: ['4am_wadiya-idmajiya-talis_P1'],
      sourceElementIds: ['challenge'],
    },
    {
      kind: 'manipulation',
      code: 'cone-cylinder-wadiya',
      type: 'cone-cylinder',
      module: 7,
      level: 'advanced',
      title: 'أسطوانة داخل مخروط',
      objective: 'ترييض وضعية بمثلثين في وضعية طالس وحل معادلة لإيجاد طول غير مباشر',
      autonomy:
        'بعدان تمسكهما اليد بدل بُعد واحد (طول الأسطوانة ونصف قطرها)، والمخروط يرفض كل أسطوانة تخرقه: التلميذ يبحث بنفسه عن الأسطوانات المحاطة',
      experience: { type: 'textbook', reason: '', theme: 'cornet' },
      learningPointIds: ['4am_wadiya-idmajiya-talis_P2', '4am_wadiya-idmajiya-talis_P3'],
      sourceElementIds: ['situation'],
    },
    // Modules 1–4 — the four missions of the island (`missions/`), the platform's own situations
    { kind: 'situation', code: 'wadiya-1', module: 1, title: 'المهمّة 1 — ظلّ المئذنة', learningPointIds: ['4am_wadiya-idmajiya-talis_P1', '4am_wadiya-idmajiya-talis_P3'] },
    { kind: 'situation', code: 'wadiya-2', module: 2, title: 'المهمّة 2 — أنبوب فوق القناة', learningPointIds: ['4am_wadiya-idmajiya-talis_P1', '4am_wadiya-idmajiya-talis_P3'] },
    { kind: 'situation', code: 'wadiya-3', module: 3, title: 'المهمّة 3 — الكعكة تحت الغطاء', learningPointIds: ['4am_wadiya-idmajiya-talis_P2', '4am_wadiya-idmajiya-talis_P3'] },
    { kind: 'situation', code: 'wadiya-4', module: 4, title: 'المهمّة 4 — طاولة الكيّ', learningPointIds: ['4am_wadiya-idmajiya-talis_P1', '4am_wadiya-idmajiya-talis_P3'] },
  ],
  // DATA: the numbers progress is stored by (ids, numbers, slugs and stages unchanged). The titles name what each
  // number stands for on the island; every module is marked when the missions are done.
  // `estimatedMin` is a module's share of the lesson on the platform, on the model's scale (`wadiya-idmajiya-aadad`):
  // 28 min for modules 0, 7 and 8 (the catalogue declares 31), 74 in all (the cap is 90). The missions' own times on
  // their cards (20, 25, 25, 30 — `missions/*.js › minutes`) are the exam clock of a situation on paper, spread over
  // several class hours (`board/memo.js`): mission data, not these numbers.
  modules: [
    { id: '00', number: 0, slug: 'astaidd', path: `${LESSON_BASE_PATH}/astaidd`,
      title: 'أستعدّ', desc: 'ما يحتاجه التلميذ من دروس الوحدة الثلاثة قبل الوضعيات.',
      stage: 'prerequisite_check', color: 'teal', style: 'diagnostic', estimatedMin: 6, difficulty: 1, actionText: 'أتحقّق من مكتسباتي' },
    { id: '01', number: 1, slug: 'wadiya-1', path: `${LESSON_BASE_PATH}/wadiya-1`,
      title: 'المهمّة 1 — ظلّ المئذنة', desc: 'ارتفاع مئذنة بظلّين وعصا، والتحقّق من ملاءمة النتيجة.',
      stage: 'practice_lab', track: 'problem', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P1'],
      color: 'sky', style: 'featured', estimatedMin: 8, difficulty: 3, actionText: 'أحلّ الوضعية' },
    { id: '02', number: 2, slug: 'wadiya-2', path: `${LESSON_BASE_PATH}/wadiya-2`,
      title: 'المهمّة 2 — أنبوب فوق القناة', desc: 'وضعية بثلاثة أسئلة: خطّة الحلّ، معادلة، ثم عرض القناة.',
      stage: 'practice_lab', track: 'problem', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P1'],
      color: 'indigo', style: 'featured', estimatedMin: 8, difficulty: 3, actionText: 'أحلّ الوضعية' },
    { id: '03', number: 3, slug: 'wadiya-3', path: `${LESSON_BASE_PATH}/wadiya-3`,
      title: 'المهمّة 3 — الكعكة تحت الغطاء', desc: 'مجسّمان أحدهما داخل الآخر: المقطع الذي يُظهر وضعية طالس، ثم الحجم.',
      stage: 'practice_lab', track: 'problem', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P2', '4am_wadiya-idmajiya-talis_P3'],
      color: 'emerald', style: 'featured', estimatedMin: 8, difficulty: 3, actionText: 'أحلّ الوضعية' },
    { id: '04', number: 4, slug: 'wadiya-4', path: `${LESSON_BASE_PATH}/wadiya-4`,
      title: 'المهمّة 4 — طاولة الكيّ', desc: 'شيء واحد وأربعة أسئلة: لكلّ سؤال أداته من أدوات الوحدة.',
      stage: 'practice_lab', track: 'problem', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P1', '4am_wadiya-idmajiya-talis_P3'],
      color: 'amber', style: 'featured', estimatedMin: 9, difficulty: 3, actionText: 'أحلّ الوضعية' },
    { id: '05', number: 5, slug: 'wadiya-5', path: `${LESSON_BASE_PATH}/wadiya-5`,
      title: 'المهمّة 5 — وضعية من الامتحان', desc: 'وضعية إدماجية من تمارين الوحدة، في ورقة امتحان.',
      stage: 'practice_lab', track: 'problem', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P1'],
      color: 'rose', style: 'featured', estimatedMin: 7, difficulty: 3, actionText: 'أحلّ الوضعية' },
    { id: '06', number: 6, slug: 'wadiya-6', path: `${LESSON_BASE_PATH}/wadiya-6`,
      title: 'الامتحان الأبيض', desc: 'تمارين الوحدة كما تأتي في الامتحان، في خمسة مستويات.',
      stage: 'practice_lab', track: 'problem', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P1'],
      color: 'violet', style: 'featured', estimatedMin: 6, difficulty: 3, actionText: 'أحلّ الوضعية' },
    { id: '07', number: 7, slug: 'al-wadiya', path: `${LESSON_BASE_PATH}/al-wadiya`,
      title: 'ملخّص الوحدة', desc: 'قواعد دروس الوحدة الثلاثة، كما صاغها التلميذ في عوالمها.',
      stage: 'practice_lab', teachesLearningPointIds: ['4am_wadiya-idmajiya-talis_P1', '4am_wadiya-idmajiya-talis_P2', '4am_wadiya-idmajiya-talis_P3'],
      color: 'amber', style: 'featured', estimatedMin: 10, difficulty: 3, actionText: 'أقرأ الوضعية' },
    { id: '08', number: 8, slug: 'itqan', path: `${LESSON_BASE_PATH}/itqan`,
      title: 'التقويم', desc: 'المهمّات الأربع منجزة ووضعية الامتحان محلولة.',
      stage: 'evaluation', color: 'slate', style: 'boss', estimatedMin: 12, difficulty: 4, actionText: 'أحلّ' },
  ],
};
