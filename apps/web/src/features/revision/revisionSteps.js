/** The steps a reader ticked on a revision page: they stay in HIS browser, nothing is sent (REVISION_PAGE.md §3). */
const storageKey = (lessonId) => `sa:revision:${lessonId}:steps`;

export const readSteps = (lessonId) => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(lessonId)));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

/**
 * The look of the 2D game page: LIGHT unless the reader chose the dark one (owner: no night-blue screen in a lesson).
 * Its own key, not the frame's `vb-theme`, which every visit had already written « dark » when dark was the default.
 */
const THEME_KEY = 'sa:revision:theme';
export const readTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};
export const writeTheme = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* a private window: the choice lasts as long as the page */
  }
};

export const writeSteps = (lessonId, steps) => {
  try {
    localStorage.setItem(storageKey(lessonId), JSON.stringify(steps));
  } catch {
    /* a private window: the ticks last as long as the page */
  }
};
