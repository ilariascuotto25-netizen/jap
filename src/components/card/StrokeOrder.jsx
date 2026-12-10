import { useEffect, useRef, useState } from "react";
import useModal from "../../hooks/useModal.js";
import { CloseIcon } from "../icons.jsx";
import { reducedMotion } from "../../lib/storage.js";

const PLAY_SVG = <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1.8v6.4l5-3.2z" fill="currentColor" /></svg>;

// The whole practice square opens stroke order; the small ▶ bottom-right is the hint
export const StrokeButton = ({ onOpen }) => (
  <button type="button" className="kanji-play" id="stroke-btn" aria-haspopup="dialog" aria-label="Show stroke order" onClick={onOpen}><span className="kp-badge">{PLAY_SVG}</span></button>
);

// Stroke-order slide-up: each KanjiVG stroke draws in turn (dash offset), a vermilion tip leads it and
// its number sits where it starts. Pause, replay, or step one stroke at a time. Reduced motion: all at once.
// The drawing runs on requestAnimationFrame and writes to the SVG through refs (60 times a second, no
// re-render); the stroke number, dots and the play/pause button are React state.
export function StrokeSheet({ kanji, strokes, open, onClose }) {
  const [ref, onBackdrop] = useModal(open, onClose);
  const n = strokes.length;
  const paths = useRef([]), tip = useRef(null), anim = useRef({});
  const [ui, setUi] = useState({ i: 0, paused: false, badge: null });

  useEffect(() => {
    if (!open) return;
    const P = paths.current, lens = P.map(p => p.getTotalLength()), A = anim.current;
    Object.assign(A, { i: 0, t0: 0, raf: 0, playing: false, pausedAt: 0, finished: false });
    const dur = k => Math.max(460, lens[k] * 12);             // ms per stroke, by length
    const setStroke = (k, frac) => { const p = P[k]; p.style.strokeDasharray = lens[k]; p.style.strokeDashoffset = lens[k] * (1 - frac);
      const pt = p.getPointAtLength(lens[k] * frac); tip.current.setAttribute("cx", pt.x); tip.current.setAttribute("cy", pt.y); };
    const show = (i, paused) => { const s = P[Math.min(i, n - 1)].getPointAtLength(0); setUi({ i, paused, badge: `translate(${s.x + 6} ${s.y - 6})` }); };
    const hideTip = () => tip.current.setAttribute("cx", -10);
    const reset = () => { cancelAnimationFrame(A.raf); A.i = 0; A.finished = false; P.forEach((p, k) => setStroke(k, 0)); show(0, false); };
    const frame = now => { const f = Math.min(1, (now - A.t0) / dur(A.i)); setStroke(A.i, f);
      if (f < 1) { A.raf = requestAnimationFrame(frame); return; }
      if (A.i < n - 1) { A.i++; show(A.i, false); A.t0 = now + 240; A.raf = requestAnimationFrame(frame); }
      else { show(n, true); A.i = n - 1; A.playing = false; A.finished = true; hideTip(); } };
    const play = () => { A.playing = true; setUi(u => ({ ...u, paused: false })); A.t0 = performance.now() - A.pausedAt; A.pausedAt = 0; A.raf = requestAnimationFrame(frame); };
    const stop = () => { if (!A.playing) return; A.playing = false; cancelAnimationFrame(A.raf); A.pausedAt = performance.now() - A.t0; setUi(u => ({ ...u, paused: true })); };
    const start = () => { reset();
      if (reducedMotion()) { P.forEach((p, k) => setStroke(k, 1)); show(n, true); A.i = n - 1; A.finished = true; hideTip(); return; }
      A.pausedAt = 0; play(); };
    A.start = start;
    A.toggle = () => { if (A.playing) stop(); else if (A.finished) start(); else play(); };
    A.step = () => {   // finish this stroke, stop before the next
      stop(); if (A.finished) return; setStroke(A.i, 1);
      if (A.i < n - 1) { A.i++; setStroke(A.i, 0); A.pausedAt = 0; show(A.i, true); }
      else { show(n, true); A.i = n - 1; A.finished = true; hideTip(); } };
    start();
    return () => { cancelAnimationFrame(A.raf); A.playing = false; };
  }, [open, n]);

  const shown = Math.min(ui.i + 1, n);
  return (
    <dialog className="sheet stroke-sheet" id="stroke-sheet" aria-labelledby="stroke-title" ref={ref} onClick={onBackdrop}><div className="sheet-body">
      <span className="sheet-handle" aria-hidden="true"></span>
      <button type="button" className="nav-btn close-btn sheet-close" id="stroke-close" aria-label="Close" onClick={onClose}><CloseIcon /></button>
      <p className="stroke-head" id="stroke-title"><b>Stroke order</b><span lang="ja">{`${kanji} · ${n} strokes`}</span></p>
      <div className="stroke-square"><svg id="stroke-svg" viewBox="0 0 109 109" aria-hidden="true">
        <g className="ghost">{strokes.map((d, k) => <path d={d} key={k} />)}</g>
        <g className="drawn">{strokes.map((d, k) => <path d={d} key={k} ref={el => { paths.current[k] = el; }} />)}</g>
        <circle className="tip" r="3.2" cx="-10" cy="-10" ref={tip} />
        <g className="badge" transform={ui.badge || undefined}><circle r="5.5" /><text textAnchor="middle" dy="2.2">{ui.badge ? shown : ""}</text></g></svg></div>
      <p className="stroke-count"><span className="dots" id="stroke-dots">{strokes.map((_, k) => <i key={k} className={!ui.badge ? undefined : k < ui.i ? "done" : k === ui.i ? "now" : ""}></i>)}</span>
        <span id="stroke-label">{`Stroke ${ui.badge ? shown : 1} of ${n}`}</span></p>
      <div className="stroke-ctrls">
        <button type="button" className="nav-btn sc-btn" id="stroke-replay" aria-label="Replay" onClick={() => anim.current.start()}>
          <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9a5 5 0 1 0 1.5-3.6M4 3v3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        <button type="button" className={"sc-main" + (ui.paused ? " paused" : "")} id="stroke-pause" aria-label={ui.paused ? "Play" : "Pause"} onClick={() => anim.current.toggle()}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path className="i-pause" d="M6.5 4.5h2.5v11H6.5zM11 4.5h2.5v11H11z" fill="currentColor" /><path className="i-play" d="M7 4.5v11l8.5-5.5z" fill="currentColor" /></svg></button>
        <button type="button" className="nav-btn sc-btn" id="stroke-next" aria-label="Next stroke" onClick={() => anim.current.step()}>
          <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 4l6 5-6 5zM13 4v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
      </div>
    </div></dialog>
  );
}
