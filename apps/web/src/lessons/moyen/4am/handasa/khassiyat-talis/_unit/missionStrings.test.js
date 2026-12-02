import { describe, it, expect } from 'vitest';

/**
 * Unité 9 « خاصية طالس » — ce que l'élève LIT de la mission, de la carte des معارف et des données du manuel (modèle : l'unité 2,
 * hisab-judhur/_unit/missionStrings.test.js ; rollout 2026-11-10). Une leçon CONVERTIE entre dans `CLIMAX` avec la signature de SA مسألة
 * (aksiya-talis, inshaat-talis puis talis-hisab-atwal le 2026-11-10 — les trois leçons de l'unité) :
 *   A v2 lesson (LESSON_V2.md §2 — talis-hisab-atwal since 2026-11-24, inshaat-talis and aksiya-talis since 2026-11-29) has no root knowledge.jsx / knowledgeGraph.js /
 *   content/: its only knowledge (sheets and map) is its world's `world/knowledge.js`, scanned here by the same rules;
 *   - aucun caractère de contrôle dans un point d'étape ni dans l'ouverture (« \times » dans une chaîne JS à apostrophes devient TAB + « imes ») ;
 *   - aucune ligne de la carte des معارف (knowledgeGraph.js) ne renvoie au manuel ;
 *   - les cartes de connaissance (knowledge.jsx) et la carte des معارف — ouvertes dès le début (`knowledgeMapOpen`) — ne montrent pas la
 *     solution de la مسألة de LEUR leçon (sa signature : ses nombres, ses rapports, ses produits) ;
 *   - les points d'étape d'une leçon convertie ne la montrent pas non plus ;
 *   - les textes du manuel que l'élève lit (knowledge.jsx, knowledgeGraph.js, content/textbook.js, content/exercises.js) ne disent ni
 *     « الكتاب », ni « تمرين N : », ni « خطأً مطبعيًا » (indépendance du manuel) — hors commentaires et métadonnées `src(...)`.
 */
const configs = import.meta.glob('../*/lesson.config.js', { eager: true });
const graphs = import.meta.glob(['../*/knowledgeGraph.js', '../*/world/knowledge.js'], { eager: true });
const raw = import.meta.glob(['../*/knowledge.jsx', '../*/knowledgeGraph.js', '../*/world/knowledge.js', '../*/content/textbook.js', '../*/content/exercises.js'], { eager: true, query: '?raw', import: 'default' });
const CONTROL = /[\t\n\r\f\v\b]/;

/** Le texte d'un fichier sans ses commentaires ni ses métadonnées de source. */
const strings = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '')
  .replace(/\s\/\/ .*$/gm, '')
  .replace(/src\([^)]*\)/g, '');

/**
 * La signature de la مسألة de chaque leçon CONVERTIE : ce que ses cartes de connaissance et ses points d'étape ne montrent jamais.
 *   aksiya-talis (v2, 2026-11-29 — the world « الأهرامات »): its final mission « طريق الحجارة » (world/story.js) — the answers
 *   OC/OA = 35/65 = 7/13 = OD/OB = OE/OB = 49/91, OF/OB = 41/91, and the cross products 35 × 91 = 65 × 49 = 3185 and
 *   65 × 41 = 2665 that decide them. The old painters' trestle problem and its signature (80, 100, 24, 30, 36 …) were
 *   deleted with the old version. The givens 65, 35, 91, 49, 41 are the card's lead, not its solution.
 *   inshaat-talis (v2, 2026-11-29 — the world « الأهرامات »): its final mission « الحقل الجديد » (world/story.js) — the answers
 *   BC² = 765 (so √85), BS/BC = 7/9, and the verdict's rope readings UA = 63, UC = 36. The old derby-banner problem and its
 *   signature (10, 15, 20, 30, 35, 40, 4/3 …) were deleted with the old version: its small numbers are not this lesson's
 *   climax any more (a knowledge quiz may answer « 15 »). The givens 6, 27, 7/2, 7/4 are the card's lead, not its solution.
 *   talis-hisab-atwal (v2, 2026-11-24 — the world « الأهرامات »): its final mission « ظلّ الهرم الأكبر » — the height 146 and the
 *   shadow 219 it is computed from (world/story.js); the old cinema problem and its signature were deleted with the old version.
 */
