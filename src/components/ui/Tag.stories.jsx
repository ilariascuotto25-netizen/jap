import { Tag, LevelPill } from "./Tag.jsx";

export default {
  title: "Core components/Tag",
  component: Tag,
  parameters: { sheet: "level", bodyClass: "deck-page main-page level-page", frame: "none", docs: { description: { component: "Small rounded labels: how many are learned (mint), Coming soon (grey), and the JLPT level next to a kanji's meaning." } } },
};

export const Learned = { render: () => <Tag>12 learned</Tag> };
export const ComingSoon = { render: () => <Tag kind="soon">Coming soon</Tag> };
export const SecondTry = { name: "Right on 2nd try", render: () => <Tag>Right on 2nd try</Tag> };
export const Level = { name: "Level pill (N5)", render: () => <LevelPill level="N5" />, parameters: { sheet: "card", bodyClass: "card-page" } };
export const Unrated = { name: "Level pill, no level", render: () => <LevelPill level="unrated" />, parameters: { sheet: "card", bodyClass: "card-page" } };
