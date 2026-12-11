import { useEffect, useRef, useState } from "react";
import { get, put, buzz, reducedMotion } from "../lib/storage.js";
import { cardResource } from "../lib/data.js";
import { tracker } from "../lib/sheetDrag.js";

// Changing card without the buttons: swipe on phones (the card follows the finger with a slight tilt; past
// 70px, or with a quick flick, it slides out and the next card opens), ← → on desktop, L toggles Learned.
// A new card turns in like a notebook page from the side it came from. The neighbouring cards load in
// advance, so the next one is ready the moment the swipe ends. The card's position while dragging is
// written straight to its style (every touchmove), the hint is state. A drag always ends with the card back in place
// or gone: a second finger, the system taking the gesture over (iOS edge swipe), or leaving the page all put it back.
export default function useCardGestures({ card, prev, next, level, navigate, learn, anyOpen }) {
  const [show, setShow] = useState(false);
  const openRef = useRef(anyOpen); openRef.current = anyOpen;
  const turn = dir => { try { sessionStorage.setItem("turn", dir); } catch {} };
  const hide = () => { setShow(false); put("swipehint:closed", "1"); };

  useEffect(() => { if (prev) cardResource(level, prev); if (next) cardResource(level, next); }, [prev, next, level]);

  useEffect(() => {
    const el = card.current; if (!el) return;
    const go = (target, how) => { if (!target) return; turn(how || (target === next ? "next" : "prev")); navigate(`/${level}/${target}.html`); };
    // the page turn, read once
    let came = null; try { came = sessionStorage.getItem("turn"); sessionStorage.removeItem("turn"); } catch {}
    if (came === "swipe" && !reducedMotion() && el.animate) {   // it was already showing underneath: it rises into place
      el.animate([{ transform: "translateY(11px) scale(.965)", opacity: .5 }, { transform: "none", opacity: 1 }],
                 { duration: 240, easing: "cubic-bezier(.2,.9,.3,1)" });
    } else if (came && !reducedMotion() && el.animate) { const s = came === "next" ? 1 : -1;
      const from = Math.min(innerWidth * 0.3, 140) * s;
      el.animate([{ transform: `translateX(${from}px) rotate(${2.5 * s}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }],
                 { duration: 300, easing: "cubic-bezier(.2,.9,.3,1)" }); }

    const onKey = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (openRef.current || document.querySelector("dialog[open]")) return;   // a sheet handles its own keys (Esc closes it)
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const target = e.key === "ArrowLeft" ? prev : e.key === "ArrowRight" ? next : null;
      const isLearn = e.key === "l" || e.key === "L";
      if (!target && !isLearn) return;
      e.preventDefault();
      if (isLearn) learn.current && learn.current.toggle(); else go(target);
    };
    document.addEventListener("keydown", onKey);

    const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (touch && (prev || next) && !get("swipehint:closed")) setShow(true);
    let x0 = 0, y0 = 0, dx = 0, mode = null, timer = 0, leaving = false;
    const sp = tracker();
    const place = x => { el.style.transform = `translateX(${x}px) rotate(${x / 60}deg)`; };   // a slight tilt, like a held card
    // the card underneath shows the kanji you're swiping towards (see .card-stack in the CSS)
    const stack = el.parentElement;
    const peek = (k, side) => { if (!stack) return;
      if (k) { stack.dataset.peek = k; stack.dataset.side = side; } else { delete stack.dataset.peek; delete stack.dataset.side; } };
    const reset = () => { el.style.transition = "transform .35s cubic-bezier(.2,1.25,.35,1)"; el.style.transform = ""; mode = null; peek(null); };
    const start = e => {
      if (leaving) return;
      if (e.touches.length !== 1) { if (mode === "x") reset(); mode = "y"; return; }   // a second finger: not a swipe
      if (el.style.transform) reset();   // left over from a drag that never ended
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = null; el.style.transition = "none";
      sp.reset(); sp.add(x0, e.timeStamp);
    };
    const move = e => {
      if (mode === "y") return;
      const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      sp.add(e.touches[0].clientX, e.timeStamp);
      if (!mode) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; mode = Math.abs(mx) > Math.abs(my) ? "x" : "y"; if (mode === "y") return; }
      dx = (mx < 0 ? next : prev) ? mx : mx / 4;   // no card that way: it resists
      place(dx); peek(mx < 0 ? next : prev, mx < 0 ? "next" : "prev");
    };
    const end = e => {
      if (e && e.touches && e.touches.length) return;   // fingers still down
      if (mode !== "x") { mode = null; return; }
      const target = dx < 0 ? next : prev, v = sp.speed();
      const flick = Math.abs(v) > 0.45 && Math.sign(v) === Math.sign(dx) && Math.abs(dx) > 24;
      if (!target || (!flick && Math.abs(dx) < 70)) return reset();
      // it leaves at the finger's speed (at least a brisk one), keeping its momentum
      const out = (innerWidth + 60) * Math.sign(dx), ms = Math.round(Math.min(260, Math.max(140, Math.abs(out - dx) / Math.max(Math.abs(v), 1.6))));
      el.style.transition = `transform ${ms}ms cubic-bezier(.25,.6,.4,1)`; place(out);
      leaving = true; mode = null; hide(); buzz(8); timer = setTimeout(() => go(target, "swipe"), ms - 20);
    };
    const cancel = () => { if (mode === "x") reset(); else mode = null; };
    const away = () => { if (document.visibilityState === "hidden" || !document.hasFocus()) cancel(); };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: true });
    // ends are heard on the whole page, so one that lands elsewhere still finishes the drag
    document.addEventListener("touchend", end);
    document.addEventListener("touchcancel", cancel);
    document.addEventListener("visibilitychange", away);
    addEventListener("pagehide", cancel); addEventListener("blur", away); addEventListener("popstate", cancel);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", end); document.removeEventListener("touchcancel", cancel);
      document.removeEventListener("visibilitychange", away);
      removeEventListener("pagehide", cancel); removeEventListener("blur", away); removeEventListener("popstate", cancel);
      if (mode === "x") { el.style.transition = ""; el.style.transform = ""; peek(null); }
    };
  }, [prev, next, level]);

  return { show, hide, turn };
}
