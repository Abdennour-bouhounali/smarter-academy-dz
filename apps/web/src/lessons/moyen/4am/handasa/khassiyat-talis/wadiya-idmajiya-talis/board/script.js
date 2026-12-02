/**
 * « الدرس على السبّورة » of « أدمج تعلّماتي » (unit 9, « خاصية طالس ») — the STEPS the class goes through together
 * (CLASS_SESSION.md §5ter; design `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` §6). This lesson has no key to
 * name: its hour on the board IS a mission. Each station is of kind `mission` (`features/classSession/LessonBoard.jsx ›
 * MissionStation`): it says what the class needs, then opens the lesson's OWN world on that mission, over the whole
 * window, as a preview. The whole class solves on paper; the world shows what one student types (a summit whose ray
 * ends under E, a cake that pierces its cover) and the paper answers a wrong value by the fact that refutes it. ONE
 * mission per hour: mission 1 in a first hour, mission 2 in a second (owner, 2026-11-29: two missions per lesson).
 * The missions are the lesson's (`../missions/`): nothing of them is written again here. Reached only through the
 * lesson's pack (`lesson.pack.js › board.script`). A `cue` is at most 70 characters and holds no Latin and no formula.
 */
import { CAKE_COVER } from '../missions/cakeCover';
import { MINARET_SHADOW } from '../missions/minaretShadow';

const LESSON = 'wadiya-idmajiya-talis';
const needs = (m) => ['ورقة لكلّ تلميذ', 'قلم وآلة حاسبة', `${m.minutes} دقيقة`];

const station = (m, text, question, cue) => ({
  id: m.id,
  kind: 'mission',
  chapter: 'نحلّ',
  title: `${m.title} — ${m.session}`,
  lesson: LESSON,
  world: 'mission-isle',
  mission: m.id,
  text,
  needs: needs(m),
  question,
  cue,
});

export const SCRIPT = {
  title: 'أدمج تعلّماتي',
  steps: [
    station(
      MINARET_SHADOW,
      'ارتفاع مئذنة بطريقة الظلّ، وظلّها لا ينتهي على الأرض: يصعد على جدار. نحلّها معًا كما في الامتحان، والساحة تُري ما نكتبه.',
      'من يقرأ الوضعية للقسم بصوت مسموع؟',
      'أيّ ظلّ للعصا يصلح مع ظلّ المئذنة، ولماذا؟',
    ),
    station(
      CAKE_COVER,
      'كعكة أسطوانية تحت غطاء مخروطي: نقصّ المجسّمين بمستوٍ يمرّ بالمحور لنرى وضعية طالس، ثمّ نحسب الارتفاع والحجمين.',
      'ماذا نرى إذا قصصنا الغطاء والكعكة من الأعلى إلى الأسفل عبر المحور؟',
      'متى تكون الكعكة أعلى ما يمكن تحت الغطاء؟',
    ),
  ],
};
