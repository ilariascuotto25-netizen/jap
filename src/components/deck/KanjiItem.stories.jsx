import { KanjiRow, KanjiTile } from "./KanjiItem.jsx";

const base = { level: "N5", kanji: "学", learned: false, read: false, current: false };

export default {
  title: "Deck/Kanji row and tile",
  component: KanjiRow,
  parameters: { sheet: "deck", bodyClass: "deck-page", frame: "none", docs: { description: { component: "A kanji in the deck: a row in List view, a tile in Grid view. Opened kanji are tinted, learned ones get a mint check, and the one you're on is outlined." } } },
};

export const Rows = { name: "Rows, every state", render: () => <div className="deck-list">
  <KanjiRow {...base} kanji="日" meaning="day, sun, Japan" />
  <KanjiRow {...base} kanji="一" meaning="one" read />
  <KanjiRow {...base} kanji="国" meaning="country" read learned />
  <KanjiRow {...base} kanji="人" meaning="person" read current /></div> };
export const Tiles = { name: "Tiles, every state", render: () => <div className="deck-grid">
  <KanjiTile {...base} kanji="日" meaning="day" />
  <KanjiTile {...base} kanji="一" meaning="one" read />
  <KanjiTile {...base} kanji="国" meaning="country" read learned />
  <KanjiTile {...base} kanji="人" meaning="person" read current /></div> };
export const Row = { name: "Row (controls)", args: { ...base, meaning: "study, learning", read: true }, render: a => <div className="deck-list"><KanjiRow {...a} /></div> };
export const Tile = { name: "Tile (controls)", args: { ...base, meaning: "study", read: true }, render: a => <div className="deck-grid"><KanjiTile {...a} /></div> };
