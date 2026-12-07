/** Light mode (components/ThemeToggle): the localStorage key, and the <head> script that restores it before paint. */
export const MODE_KEY = 'mode';
export const MODE_SCRIPT = `(function(){try{if(localStorage.getItem("${MODE_KEY}")==="light")document.documentElement.setAttribute("data-mode","light")}catch(e){}})()`;
