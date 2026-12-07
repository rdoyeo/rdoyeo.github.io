/**
 * Light mode (components/ThemeToggle) is the default: <html> is rendered with data-mode="light",
 * and this <head> script drops it before paint for visitors who switched to dark.
 */
export const MODE_KEY = 'mode';
export const MODE_SCRIPT = `(function(){try{if(localStorage.getItem("${MODE_KEY}")==="dark")document.documentElement.removeAttribute("data-mode")}catch(e){}})()`;
