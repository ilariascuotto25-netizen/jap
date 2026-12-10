// Keeping the installed app up to date in one opening. When the app opens it checks for a new version.
// If one is ready (downloaded on an earlier visit) or arrives in the first few seconds, and nothing has
// been tapped or typed yet, the app switches to it and reloads at once (a quick flash). Once you've
// started, it never reloads under you: the new version then takes over the next time the app opens
// (or, if it was already switching, when the app goes to the background).
const WINDOW = 15000;   // how long after opening an update may still reload the app

export function registerUpdates() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  const opened = Date.now();
  let touched = false;
  const mark = () => { touched = true; };
  addEventListener("pointerdown", mark, { once: true, capture: true });
  addEventListener("keydown", mark, { once: true, capture: true });
  const canSwitch = () => !touched && Date.now() - opened < WINDOW;

  // the new version has taken over: show it now if you haven't started, otherwise as soon as the app
  // goes to the background (so it never reloads in front of you)
  let reloading = false;
  const reload = () => { if (!reloading) { reloading = true; location.reload(); } };
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (canSwitch()) return reload();
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") reload(); });
  });

  const offer = w => { if (w && navigator.serviceWorker.controller && canSwitch()) w.postMessage({ type: "SKIP_WAITING" }); };
  navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(reg => {
    // downloaded last time: ask once the page has finished loading (asked any earlier, the old version
    // can hold on to the page for a long while before it lets go)
    const settled = () => setTimeout(() => offer(reg.waiting), 300);
    if (document.readyState === "complete") settled(); else addEventListener("load", settled, { once: true });
    reg.addEventListener("updatefound", () => {
      const w = reg.installing; if (!w) return;
      w.addEventListener("statechange", () => { if (w.state === "installed") offer(w); });
    });
    // back from the background (the app switcher doesn't reload it): look again
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
}
