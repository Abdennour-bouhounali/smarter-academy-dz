// The NUMBERS of a lesson's missions, loaded in Node for its walks: one esbuild bundle of the lesson's
// `missions/numbers.js` (the lessons import without extensions: Node cannot import them as they are — the same way as
// lib/lessonWalk/load.mjs). A walk takes the values it types from here, the lesson's own exact numbers, never a number
// typed by hand in the walk; which option is right and which mistake to make first is the walk's own (its player).
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { folderOf } from '../lessonWalk/load.mjs';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const INDEX = JSON.parse(readFileSync(join(WEB, 'src/lessons/lessonIndex.generated.json'), 'utf8'));

const STUB = {
  name: 'stub-assets',
  setup(b) {
    b.onResolve({ filter: /\.(css|svg|png|webp|jpe?g)$|^virtual:/ }, (a) => ({ path: a.path, namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default {}', loader: 'js' }));
  },
};

/** The lesson's line of the generated index (its level, grade, chapter, its pack's flags). */
export function entryOf(id) {
  const entry = INDEX.lessons.find((l) => l.id === id);
  if (!entry) throw new Error(`missions: no lesson « ${id} » in lessonIndex.generated.json`);
  return entry;
}

/** The ids of the lessons of the index that have a pack with a world (a recap shows only those). */
export const withWorld = (ids) => ids.filter((id) => INDEX.lessons.find((l) => l.id === id)?.pack?.world);

/**
 * Loads `<lesson>/missions/numbers.js` → { folder, url, home, N } — `N` is the module itself (`M1` … and the exact helpers
 * `write`, `approx`, `plus`, `times`, …); `url` the world of the lesson (`?world=1`), `home` its plain address.
 */
export async function loadMissionNumbers(id, { base = process.env.E2E_BASE || 'http://localhost:5173' } = {}) {
  const entry = entryOf(id);
  const folder = folderOf(id);
  const file = join(folder, 'missions/numbers.js');
  if (!existsSync(file)) throw new Error(`missions: ${id} has no missions/numbers.js`);
  const { build } = createRequire(join(WEB, 'package.json'))('esbuild');
  const out = await build({
    stdin: { contents: `export * from ${JSON.stringify(file)};`, resolveDir: WEB, loader: 'js' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    loader: { '.js': 'jsx', '.jsx': 'jsx' },
    resolveExtensions: ['.mjs', '.js', '.jsx', '.json'],
    jsx: 'automatic',
    plugins: [STUB],
    logLevel: 'error',
  });
  const N = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
  const home = `${base}/courses/${entry.level}/${entry.grade}/${entry.chapter}/${id}`;
  return { folder, entry, home, url: `${home}?world=1`, N };
}
