import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-docs",
    "@storybook/addon-mcp",
    "@storybook/addon-a11y"
  ],
  // the app's public folder: images (/img/notebook.jpg), icons and audio
  "staticDirs": ["../public"],
  "framework": "@storybook/react-vite",
  // sidebar order (Storybook 11 reads it here, not from preview's parameters.options.storySort)
  "storySorts": [{ order: ["Welcome", "Foundations", ["Tokens", "Icons"], "Core components", ["Button", "Round button", "Chip", "Tag", "Dialog"],
    "Japanese text", "Card", "Slide-ups", "Home", "Deck", "Quiz", "Pages", ["Home", "Level", "Deck", "Kanji card", "Quiz"]] }],
  // the app's PWA plugin has no place in Storybook
  async viteFinal(config) {
    config.plugins = (config.plugins || []).flat().filter(p => !(p && p.name && p.name.startsWith("vite-plugin-pwa")));
    return config;
  }
});
