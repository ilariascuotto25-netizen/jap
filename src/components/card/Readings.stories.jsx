import Readings from "./Readings.jsx";

export default {
  title: "Card/Readings",
  component: Readings,
  parameters: { docs: { description: { component: "On and Kun readings next to the kanji. Up to five show as they are; more show two of each and a \"+N more\" that opens the rest in place." } } },
};

export const Short = { args: { readings: { on: [{ kana: "ガク", romaji: "gaku" }], kun: [{ kana: "まな.ぶ", romaji: "manabu" }] } } };
export const Long = { name: "Long (来, +3 more)", args: { readings: {
  on: [{ kana: "ライ", romaji: "rai" }, { kana: "タイ", romaji: "tai" }],
  kun: [{ kana: "く.る", romaji: "kuru" }, { kana: "きた.る", romaji: "kitaru" }, { kana: "きた.す", romaji: "kitasu" }, { kana: "き", romaji: "ki" }, { kana: "こ", romaji: "ko" }] } } };
export const NoKun = { args: { readings: { on: [{ kana: "ニ", romaji: "ni" }], kun: [] } } };
