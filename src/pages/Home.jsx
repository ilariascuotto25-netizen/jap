import { useReducer } from "react";
import Page from "../components/Page.jsx";
import HeroCard from "../components/HeroCard.jsx";
import Credits from "../components/Credits.jsx";
import useTransfer from "../hooks/useTransfer.jsx";
import { index } from "../lib/data.js";
import { isLearned } from "../lib/storage.js";
import { DeckCard, UpcomingLevels } from "../components/home/DeckCard.jsx";

// The Manabi home: a level with a deck gets a card that opens its level page, with how many kanji are
// learned; the locked levels share one "Upcoming" strip.
export default function Home() {
  const [, refresh] = useReducer(n => n + 1, 0);   // after progress is brought in, recount
  const [syncButton, syncDialog] = useTransfer(index.decks, refresh);
  const levels = Object.keys(index.decks), first = levels[0] || "N5";
  return (
    <Page sheet="home" title="Manabi 学び · Learn Japanese kanji" bodyClass="deck-page main-page">
      <main>
        <header className="main-top"><div className="deck-head main-head"><h1 className="logo">Manabi <span className="logo-ja" lang="ja">学び</span></h1>{syncButton}</div>
          <p className="main-sub">Japanese, one step at a time.</p></header>
        <HeroCard title={`Start with ${first}`} text="Begin your Japanese journey with the basics."
                  img="/img/fuji-brush.jpg" alt="Brush painting of Mount Fuji at dawn" cta={`Open ${first}`} to={`/${first}/level.html`} />
        <section className="levels" aria-labelledby="levels-h"><h2 id="levels-h">Levels</h2>
          <nav className="decks" aria-label="JLPT levels">
            {levels.map(level => (
              <DeckCard to={`/${level}/level.html`} data-level={level} key={level} level={level} title={`${level} JLPT`} learned={index.decks[level].filter(isLearned).length} />
            ))}
          </nav>
          {index.locked.length > 0 && (
            <UpcomingLevels levels={index.locked} />
          )}
        </section>
        <Credits />
        {syncDialog}
      </main>
    </Page>
  );
}
