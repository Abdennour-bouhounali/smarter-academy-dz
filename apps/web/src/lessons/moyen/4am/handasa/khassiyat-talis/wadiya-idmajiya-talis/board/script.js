/**
 * « الدرس على السبّورة » of « أدمج تعلّماتي » (unit 9, « خاصية طالس ») — the STEPS the class goes through together
 * (CLASS_SESSION.md §5ter; design `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` §6). This lesson has no key to
 * name: its hour on the board IS a mission. Each station is of kind `mission` (`features/classSession/LessonBoard.jsx ›
 * MissionStation`): it says what the class needs, then opens the lesson's OWN world on that mission, over the whole
 * window, as a preview. The whole class solves on paper; the board's figure draws what one student types (a summit
 * whose ray ends at the wall's foot, a pipe that passes the basin, a cake that pierces its cover, a board that tilts) and
 * answers a wrong value by the fact that refutes it. ONE mission per hour: the memo recommends mission 1 in a first
 * hour and mission 3 in a second; missions 2 and 4 are for a third and a fourth hour.
 * The missions are the lesson's (`../missions/`): nothing of them is written again here. Reached only through the
 * lesson's pack (`lesson.pack.js › board.script`). A `cue` is at most 70 characters and holds no Latin and no formula.
 */
import { CAKE_COVER } from '../missions/cakeCover';
import { CANAL_PIPE } from '../missions/canalPipe';
import { IRONING_BOARD } from '../missions/ironingBoard';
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
      'ارتفاع مئذنة بطريقة الظلّ، وظلّها لا ينتهي على الأرض: يصعد على جدار. نحلّها معًا كما في الامتحان، والشكل يرسم ما نكتبه.',
      'من يقرأ الوضعية للقسم بصوت مسموع؟',
      'أيّ ظلّ للعصا يصلح مع ظلّ المئذنة، ولماذا؟',
    ),
    station(
      CANAL_PIPE,
      'أنبوب فوق قناة: الضفّتان هما المستقيمان المتوازيان، والمجهول جزء من ضلع. نرتّب الخطوات قبل أيّ حساب.',
      'لماذا المستقيمان متوازيان؟ أين تجدون ذلك في النصّ؟',
      'إذا سمّينا طول الأنبوب مجهولًا، فما طول الضلع كلّه؟',
    ),
    station(
      CAKE_COVER,
      'كعكة أسطوانية تحت غطاء مخروطي: نقصّ المجسّمين بمستوٍ يمرّ بالمحور لنرى وضعية طالس، ثمّ نكتب معادلة ونحسب حجمًا.',
      'ماذا نرى إذا قصصنا الغطاء والكعكة من الأعلى إلى الأسفل عبر المحور؟',
      'متى تكون الكعكة أعلى ما يمكن تحت الغطاء؟',
    ),
    station(
      IRONING_BOARD,
      'طاولة كيّ وأربعة أسئلة: لكلّ سؤال أداته من الوحدة أو من السنة الماضية. نختار الأداة قبل أن نحسب.',
      'أيّ الأسئلة الأربعة يسأل عن توازٍ، وأيّها يسأل عن طول؟',
      'بأيّ أداة نثبت أنّ اللوح أفقيّ؟',
    ),
  ],
};