const num = (list) => new RegExp(`(^|[^0-9,{}.])(${list.join('|')})(?![0-9]|\\{,\\})`);
const frac = (n, d) => new RegExp(`frac\\{${n}\\}\\{${d}\\}`);
const CLIMAX = {
  'aksiya-talis': [num(['3185', '2665']), frac(7, 13), frac(35, 65), frac(49, 91), frac(41, 91)],
  'inshaat-talis': [num(['765', '63', '36']), frac(7, 9), /sqrt\{?85(?![0-9])/],
  'talis-hisab-atwal': [num(['146', '219'])],
  // the synthesis `wadiya-idmajiya-talis` left this scan on 2026-11-28: a v2 integration lesson has no knowledge file at all
  // (its missions test their own strings, `missions/*.test.js`)
};
const BOOK = [/الكتاب(?!ة)/, /تمرين\s*\d+\s*:/, /خطأً? مطبعي/];
const lessonOf = (path) => path.split('/')[1];

describe('unit 9 — mission strings and knowledge maps', () => {
  it('found the lessons', () => {
    expect(Object.keys(configs).length).toBeGreaterThanOrEqual(4);
    // the three lessons of keys have a map; the synthesis (v2 since 2026-11-28) has none
    expect(Object.keys(graphs).length).toBeGreaterThanOrEqual(3);
    // the raw scans really read each converted lesson's knowledge, map, textbook and exercise files
    // (la synthèse n'a pas de content/exercises.js : chaque leçon convertie a au moins ses cartes, sa carte des معارف et ses textes)
    Object.keys(CLIMAX).forEach((id) => {
      const files = Object.keys(raw).some((path) => path === `../${id}/world/knowledge.js`) ? ['world/knowledge.js'] : ['knowledge.jsx', 'knowledgeGraph.js', 'content/textbook.js'];
      files.forEach((f) => expect(Object.keys(raw).some((path) => path === `../${id}/${f}`), `${id}/${f}`).toBe(true));
    });
    // the v2 lesson of the unit has its world's knowledge only — no old file left beside it
    expect(Object.keys(raw).filter((path) => path.startsWith('../talis-hisab-atwal/'))).toEqual(['../talis-hisab-atwal/world/knowledge.js']);
    expect(Object.keys(raw).filter((path) => path.startsWith('../inshaat-talis/'))).toEqual(['../inshaat-talis/world/knowledge.js']);
    expect(Object.keys(raw).filter((path) => path.startsWith('../aksiya-talis/'))).toEqual(['../aksiya-talis/world/knowledge.js']);
    expect(Object.values(raw).every((src) => typeof src === 'string' && src.length > 100)).toBe(true);
  });
  it('the signature regexes catch what they must (negative controls)', () => {
    const sigs = CLIMAX['aksiya-talis'];
    const hit = (s) => sigs.some((re) => re.test(s));
    // leçon 2 (v2) : the final mission's ratios and cross products, never a number that contains them nor the card's givens
    ['\\dfrac{7}{13}', '\\dfrac{35}{65}', '$\\dfrac{49}{91}$', '\\dfrac{41}{91}', '$3185$', '65 \\times 41 = 2665'].forEach((s) => expect(hit(s), s).toBe(true));
    ['$OA = 65$', '$OB = 91$', '49', '41', '\\dfrac{7}{130}', '\\dfrac{17}{13}', '31850', '2665{,}5', '\\dfrac{41}{9}'].forEach((s) => expect(hit(s), s).toBe(false));
    const hit3 = (s) => CLIMAX['inshaat-talis'].some((re) => re.test(s));
    // leçon 3 (v2) : the final mission's answers, never a number that contains them nor the card's givens
    ['$BC^2 = 765$', '\\dfrac{7}{9}', '$\\dfrac{7}{3}\\sqrt{85}$', '\\sqrt85', 'UA = 63', '$UC = 36$'].forEach((s) => expect(hit3(s), s).toBe(true));
    ['$15$', '$AB = 6$', '27', '\\dfrac{7}{2}', '\\dfrac{7}{4}', '\\sqrt{850}', '7650', '6,3', '$136$', '\\dfrac{7}{90}', '3,6'].forEach((s) => expect(hit3(s), s).toBe(false));
    // leçon 1 (v2) : the final mission's height and shadow, never a smaller number that contains them
    const hit1 = (s) => CLIMAX['talis-hisab-atwal'].some((re) => re.test(s));
    ['$h = 146$', '219 م', '146'].forEach((s) => expect(hit1(s), s).toBe(true));
    ['1460', '21,9', '$146{,}5$', '2190', '14,6'].forEach((s) => expect(hit1(s), s).toBe(false));
  });
  it('no checkpoint string holds a control character (a lost backslash)', () => {
    Object.entries(configs).forEach(([path, m]) => {
      (m.LESSON_CONFIG?.mission?.checkpoints ?? []).forEach((cp) => {
        [cp.prompt, ...cp.options, cp.explain].forEach((s) => expect(CONTROL.test(String(s)), `${path} ${cp.id}: ${JSON.stringify(s)}`).toBe(false));
      });
      const o = m.LESSON_CONFIG?.mission?.opening?.text;
      if (o) expect(CONTROL.test(o), `${path} opening`).toBe(false);
    });
  });
  it('the checkpoints of a converted lesson never show its climax', () => {
    Object.entries(configs).forEach(([path, m]) => {
      const sigs = CLIMAX[m.LESSON_CONFIG?.id];
      if (!sigs) return;
      (m.LESSON_CONFIG.mission?.checkpoints ?? []).forEach((cp) => {
        const s = [cp.prompt, ...cp.options, cp.explain].join(' ');
        sigs.forEach((re) => expect(re.test(s), `${path} ${cp.id} ${re}`).toBe(false));
      });
    });
  });
  it('no knowledge-map line of a converted lesson sends the student to the textbook', () => {
    // la leçon pas encore convertie (1, le 2026-11-10) entre ici avec sa conversion
    Object.entries(graphs).filter(([path]) => CLIMAX[lessonOf(path)]).forEach(([path, m]) => {
      expect(JSON.stringify(m.KNOWLEDGE_GRAPH ?? {}).includes('الكتاب'), path).toBe(false);
    });
  });
  it('the knowledge cards and the knowledge map never show their own lesson\'s climax solution', () => {
    Object.entries(raw).filter(([path]) => /knowledge(Graph)?\.jsx?$/.test(path)).forEach(([path, src]) => {
      const sigs = CLIMAX[lessonOf(path)];
      if (!sigs) return;
      strings(src).split('\n').forEach((line, i) => sigs.forEach((re) => expect(re.test(line), `${path}:${i + 1} ${re} — ${line.trim().slice(0, 90)}`).toBe(false)));
    });
    // la carte des معارف cite aussi des phrases IMPORTÉES (content/textbook.js › LINES…) : on balaie donc aussi son contenu ÉVALUÉ
    Object.entries(graphs).forEach(([path, m]) => {
      const sigs = CLIMAX[lessonOf(path)];
      if (!sigs) return;
      (m.KNOWLEDGE_GRAPH?.nodes ?? []).forEach((node) => {
        const text = JSON.stringify(node).replace(/\\\\/g, '\\');
        sigs.forEach((re) => expect(re.test(text), `${path} node ${node.id} ${re}`).toBe(false));
      });
    });
  });
  it('the textbook data a student reads never names the book, an exercise number or a printing error', () => {
    Object.entries(raw).filter(([path]) => CLIMAX[lessonOf(path)]).forEach(([path, src]) => {
      strings(src).split('\n').forEach((line, i) => BOOK.forEach((re) => expect(re.test(line), `${path}:${i + 1} ${re} — ${line.trim().slice(0, 90)}`).toBe(false)));
    });
  });
});
