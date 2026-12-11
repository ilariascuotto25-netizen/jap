import { useLayoutEffect, useRef } from "react";
import { reducedMotion } from "../lib/storage.js";

// Switching List ↔ Grid on the deck page: each kanji glides from where it was to its new place, so you see the
// same deck rearranging rather than one view replacing the other. Call the returned function just before
// switching (it notes where every kanji is); the glide runs once the new view is laid out. Kanji off screen
// both before and after don't move; reduced motion: no glide, the view just changes.
export default function useViewGlide(view) {
  const from = useRef(null);
  const snap = () => {
    const m = new Map();
    document.querySelectorAll("#view-list:not([hidden]) [data-kanji], #view-grid:not([hidden]) [data-kanji]")
      .forEach(e => m.set(e.dataset.kanji, e.getBoundingClientRect()));
    from.current = m;
  };
  useLayoutEffect(() => {
    const old = from.current; from.current = null;
    if (!old || reducedMotion()) return;
    const panel = document.getElementById("view-" + view);
    if (!panel || !panel.animate) return;
    const onScreen = r => r.bottom > 0 && r.top < innerHeight;
    let i = 0;
    for (const e of panel.querySelectorAll("[data-kanji]")) {
      const a = old.get(e.dataset.kanji); if (!a) continue;
      const b = e.getBoundingClientRect();
      if (!onScreen(a) && !onScreen(b)) continue;
      e.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }],
                { duration: 380, easing: "cubic-bezier(.2,.9,.3,1)", delay: Math.min(i++ * 12, 240), fill: "backwards" });
      const meaning = e.querySelector(".rmn, .tm");   // the meaning changes length between views: it fades back in
      if (meaning) meaning.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 120, fill: "backwards" });
    }
  }, [view]);
  return snap;
}
