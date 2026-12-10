import { definePreview } from '@storybook/react-vite'
import addonDocs from '@storybook/addon-docs';
import { MemoryRouter } from "react-router";
import Page from "../src/components/Page.jsx";
import addonA11y from "@storybook/addon-a11y";

// Every story renders the way the app does: inside <Page>, so it gets its page's own stylesheet and body class.
//   parameters.sheet   which page stylesheet (card, deck, level, home, quiz); default card
//   parameters.frame   "card": inside the white kanji card, as on the card page; "none": straight on the page;
//                      "page": a whole page component that brings its own <Page> (the quiz)
//   parameters.bodyClass the page's body class when its rules need it (deck-page, quiz-page); default "<sheet>-page"
//   parameters.storage saved progress to fake (localStorage keys), e.g. { "learned:学": "1" }; cleared after
const withApp = (Story, { parameters: p }) => {
  const sheet = p.sheet || "card";
  try { localStorage.clear(); for (const [k, v] of Object.entries(p.storage || {})) localStorage.setItem(k, v); } catch {}
  const frame = p.frame || "card";
  if (frame === "page") return <MemoryRouter><Story /></MemoryRouter>;
  return (
    <MemoryRouter>
      <Page sheet={sheet} title="Manabi · Storybook" bodyClass={(p.bodyClass || sheet + "-page") + " sb-page"}>
        <div style={{ maxWidth: 420, margin: "0 auto", padding: 16 }}>
          {frame === "card" ? <article className="card" style={{ height: "auto", padding: 20 }}><Story /></article> : <Story />}
        </div>
      </Page>
    </MemoryRouter>
  );
};

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  decorators: [withApp],
  parameters: {
    layout: "fullscreen",
    options: { storySort: { order: ["Welcome", "Foundations", ["Tokens", "Icons"], "UI", ["Button", "Round button", "Chip", "Tag", "Dialog"], "Japanese text", "Card", "Slide-ups", "Home", "Deck", "Quiz", "Pages", ["Home", "Level", "Deck", "Kanji card", "Quiz"]] } },
    backgrounds: { disable: true },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
