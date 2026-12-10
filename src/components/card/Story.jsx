import { useState } from "react";
import { get, put } from "../../lib/storage.js";

const CHECK = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.5 7.2l2.4 2.4 4.6-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ANOTHER = (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M12.2 1.8v3h-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// Memory story: three per kanji, each with its key word in bold. ✓ keeps one ("story:<kanji>" = its
// index, on this device); ↻ shows the next. Coming back to a card whose story was kept shows only the
// story (right after ✓ the row stays, so a mistaken tap can still be undone).
export default function Story({ kanji, stories }) {
  const key = "story:" + kanji;
  const [initial] = useState(() => { const v = get(key), n = v === null ? null : +v; return n >= 0 && n < stories.length ? n : null; });
  const [kept, setKept] = useState(initial);
  const [idx, setIdx] = useState(initial ?? 0);
  const [moved, setMoved] = useState(false);
  const isKept = kept === idx;
  const [before, bold, after] = stories[idx];
  const keep = () => { const v = isKept ? null : idx; setKept(v); put(key, v === null ? null : String(v)); };
  return (
    <section className={"ai-box story" + (isKept ? " kept" : "") + (initial !== null ? " settled" : "")} id="story" data-kanji={kanji} aria-labelledby="story-label">
      <div className="ai-head"><h2 className="ai-label" id="story-label">Memory story</h2></div>
      <p className="ai-text story-text" id="story-text" aria-live="polite">{bold ? <>{before}<b>{bold}</b>{after}</> : before}</p>
      <div className="story-actions"><span className="story-prompt" id="story-prompt">{isKept ? "You kept this story"
        : moved ? `Story ${idx + 1} of ${stories.length} · keep this one?` : "Does this help you remember?"}</span>
        <button type="button" className="round-btn story-keep" id="story-keep" aria-pressed={isKept} aria-label={isKept ? "Don't keep this story" : "Keep this story"} onClick={keep}>{CHECK}</button>
        <button type="button" className="round-btn story-next" id="story-next" aria-label="Show another story" hidden={isKept}
                onClick={() => { setIdx((idx + 1) % stories.length); setMoved(true); }}>{ANOTHER}</button></div>
    </section>
  );
}
