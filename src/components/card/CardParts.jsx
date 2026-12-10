import { Link } from "react-router";
import { ChevronRight } from "../icons.jsx";

const SMALL_CHEV = <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const SMALL_X = <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;

// "30 of 79" with a dot sliding along a track: where this card is in the deck
export function CardPosition({ position, total }) {
  const frac = total > 1 ? (position - 1) / (total - 1) : 0;
  return (
    <div className="position" role="img" aria-label={`Card ${position} of ${total}`}><span className="position-label" aria-hidden="true">{`${position} of ${total}`}</span>
      <div className="position-track" aria-hidden="true"><span className="position-dot" style={{ left: `calc((100% - 10px) * ${frac.toFixed(4)})` }}></span></div></div>
  );
}

// Round Back / Next link (chevron only) to a neighbouring card; greyed out at either end of the deck
export function NavButton({ level, target, cls, label, onGo }) {
  if (!target) return <span className={"nav-btn " + cls} aria-disabled="true" aria-label={label + ": none"}><ChevronRight /></span>;
  return <Link className={"nav-btn " + cls} to={`/${level}/${target}.html`} aria-label={`${label}: ${target}`} title={`${label}: ${target}`} onClick={onGo}><ChevronRight /></Link>;
}

// The card's bottom bar: Back, the Learned button (passed in), Next
export const CardBar = ({ level, prev, next, onTurn, children }) => (
  <nav className="deck-nav" aria-label="Cards"><div className="deck-nav-in">
    <NavButton level={level} target={prev} cls="nav-back" label="Back" onGo={() => onTurn && onTurn("prev")} />
    {children}
    <NavButton level={level} target={next} cls="nav-next" label="Next" onGo={() => onTurn && onTurn("next")} /></div></nav>
);

// The big kanji on its practice square; `children` is the stroke-order button
export const KanjiSquare = ({ kanji, children }) => <div className="kanji" lang="ja">{kanji}{children}</div>;

// First visits on a phone: "‹ Swipe to change card ›", with × to hide it
export const SwipeHint = ({ show, onHide }) => (
  <div className="swipe-hint" id="swipe-hint" hidden={!show}><span style={{ transform: "scaleX(-1)", display: "inline-flex" }}>{SMALL_CHEV}</span>
    Swipe to change card{SMALL_CHEV}<button type="button" aria-label="Close the swipe hint" onClick={onHide}>{SMALL_X}</button></div>
);

// No words to show: the notebook illustration, a title and a line under it
export const EmptyState = ({ title, sub }) => (
  <div className="vempty" style={{ display: "flex" }}><img src="/img/notebook.jpg" alt="" width="120" height="120" />
    <p className="ve-title">{title}</p>
    <p className="ve-sub">{sub}</p></div>
);

// The small version in the Phrases slide-up
export const PhrasesEmpty = () => <div className="ph-empty"><img src="/img/notebook.jpg" alt="" width="56" height="56" /><p>No example phrases for this word yet.</p></div>;

// "See all 12 words" under a long word list
export const SeeAllButton = ({ count, hidden, onClick }) => (
  <button type="button" className="see-all" hidden={hidden} onClick={onClick}>{`See all ${count} words`}</button>
);
