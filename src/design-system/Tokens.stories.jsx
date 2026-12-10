import { Swatches, Shadows } from "./Tokens.jsx";

const H = ({ children }) => <h3 style={{ margin: "24px 0 10px", fontSize: 13, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--hover-strong)" }}>{children}</h3>;

export default {
  title: "Foundations/Tokens",
  parameters: { frame: "none", docs: { description: { component: "The app's design tokens: the CSS variables in the page stylesheets (src/styles). Values are read live, so in dark mode (your computer's setting) they show the dark values." } } },
};

export const Colours = {
  render: () => <>
    <H>Surfaces and text</H><Swatches names={["--bg", "--card", "--ink", "--muted", "--line", "--light-gray"]} />
    <H>Brand</H><Swatches names={["--brand", "--brand-soft", "--pick", "--pick-ink", "--hover-strong", "--hover-line", "--read-tint", "--pill"]} />
    <H>Learned</H><Swatches names={["--learn-on", "--learn-ink", "--learn-off", "--learn-off-hover"]} />
    <H>Parts of speech (phrases)</H><Swatches names={["--verb", "--verb-tint", "--verb-press", "--particle", "--particle-tint"]} />
    <H>Card stack and tags</H><Swatches names={["--stack-1", "--stack-2", "--stack-line", "--guide", "--tag", "--tag-ink", "--unrated"]} />
    <H>AI</H><Swatches names={["--ai", "--ai-tint", "--ai-ink"]} />
  </>,
};

export const Gradients = {
  render: () => <Swatches names={["--btn-grad", "--mint-grad", "--hero-grad", "--info-grad", "--tile-on", "--tile-off"]} />,
};

export const ShadowsAndGlows = {
  name: "Shadows and glows",
  render: () => <Shadows names={["--soft-shadow", "--shadow", "--btn-glow", "--tile-on-glow", "--tile-off-glow"]} />,
};

const T = ({ label, style, children }) => (
  <div style={{ display: "flex", gap: 16, alignItems: "baseline", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
    <span style={{ width: 140, flex: "none", fontSize: 12, color: "var(--muted)" }}>{label}</span><span style={{ color: "var(--ink)", ...style }}>{children}</span></div>
);
export const Type = {
  render: () => <>
    <T label="Logo · Fraunces 600 36" style={{ fontFamily: "Fraunces, Georgia, serif", fontWeight: 600, fontSize: 36 }}>Manabi <span style={{ fontFamily: "'Kaisei Tokumin', serif", color: "var(--hover-strong)" }}>学び</span></T>
    <T label="Phrase · 26 / 500" style={{ fontSize: 26, fontWeight: 500 }}>来月、私の弟は二十歳になります。</T>
    <T label="Word · 22 brand" style={{ fontSize: 22, color: "var(--brand)" }}>二十歳</T>
    <T label="Peek · 20 (radicals)" style={{ fontSize: 20 }}>冖  子  ⺌/⺍</T>
    <T label="Body · 15" style={{ fontSize: 15 }}>Two lines, one above the other: two.</T>
    <T label="Meaning · 14" style={{ fontSize: 14 }}>20 years old</T>
    <T label="Reading · 11 hover-strong" style={{ fontSize: 11, color: "var(--hover-strong)" }}>はたち</T>
    <p style={{ fontSize: 12, color: "var(--muted)" }}>Body text uses the system font (-apple-system, Hiragino Sans, Noto Sans JP).</p>
  </>,
};
