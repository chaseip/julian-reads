export function Speaker({ onTap }: { onTap: () => void }) {
  return (
    <button className="speaker" aria-label="Hear it again" onClick={onTap}>
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 18v12h8l10 9V9L16 18z" fill="currentColor" />
        <path d="M33 18q5 6 0 12M38 12q10 12 0 24" />
      </svg>
    </button>
  )
}
