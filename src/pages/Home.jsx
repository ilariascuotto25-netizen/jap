import { useReducer } from "react";
import { Link } from "react-router";
import Page from "../components/Page.jsx";
import HeroCard from "../components/HeroCard.jsx";
import Credits from "../components/Credits.jsx";
import useTransfer from "../hooks/useTransfer.jsx";
import { ChevronRight } from "../components/icons.jsx";
import { index } from "../lib/data.js";
import { isLearned } from "../lib/storage.js";

const OUTLINE_LOCK = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

// The Manabi home: a level with a deck gets a card that opens its level page, with how many kanji are
// learned; the locked levels share one "Upcoming" strip.
export default function Home() {
  const [, refresh] = useReducer(n => n + 1, 0);   // after progress is brought in, recount
  const [syncButton, syncDialog] = useTransfer(index.decks, refresh);
  const levels = Object.keys(index.decks), first = levels[0] || "N5", count = (index.decks[first] || []).length;
  return (
    <Page sheet="home" title="Manabi 学び · Learn Japanese kanji" bodyClass="deck-page main-page">
      <main>
        <header className="main-top"><div className="deck-head main-head"><h1 className="logo">Manabi <span className="logo-ja" lang="ja">学び</span></h1>{syncButton}</div>
          <p className="main-sub">Japanese, one step at a time.</p></header>
        <HeroCard title={`Start with ${first}`} text={`Begin your Japanese journey with ${count} essential kanji, vocabulary, and native audio.`}
                  img="/img/fuji-brush.jpg" alt="Brush painting of Mount Fuji at dawn" cta={`Open ${first} deck`} to={`/${first}/index.html`} />
        <section className="levels" aria-labelledby="levels-h"><h2 id="levels-h">Levels</h2>
          <nav className="decks" aria-label="JLPT levels">
            {levels.map(level => (
              <Link className="deck-card" to={`/${level}/level.html`} data-level={level} key={level}>
                <span className="dc-level">{level}</span><span className="dc-body"><span className="dc-head">
                  <span className="dc-title">{level} JLPT</span>
                  <span className="tag tag-learned learned-count">{index.decks[level].filter(isLearned).length} learned</span>
                </span></span><ChevronRight /></Link>
            ))}
          </nav>
          {index.locked.length > 0 && (
            <div className="upcoming"><span className="up-label">{OUTLINE_LOCK}Upcoming levels</span>
              <span className="up-pills">{index.locked.map(l => <span className="up-pill" key={l}>{l}</span>)}</span></div>
          )}
        </section>
        <Credits />
        {syncDialog}
      </main>
    </Page>
  );
}
