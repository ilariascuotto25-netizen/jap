import HeroCard from "./HeroCard.jsx";

export default {
  title: "Home/Hero card",
  component: HeroCard,
  args: { title: "Start with N5", text: "Begin your Japanese journey with the basics.", img: "/img/fuji-brush.jpg", alt: "Brush painting of Mount Fuji at dawn", cta: "Open N5", to: "/N5/level.html" },
  parameters: { sheet: "home", frame: "none", docs: { description: { component: "White hero card: illustration, title, one line and a full-width plum button. Used on Home and on each level's page." } } },
};

export const Home = {};
export const Level = { name: "Level page (plain art)", args: { title: "Your first 79 kanji", text: "The building blocks of everyday Japanese.", img: "/img/brush-ink.jpg", alt: "Brush painting of a calligraphy brush and an ink stroke", cta: "Start", to: "/N5/index.html", artCls: "plain" }, parameters: { sheet: "level" } };
