import { useRef } from "react";

// Pieces of the kanji card's lower half: the collapsible Radicals / Vocabulary sections, a radical tile and a word card.

const SEC_CHEV = <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// Radicals / Vocabulary: closed, one tinted row with a peek at what's inside; open, a plain label over the tiles or word cards.
// Opening and closing are animated: the content slides to its height while the row eases into the label (.is-open drives the styles).
export function Section({ title, count, peek, cls, defaultOpen = false, children }) {
  const ref = useRef(null);
  const toggle = e => {
    e.preventDefault();
    const d = ref.current, body = d.querySelector(":scope > .sec-body");
    const from = d.open ? body.getBoundingClientRect().height : 0;   // a closed section can still report its full height
    body.getAnimations().forEach(a => a.cancel());
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = (to, ms, easing, done) => {
      if (still) return done && done();
      body.style.overflow = "hidden";
      const a = body.animate([{ height: from + "px", opacity: from ? 1 : 0 }, { height: to + "px", opacity: to ? 1 : 0 }], { duration: ms, easing });
      a.onfinish = () => { body.style.overflow = ""; done && done(); };
    };
    if (!d.classList.contains("is-open")) {
      d.open = true; d.classList.add("is-open");
      run(body.scrollHeight, 450, "cubic-bezier(.3,.8,.3,1)");
    } else {
      d.classList.remove("is-open");
      run(0, 380, "cubic-bezier(.3,.8,.3,1)", () => { if (!d.classList.contains("is-open")) d.open = false; });
    }
  };
  return (
    <details className={"sec" + (defaultOpen ? " is-open" : "")} open={defaultOpen} ref={ref} onToggle={e => e.currentTarget.classList.toggle("is-open", e.currentTarget.open)}>
      <summary onClick={toggle}><span className="sec-text"><span className="sl"><h2>{title}</h2><span className="count">{count}</span></span>
        {peek && <span className="sec-peek" lang="ja">{peek}</span>}</span><span className="sec-btn" aria-hidden="true">{SEC_CHEV}</span></summary>
      <div className={"sec-body " + cls}>{children}</div></details>
  );
}

// One radical: the glyph on a tinted square, its meaning underneath (a dash when the data has none)
export const RadicalTile = ({ radical, meaning }) => (
  <div className="radical"><span className="rg" lang="ja">{radical}</span><span className="rm">{meaning || <span className="none" aria-label="no meaning in data">—</span>}</span></div>
);

// One vocabulary word: reading, word, meaning. The whole card is tappable (the word's button covers it) and opens the word's slide-up.
export const WordCard = ({ word: v, capped, onOpen }) => (
  <div className={"word" + (capped ? " capped" : "")} data-level={v.level}>
    <span className="wr" lang="ja">{v.r}</span>
    <button type="button" className="w word-ja" data-w={v.id} lang="ja" aria-haspopup="dialog" onClick={onOpen}>{v.w}</button>
    <div className="word-en">{v.m}</div></div>
);
