import { use, useEffect, useRef, useState, Suspense } from "react";
import { useNavigate } from "react-router";
import Page from "../components/Page.jsx";
import NotFound from "./NotFound.jsx";
import Readings from "../components/card/Readings.jsx";
import Story from "../components/card/Story.jsx";
import LearnButton from "../components/card/LearnButton.jsx";
import { Section, RadicalTile, WordCard } from "../components/card/Sections.jsx";
import { StrokeButton, StrokeSheet } from "../components/card/StrokeOrder.jsx";
import { WordSheets, useWordSheets } from "../components/card/WordSheets.jsx";
import useCardGestures from "../hooks/useCardGestures.js";
import { cardResource } from "../lib/data.js";
import { put } from "../lib/storage.js";
import { useJapaneseVoice } from "../lib/audio.js";
import { RoundButton } from "../components/ui/RoundButton.jsx";
import { LevelPill } from "../components/ui/Tag.jsx";
import { CardPosition, CardBar, KanjiSquare, SwipeHint, EmptyState, SeeAllButton } from "../components/card/CardParts.jsx";

const CAP = 5;   // long word lists: 5 words, then "See all"

function CardView({ level, c }) {
  const k = c.kanji, deck = c.deck;
  useJapaneseVoice();
  const words = useWordSheets(c.words);
  const [strokesOpen, setStrokesOpen] = useState(false);
  const [allWords, setAllWords] = useState(false);
  const learn = useRef(null), card = useRef(null);
  const navigate = useNavigate();
  // Opening a card: remember it as where you left off (Continue on the deck page), and as read
  useEffect(() => {
    if (!deck) return;
    put("last:" + deck, k); put("lastat:" + deck, String(Date.now())); put("seen:" + k, "1");
  }, [deck, k]);
  const anyOpen = !!words.sheet || words.listOpen || strokesOpen;
  const hint = useCardGestures({ card, prev: c.prev, next: c.next, level, navigate, learn, anyOpen });

  const shown = c.vocab;
  return (
    <Page sheet="card" title={`${k} kanji card`} bodyClass={"card-page" + (c.prev ? " has-prev" : "") + (c.next ? " has-next" : "")} bodyData={deck ? { deck, kanji: k } : {}}>
      <main>
        {c.total >= 2 && <div className="top-row">
          <CardPosition position={c.position} total={c.total} />
          {deck && <RoundButton kind="close" to={`/${level}/index.html`} aria-label={`Close card, back to ${deck} kanji`} />}</div>}
        <div className="card-stack">
          <article className="card" ref={card}>
            <header><KanjiSquare kanji={k}>{c.strokes.length > 0 && <StrokeButton onOpen={() => setStrokesOpen(true)} />}</KanjiSquare>
              <div className="info"><LevelPill level={c.level} /><div className="meaning">{c.meaning || <span className="none">no meaning in data</span>}</div>
                <Readings readings={c.readings} /></div></header>
            {c.story && <Story kanji={k} stories={c.story} />}
            <div className="sections">
              <Section title="Radicals" count={c.radicals.length} cls="radicals" peek={c.radicals.length ? c.radicals.map(r => r.radical).join("  ") : null}>
                {c.radicals.length ? c.radicals.map((r, i) => (
                  <RadicalTile key={i} radical={r.radical} meaning={r.meaning} />
                )) : <p className="none">No radical data.</p>}
              </Section>
              <Section title="Vocabulary" count={shown.length} cls="vocab" peek={shown.length ? <>{shown.slice(0, 3).map(v => v.w).join(" · ")}{shown.length > 3 && <span className="sec-more">{`+${shown.length - 3} more`}</span>}</> : null}>
                {shown.length ? <>
                  {shown.map((v, i) => (
                    <WordCard key={v.id} word={v} capped={!allWords && i >= CAP} onOpen={() => words.openWord(v.id)} />
                  ))}
                  <SeeAllButton count={shown.length} hidden={allWords || shown.length <= CAP} onClick={() => setAllWords(true)} /></>
                : <EmptyState title={`No ${c.showLevel} words yet`} sub={c.where ? `This kanji has words at ${c.where}.` : "No vocabulary for this kanji."} />}
              </Section>
            </div>
          </article>
        </div>
        <CardBar level={level} prev={c.prev} next={c.next} onTurn={hint.turn}><LearnButton kanji={k} ref={learn} /></CardBar>
        <SwipeHint show={hint.show} onHide={hint.hide} />
      </main>
      <WordSheets s={words} />
      {c.strokes.length > 0 && <StrokeSheet kanji={k} strokes={c.strokes} open={strokesOpen} onClose={() => setStrokesOpen(false)} />}
    </Page>
  );
}

function CardData({ level, kanji }) {
  const c = use(cardResource(level, kanji));
  if (!c) return <NotFound />;
  return <CardView level={level} c={c} key={kanji} />;
}

export default function Card({ level, kanji }) {
  return <Suspense fallback={null}><CardData level={level} kanji={kanji} /></Suspense>;
}
