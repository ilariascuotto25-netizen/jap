import { WordCard, RadicalTile } from "./Sections.jsx";
import { figma } from "../../stories/figma.js";

export default {
  title: "Card/Word card",
  component: WordCard,
  args: { word: { id: 28, w: "二十歳", r: "はたち", m: "20 years old", level: "N5" }, capped: false },
  argTypes: { onOpen: { action: "open word slide-up" } },
  render: args => <div className="vocab"><WordCard {...args} /></div>,
  parameters: { docs: { description: { component: "One vocabulary word: reading, word, meaning. The whole card is tappable and opens the word's slide-up; it tints while pressed." } } },
};

export const Default = { parameters: figma("80:204"),};
export const LongMeaning = { parameters: figma("80:204"), args: { word: { id: 21, w: "来る", r: "くる", m: "to come (spatially or temporally); to approach; to arrive", level: "N5" } } };
export const KanaInWord = { parameters: figma("80:204"), args: { word: { id: 26, w: "さ来年", r: "さらいねん", m: "year after next", level: "N5" } } };

export const RadicalTiles = {
  name: "Radical tiles",
  render: () => <div className="radicals"><RadicalTile radical="二" meaning="two" /><RadicalTile radical="⺌/⺍" meaning="little, small" /><RadicalTile radical="｜" meaning="" /></div>,
  parameters: { ...figma("2:53"), docs: { description: { story: "A radical tile: the glyph on a tinted square and its meaning; a dash when the data has no meaning. Wide glyphs like ⺌/⺍ stay on one line." } } },
};
