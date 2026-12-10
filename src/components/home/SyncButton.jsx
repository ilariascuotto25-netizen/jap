const SYNC_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" />
  </svg>
);

// Sync on Home: opens the dialog that moves progress to another device
export const SyncButton = ({ onClick }) => (
  <button type="button" className="sync-btn" id="transfer-btn" aria-haspopup="dialog" aria-label="Sync progress between devices" onClick={onClick}>{SYNC_ICON}<span>Sync</span></button>
);
