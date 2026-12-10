import { useEffect, useRef, useState } from "react";
import { get, put, buzz, reducedMotion } from "../lib/storage.js";

// Changing card without the buttons: swipe on phones (the card follows the finger; past 70px it slides
// out and the next card opens), ← → on desktop, L toggles Learned. A new card turns in like a notebook
// page from the side it came from. The card's position while dragging is written straight to its style
// (every touchmove), the hint is state.
export default function useCardGestures({ card, prev, next, level, navigate, learn, anyOpen }) {
  const [show, setShow] = useState(false);
  const openRef = useRef(anyOpen); openRef.current = anyOpen;
  const turn = dir => { try { sessionStorage.setItem("turn", dir); } catch {} };
  const hide = () => { setShow(false); put("swipehint:closed", "1"); };

  useEffect(() => {
    const el = card.current; if (!el) return;
    const go = target => { if (!target) return; turn(target === next ? "next" : "prev"); navigate(`/${level}/${target}.html`); };
    // the page turn, read once
    let came = null; try { came = sessionStorage.getItem("turn"); sessionStorage.removeItem("turn"); } catch {}
    if (came && !reducedMotion() && el.animate) { const s = came === "next" ? 1 : -1;
      el.animate([{ transform: `translateX(${56 * s}px) rotate(${2 * s}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }],
                 { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" }); }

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
    let x0 = 0, y0 = 0, dx = 0, mode = null, timer = 0;
    const reset = () => { el.style.transition = "transform .2s ease-out"; el.style.transform = ""; mode = null; };
    const start = e => {
      if (e.touches.length !== 1) { mode = "y"; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = null; el.style.transition = "none";
    };
    const move = e => {
      if (mode === "y") return;
      const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      if (!mode) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; mode = Math.abs(mx) > Math.abs(my) ? "x" : "y"; if (mode === "y") return; }
      dx = (mx < 0 ? next : prev) ? mx : mx / 4;   // no card that way: it resists
      el.style.transform = `translateX(${dx}px)`;
    };
    const end = () => {
      if (mode !== "x") { mode = null; return; }
      const target = dx < 0 ? next : prev;
      if (!target || Math.abs(dx) < 70) return reset();
      el.style.transition = "transform .18s ease-in"; el.style.transform = `translateX(${dx < 0 ? -110 : 110}vw)`;
      hide(); buzz(8); timer = setTimeout(() => go(target), 160);
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: true });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", reset);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end); el.removeEventListener("touchcancel", reset);
    };
  }, [prev, next, level]);

  return { show, hide, turn };
}
