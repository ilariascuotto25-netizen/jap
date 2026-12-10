import { CardPosition, CardBar, KanjiSquare, SwipeHint, EmptyState, PhrasesEmpty, SeeAllButton } from "./CardParts.jsx";
import LearnButton from "./LearnButton.jsx";
import { StrokeButton } from "./StrokeOrder.jsx";

export default {
  title: "Card/Card parts",
  parameters: { bodyClass: "card-page", frame: "none", docs: { description: { component: "The rest of the kanji card: where you are in the deck, the big kanji with its stroke-order button, the bottom bar, the swipe hint, empty states and See all." } } },
};

export const Position = { name: "Position (30 of 79)", render: () => <div className="top-row"><CardPosition position={30} total={79} /></div> };
export const PositionStart = { name: "Position (first card)", render: () => <div className="top-row"><CardPosition position={1} total={79} /></div> };
export const Kanji = { name: "Kanji square with stroke order", render: () => <div className="card" style={{ height: "auto", padding: 20 }}><header><KanjiSquare kanji="学"><StrokeButton onOpen={() => {}} /></KanjiSquare></header></div> };
export const Bar = { name: "Bottom bar", render: () => <CardBar level="N5" prev="字" next="校"><LearnButton kanji="学" /></CardBar> };
export const BarFirst = { name: "Bottom bar, first card", render: () => <CardBar level="N5" prev={null} next="一"><LearnButton kanji="日" /></CardBar> };
export const Swipe = { name: "Swipe hint", render: () => <div style={{ position: "relative", height: 80 }}><SwipeHint show onHide={() => {}} /></div> };
export const Empty = { name: "Empty state (no words)", render: () => <div className="card" style={{ height: "auto", padding: 20 }}><div className="vocab"><EmptyState title="No N5 words yet" sub="This kanji has words at N4." /></div></div> };
export const EmptySmall = { name: "Empty state, small (no phrases)", render: () => <div className="card" style={{ height: "auto", padding: 20 }}><PhrasesEmpty /></div> };
export const SeeAll = { name: "See all words", render: () => <div className="vocab"><SeeAllButton count={12} onClick={() => {}} /></div> };
