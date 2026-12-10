import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { get, put, buzz, reducedMotion } from "../../lib/storage.js";

const PILL_ICON = (
  <svg viewBox="0 0 18 18" aria-hidden="true"><circle className="ring" cx="9" cy="9" r="8.2" /><circle className="learn-bg" cx="9" cy="9" r="9" />
    <path className="tick" d="M5.4 9.3l2.3 2.3 4.9-5.2" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// "Learned" pill in the bottom bar, saved per kanji ("learned:<kanji>"). Turning on: the check draws
// itself and a mint ink drop spreads (the "pop" class, restarted on every tap).
export default function LearnButton({ kanji, ref }) {
  const [on, setOn] = useState(() => get("learned:" + kanji) === "1");
  const [pop, setPop] = useState(0);
  const btn = useRef(null);
  useEffect(() => {
    if (!pop) return;
    const t = setTimeout(() => setPop(0), 900);
    return () => clearTimeout(t);
  }, [pop]);
  const toggle = () => {
    const v = !on; setOn(v); put("learned:" + kanji, v ? "1" : null); buzz(10);
    if (v && !reducedMotion()) {   // restart the animation even on a quick second tap
      setPop(0); requestAnimationFrame(() => setPop(p => p + 1));
    }
  };
  useImperativeHandle(ref, () => ({ toggle }));
  return (
    <button type="button" className={"learn" + (pop ? " pop" : "")} data-kanji={kanji} aria-pressed={on} data-tip={on ? "Mark as not learned" : "Mark as learned"}
            onClick={toggle} ref={btn}>{PILL_ICON}<span className="learn-label">{on ? "Learned" : "Mark as learned"}</span></button>
  );
}
