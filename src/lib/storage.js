// Progress lives in this browser (localStorage), under the same keys as the static site, so nothing is lost
// when the React version replaces it. If storage is blocked, reads give null and writes do nothing.
export const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
export const isLearned = k => get("learned:" + k) === "1";
// Light haptics on Android (iPhone browsers ignore it); respects the phone's own vibration settings
export const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch {} };
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
