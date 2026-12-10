import Readings from "./Readings.jsx";
import { figma } from "../../stories/figma.js";

export default {
  title: "Card/Readings",
  component: Readings,
  parameters: { docs: { description: { component: "On and Kun readings next to the kanji. Up to five show as they are; more show two of each and a \"+N more\" that opens the rest in place." } } },
};

export const Short = { parameters: figma("190:628"), args: { readings: { on: [{ kana: "ガク", romaji: "gaku" }], kun: [{ kana: "まな.ぶ", romaji: "manabu" }] } } };
export const Long = { parameters: figma("427:1623"), name: "Long (来, +3 more)", args: { readings: {
  on: [{ kana: "ライ", romaji: "rai" }, { kana: "タイ", romaji: "tai" }],
  kun: [{ kana: "く.る", romaji: "kuru" }, { kana: "きた.る", romaji: "kitaru" }, { kana: "きた.す", romaji: "kitasu" }, { kana: "き", romaji: "ki" }, { kana: "こ", romaji: "ko" }] } } };
export const NoKun = { parameters: figma("190:628"), args: { readings: { on: [{ kana: "ニ", romaji: "ni" }], kun: [] } } };
