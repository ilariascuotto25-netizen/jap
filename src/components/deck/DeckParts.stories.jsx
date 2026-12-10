import { useState } from "react";
import ViewTabs from "./ViewTabs.jsx";
import { DeckAction } from "./DeckAction.jsx";

export default {
  title: "Deck/Switch and actions",
  parameters: { sheet: "deck", bodyClass: "deck-page", frame: "none", docs: { description: { component: "The List / Grid switch (arrow keys move between them) and the deck's two big buttons." } } },
};

export const ViewSwitch = { name: "List / Grid switch", render: () => { const [v, setV] = useState("list"); return <ViewTabs view={v} onChoose={setV} />; } };
export const Actions = { name: "Continue and Quiz", render: () => <div className="deck-actions"><DeckAction primary to="/N5/生.html">Continue · 生</DeckAction><DeckAction to="/N5/quiz.html">Quiz</DeckAction></div> };
export const Start = { name: "Start (first visit)", render: () => <div className="deck-actions"><DeckAction primary to="/N5/日.html">Start · 日</DeckAction><DeckAction to="/N5/quiz.html">Quiz</DeckAction></div> };
