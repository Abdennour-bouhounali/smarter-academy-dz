/** Entry of the page: mounts every 3D view on its `<canvas data-view>` and every diagram on its `<div data-svg>`. */
import { mount, redrawAll } from './common';
import * as A from './a';
import * as B from './b';
import * as C from './c';
import * as D from './diagrams';

const SCENES = { ...A, ...B, ...C };

document.querySelectorAll('[data-svg]').forEach((el) => {
  const [name, opt] = el.dataset.svg.split(':');
  el.innerHTML = D[name](opt ? { [opt]: true } : undefined);
});

const start = () => {
  document.querySelectorAll('canvas[data-view]').forEach((c) => {
    try {
      mount(c, SCENES[c.dataset.view]);
    } catch (e) {
      c.insertAdjacentHTML('afterend', `<p class="err">تعذّر رسم هذا المشهد: ${e.message}</p>`);
    }
  });
  window.__viewsReady = true;
};
// labels are drawn with the page's fonts: wait for them, then draw
(document.fonts?.ready ?? Promise.resolve()).then(start);
window.addEventListener('resize', redrawAll);
