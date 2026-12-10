import { DeckCard, ModuleSoon, UpcomingLevels, LevelBadge } from "./DeckCard.jsx";
import { SyncButton } from "./SyncButton.jsx";

export default {
  title: "Home/Level cards",
  component: DeckCard,
  parameters: { sheet: "level", bodyClass: "deck-page main-page level-page", frame: "none", docs: { description: { component: "Cards on Home and on a level's page: a level (N5) or a study module (Kanji), the modules still to come, the locked levels, and Sync." } } },
};

export const Level = { name: "Level card (Home)", render: () => <nav className="decks"><DeckCard to="/N5/level.html" level="N5" title="N5 JLPT" learned={12} /></nav>, parameters: { sheet: "home", bodyClass: "deck-page main-page" } };
export const Module = { name: "Module card (level page)", render: () => <nav className="decks"><DeckCard to="/N5/index.html" glyph="字" title="Kanji" learned={12} meta="79 kanji" /></nav> };
export const Soon = { name: "Modules coming soon", render: () => <div className="modules-soon">
  <ModuleSoon glyph="は" title="Grammar" desc="Particles and sentence patterns" />
  <ModuleSoon glyph="人間" title="Vocabulary" desc="Words by topic" />
  <ModuleSoon glyph="^_^" title="Conversation" desc="Role-play with an AI partner" ai /></div> };
export const Badges = { name: "Badges", render: () => <div style={{ display: "flex", gap: 12 }}><LevelBadge level="N5" /><LevelBadge glyph="字" /><LevelBadge glyph="人間" /></div> };
export const Upcoming = { name: "Upcoming levels", render: () => <UpcomingLevels levels={["N4", "N3", "N2", "N1"]} />, parameters: { sheet: "home", bodyClass: "deck-page main-page" } };
export const Sync = { name: "Sync button", render: () => <SyncButton onClick={() => {}} />, parameters: { sheet: "home", bodyClass: "deck-page main-page" } };
