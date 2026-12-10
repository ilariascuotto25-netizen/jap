import { useEffect, useState } from "react";
import { reducedMotion } from "../../lib/storage.js";

const SPARK = ["#5fba7a", "#9bd8a8", "#8f72dc", "#f3c26b"];

// A right answer's check throws 8 sparks, gone after 0.6s
export function Sparks() {
  const [list] = useState(() => reducedMotion() ? [] : Array.from({ length: 8 }, (_, i) => {
    const a = i / 8 * Math.PI * 2, r = 18 + Math.random() * 8;
    return { background: SPARK[i % 4], "--dx": Math.cos(a) * r + "px", "--dy": Math.sin(a) * r + "px" };
  }));
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 600); return () => clearTimeout(t); }, []);
  return on && list.map((style, i) => <span className="spark" style={style} key={i}></span>);
}

const C = ["#8f72dc", "#b9a5ef", "#5fba7a", "#9bd8a8", "#f3c26b", "#e0867c"];

// Perfect score: 70 pieces of confetti fall over the results (from 0.15s, gone after 4s)
export function Confetti() {
  const [pieces] = useState(() => Array.from({ length: 70 }, (_, i) => ({
    left: Math.random() * 100 + "%", background: C[i % C.length],
    "--x": (Math.random() * 120 - 60) + "px", "--r": (Math.random() * 720 - 360) + "deg",
    "--t": (1.8 + Math.random() * 1.4) + "s", "--d": Math.random() * .5 + "s",
    ...(i % 3 === 0 ? { width: "7px", height: "7px", borderRadius: "50%" } : {}),
  })));
  const [phase, setPhase] = useState(0);   // 0 waiting, 1 falling, 2 gone
  useEffect(() => {
    if (reducedMotion()) return;
    const a = setTimeout(() => setPhase(1), 150), b = setTimeout(() => setPhase(2), 4150);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (phase !== 1) return null;
  return <div className="confetti" aria-hidden="true">{pieces.map((style, i) => <i style={style} key={i}></i>)}</div>;
}
