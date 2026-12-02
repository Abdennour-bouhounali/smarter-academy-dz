import { LESSON_CONFIG, LESSON_BASE_PATH } from './lesson.config';
import { buildLessonRoutes } from '../_unit/lessonRoutes';

// A v2 lesson (docs/architecture/LESSON_V2.md §2): its address is the student's home of the lesson, its world « جزيرة
// المهمّات » one step further (`?world=1`); its module pages are deleted. The module addresses of its config still
// answer — each one redirects to the home (`retiredModules`), never a 404. No `loadKnowledge`: the lesson has no map.
export default function wadiyaIdmajiyaTalisRoutes() {
  return buildLessonRoutes({
    config: LESSON_CONFIG,
    basePath: LESSON_BASE_PATH,
    retiredModules: true,
    loadIndex: () => import('./index.jsx'),
  });
}
