// Icons shared by several pages, as they were inlined in the static pages (Figma exports).

const asset = { preserveAspectRatio: "none", overflow: "visible", style: { display: "block" }, fill: "none", xmlns: "http://www.w3.org/2000/svg" };

export const ChevronRight = () => (
  <span className="icon " aria-hidden="true">
    <svg {...asset} width="10" height="10" viewBox="0 0 10 10">
      <g id="icon/chevron-right"><path id="Vector" d="M3.5 1.5L7 5L3.5 8.5" strokeWidth="2" strokeLinecap="square" stroke="#261C76" /></g>
    </svg>
  </span>
);

export const SectionChevron = () => (
  <span className="icon sec-chev" aria-hidden="true">
    <svg {...asset} width="10" height="10" viewBox="0 0 10 10">
      <g id="chevron-down"><path id="Vector" d="M2.5 3.75L5 6.25L7.5 3.75" strokeWidth="2" strokeLinecap="round" stroke="#261C76" /></g>
    </svg>
  </span>
);

export const AudioPlay = () => (
  <span className="icon " aria-hidden="true">
    <svg {...asset} width="16" height="16" viewBox="0 0 16 16">
      <g id="Audio / Play">
        <path id="Circle" d="M15.3333 8C15.3333 12.0501 12.0501 15.3333 8 15.3333C3.94991 15.3333 0.666667 12.0501 0.666667 8C0.666667 3.94991 3.94991 0.666667 8 0.666667C12.0501 0.666667 15.3333 3.94991 15.3333 8Z" strokeWidth="1.33333" stroke="#261C76" />
        <path id="Play" d="M6.39998 4.66667L11.0667 8L6.39998 11.3333V4.66667Z" fill="#261C76" />
      </g>
    </svg>
  </span>
);

export const BackIcon = () => (
  <span className="icon" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 10 10" fill="none">
      <path d="M8.5 5H1.5M4.5 1.5L1 5L4.5 8.5" stroke="#310A3E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

export const CloseIcon = () => (
  <span className="icon" aria-hidden="true">
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 2L10 10M10 2L2 10" stroke="#310A3E" strokeWidth="2" strokeLinecap="square" />
    </svg>
  </span>
);

// Solid circled check; the circle's colour comes from CSS (.learn-bg)
export const CheckIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
    <circle className="learn-bg" cx="14" cy="14" r="13.25" />
    <path d="M8.5 14.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Filled check used in results and dialogs (full-size circle)
export const DoneCheck = ({ size = 20, className }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
    <circle className="learn-bg" cx="14" cy="14" r="14" />
    <path d="M8.5 14.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

const SPARKLE = (
  <svg viewBox="0 0 10 10" aria-hidden="true">
    <path d="M5 0c.4 2.6 1.4 3.6 5 5-3.6 1.4-4.6 2.4-5 5-.4-2.6-1.4-3.6-5-5 3.6-1.4 4.6-2.4 5-5z" fill="currentColor" />
  </svg>
);
export const AiTag = ({ off }) => <span className={"ai-tag" + (off ? " off" : "")}>{SPARKLE}AI</span>;
