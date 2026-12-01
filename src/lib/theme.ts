// Theme preference: "light" | "dark" stored in localStorage; absent = follow the OS.
export const THEME_KEY = "vu-theme";

/**
 * Runs inline in <head> before first paint so a saved theme never flashes.
 * Kept tiny and dependency-free; wrapped in try/catch for private windows.
 */
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
