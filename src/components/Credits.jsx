import { useEffect, useRef, useState } from "react";
import useModal from "../hooks/useModal.js";
import { CloseIcon } from "./icons.jsx";
import { credits } from "../lib/data.js";
import { tracker, follow, settle } from "../lib/sheetDrag.js";

const CHEVRON_UP = <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 10L8 5.5L12.5 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// A "Credits" tab peeks at the bottom of the home page. Tap it, or drag it up and the sheet follows the
// finger (past a third of the way, or a quick flick, it opens; otherwise it drops back). The open sheet
// lists every data source and its licence, and closes by dragging it down like every slide-up.
export default function Credits() {
  const [open, setOpen] = useState(false);
  const [ref, onBackdrop] = useModal(open, () => setOpen(false));
  const tab = useRef(null);

  useEffect(() => {
    const t = tab.current, d = ref.current; if (!t || !d) return;
    const sp = tracker();
    let y0 = 0, h = 0, up = 0, state = "idle";   // idle → maybe → drag (or "no")
    const start = e => {
      if (e.touches.length !== 1 || d.open) { state = "no"; return; }
      y0 = e.touches[0].clientY; up = 0; sp.reset(); sp.add(y0, e.timeStamp); state = "maybe";
    };
    const move = e => {
      if (state !== "maybe" && state !== "drag") return;
      const y = e.touches[0].clientY; sp.add(y, e.timeStamp);
      if (state === "maybe") {
        if (Math.abs(y - y0) < 8) return;
        if (y > y0) { state = "no"; return; }
        state = "drag"; y0 = y;
        d.style.animation = "none"; d.style.transform = "translateY(100%)";   // starts out of sight, no slide-up
        d.showModal(); setOpen(true); h = d.offsetHeight;
      }
      e.preventDefault();
      up = Math.max(0, y0 - y); follow(d, h - up);
    };
    const end = () => {
      if (state !== "drag") { state = "idle"; return; }
      state = "idle"; settle(d, up > h / 3 || sp.speed() < -0.5);
    };
    t.addEventListener("touchstart", start, { passive: true });
    t.addEventListener("touchmove", move, { passive: false });
    t.addEventListener("touchend", end);
    t.addEventListener("touchcancel", end);
    return () => {
      t.removeEventListener("touchstart", start); t.removeEventListener("touchmove", move);
      t.removeEventListener("touchend", end); t.removeEventListener("touchcancel", end);
    };
  }, []);

  return (
    <>
      <button type="button" className="cr-tab" id="credits-link" ref={tab} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span className="sheet-handle" aria-hidden="true"></span><span className="cr-tab-label">{CHEVRON_UP}Credits</span></button>
      <dialog className="sheet credits" id="credits-sheet" aria-labelledby="credits-title" ref={ref} onClick={onBackdrop}>
        <div className="sheet-body">
          <span className="sheet-handle" aria-hidden="true"></span>
          <button type="button" className="nav-btn close-btn sheet-close" id="credits-close" aria-label="Close" onClick={() => setOpen(false)}><CloseIcon /></button>
          <h2 className="cr-title" id="credits-title">Credits</h2>
          <div className="cr-list">
            {credits.groups.map(g => (
              <section className="cr-group" key={g.title}><h3>{g.title}</h3><ul>
                {g.items.map(it => (
                  <li key={it.name}><a href={it.url} target="_blank" rel="noopener">{it.name}<span aria-hidden="true"> ↗</span></a>
                    <span className="cr-use">{it.use}</span><span className="cr-by">{it.by}</span></li>
                ))}
              </ul></section>
            ))}
            <p className="cr-note">{credits.note}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
