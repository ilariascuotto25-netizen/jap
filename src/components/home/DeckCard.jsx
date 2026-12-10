import { Link } from "react-router";
import { ChevronRight, AiTag } from "../icons.jsx";
import { Tag } from "../ui/Tag.jsx";

const OUTLINE_LOCK = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

// The soft 3D purple square on a level or module card: a level name (N5) or a glyph (字, 人間)
export const LevelBadge = ({ level, glyph }) => level
  ? <span className="dc-level">{level}</span>
  : <span className={"dc-level" + (glyph.length > 1 ? " dc-level-small" : " dc-level-glyph")} lang="ja" aria-hidden="true">{glyph}</span>;

// A card that opens a level (Home) or a study module (level page): badge, title, a "learned" tag, an optional line under it
export const DeckCard = ({ to, level, glyph, title, learned, meta, ...rest }) => (
  <Link className="deck-card" to={to} {...rest}><LevelBadge level={level} glyph={glyph} /><span className="dc-body">
    <span className="dc-head"><span className="dc-title">{title}</span><Tag className={level ? "learned-count" : undefined}>{learned} learned</Tag></span>
    {meta && <span className="dc-meta">{meta}</span>}</span><ChevronRight /></Link>
);

// A study module that isn't ready yet (Grammar, Vocabulary, Conversation): greyed out, "Coming soon"
export const ModuleSoon = ({ glyph, title, desc, ai }) => (
  <div className="ms-row" aria-disabled="true"><LevelBadge glyph={glyph} /><div className="ms-body">
    <div className="ms-head"><p className="ms-title">{title}</p>{ai && <AiTag off />}</div>
    <p className="ms-desc">{desc}</p></div><Tag kind="soon">Coming soon</Tag></div>
);

// The locked levels on Home, in one strip
export const UpcomingLevels = ({ levels }) => (
  <div className="upcoming"><span className="up-label">{OUTLINE_LOCK}Upcoming levels</span>
    <span className="up-pills">{levels.map(l => <span className="up-pill" key={l}>{l}</span>)}</span></div>
);
