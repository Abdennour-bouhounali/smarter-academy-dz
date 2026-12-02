/** The sentences of lesson `inshaat-talis` that the kit's screens show: the names of its practice levels. */
import { K1, K2, K3 } from './math';

export const TEXT = {
  /**
   * One name per level of the practice ladder, by node — each says a place of the river or what ITS waves ask
   * (`practice.js › PRACTICE_NODES`; `text.test.js` reads the two together), never a key's name nor its rule.
   */
  levels: {
    [K1]: ['رحلة: حدّ الحقل', 'رحلة: سبع عائلات'],
    [K2]: ['رحلة: سجلّ النهر', 'رحلة: الضفّتان'],
    [K3]: ['رحلة: رمال الهضبة', 'رحلة: المخطّطات'],
    exam: ['رحلة: مراجعة شاملة'],
  },
  /** The real-world worlds of the lesson's cases: none. */
  worlds: {},
  /** The summary node of the practice hub. */
  summary: {
    icon: '🏆',
    title: 'تحدّي الامتحان',
    text: 'أسئلة من المفاتيح الثلاثة معًا، بإيقاع أسرع: مراجعة ما قبل الامتحان.',
  },
  busy: '',
};
