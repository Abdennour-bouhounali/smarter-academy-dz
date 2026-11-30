/**
 * THE WAY INTO THE YARD, SHOWN ONCE (owner, 2026-11-29: « the student may not know the ability to move inside the world →
 * make a highlight around « إلى الساحة » at the beginning; … then highlight « إلى الورقة » so the student clicks on it
 * and starts working »). Pure: the runner holds the state, this file says how it moves. A mission with a world
 * (`sit.set`) opens on `scene` (the ring on « إلى الساحة »); opening the yard moves it to `paper` (the ring on
 * « إلى الورقة »); back on the paper it is `done`. It never blocks: an answer on the paper, or a few seconds of typing,
 * while the ring still waits on « إلى الساحة », make it `fade` (then `done`). `done` is kept in the mission's half-way
 * save (`tour: 'done'`): a reload or a resume never shows it again. A mission without a world is `done` from the start.
 */
// They INVITE, never command a task (gate B of unit 9 lesson 4, note 3: « the world never asks or guides »): « يمكنك… »,
// what is there; a mission names its own things in `sandbox.tour`
export const TOUR_SAYS = {
  scene: 'هنا ساحة المسألة: يمكنك أن تدخلها متى شئت، وتدور حول المشهد بالفأرة.',
  paper: 'يمكنك أن تجرّب هنا ما شئت، وورقتك تنتظرك متى عدت إليها.',
};
/** How long he may type before the ring leaves by itself, and how long it takes to leave. */
export const TOUR_TYPING_MS = 4000;
export const TOUR_FADE_MS = 600;

export const tourStart = (sit, resume = null) => (sit?.set && resume?.tour !== 'done' ? 'scene' : 'done');

/** `ev`: 'open' (the yard opened), 'close' (back on the paper), 'answer' / 'typed' (he works on the paper), 'faded'. */
export function tourNext(tour, ev) {
  if (ev === 'open') return tour === 'scene' ? 'paper' : tour;
  if (ev === 'close') return tour === 'paper' ? 'done' : tour;
  if (ev === 'answer' || ev === 'typed') return tour === 'scene' ? 'fade' : tour;
  if (ev === 'faded') return tour === 'fade' ? 'done' : tour;
  return tour;
}

/** What the half-way save keeps: only that it is over. */
export const tourKept = (tour) => (tour === 'fade' || tour === 'done' ? 'done' : null);
