/** After this long without the client bundle marking `sketch-ready`, sketches show drawn. */
export const SKETCH_FAILSAFE_MS = 4000;

/**
 * Inline head script, run before first paint:
 * - adds `sketch-js`, which turns on the undrawn sketch states (see styles.css);
 * - failsafe: if the client bundle has not added `sketch-ready` (see __root.tsx)
 *   within SKETCH_FAILSAFE_MS, drops `sketch-js` so nothing stays hidden;
 * - applies the stored theme (dark class and color-scheme).
 */
export const bootScript = `(function(){var r=document.documentElement;r.classList.add('sketch-js');setTimeout(function(){if(!r.classList.contains('sketch-ready'))r.classList.remove('sketch-js');},${SKETCH_FAILSAFE_MS});try{var s=localStorage.getItem('mc.theme')||'system';var d=s==='dark'||(s==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)r.classList.add('dark');r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
