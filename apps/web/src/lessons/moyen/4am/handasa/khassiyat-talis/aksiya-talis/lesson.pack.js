/**
 * THE PACK of the lesson — the ONE place where it says what it gives the platform beyond its modules
 * (docs/architecture/LESSON_V2.md). `scripts/generate-lesson-index.mjs` reads this file and writes its flags into
 * `lessons/lessonIndex.generated.json`; the content stays behind each `() => import()`.
 * A data module: no static import (Node reads it).
 */
export const LESSON_PACK = {
  id: 'aksiya-talis',
  // PAUSED (owner, 2026-11-18): phones are not built for now — the lesson is for the laptop and the tablet.
  phone: false,
  // the student's game world « الأهرامات »: the unit's world, played with this lesson's story and content
  world: { id: 'nile-pyramids', content: () => import('./world').then((m) => m.lesson) },
  revision: () => import('./revision.js').then((m) => m.REVISION),
  // the lesson's knowledge sheets — « بطاقة المعارف » on the board, the rule the exam coach reminds.
  // They live in the world's folder and are the lesson's ONLY knowledge (the world's « خريطة المعارف » too): the old root
  // `knowledge.jsx` / `knowledgeGraph.js` were deleted with the old version (LESSON_V2.md §2).
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  // « مدرّب الامتحان »: the knowledge sheet behind each الكفاءة of the lesson (world/evidence.js › POINTS). Two keys,
  // two الكفاءات: P1 (prove that two lines are parallel, or that they are not) reads the 🧭 sheet — the exact
  // comparison —, P2 (the alignment and the order of the points) the 🔁 one.
  coach: { P1: 'muqarana-madbuta', P2: 'al-aksiya' },
  // « حصّة القسم »: the lesson on the board and its written memo
  board: {
    script: () => import('./board/script.js').then((m) => m.SCRIPT),
    memo: () => import('./board/memo.js').then((m) => m.MEMO),
  },
};
