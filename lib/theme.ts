export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "tungjai-theme";

/**
 * Runs before first paint so a saved theme choice never flashes.
 * Without a saved choice the OS preference wins (see globals.css).
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t}}catch(e){}})();`;
