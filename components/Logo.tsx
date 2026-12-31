export default function Logo() {
  return (
    <span className="logo">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#35D6E8" /><stop offset="1" stopColor="#786BFF" /></linearGradient></defs>
        <path d="M17 1 31 9v16l-14 8L3 25V9Z" fill="url(#lg)" /><path d="m10 17 5 5 10-11" fill="none" stroke="#fff" strokeWidth="3.5" />
      </svg>
      BriefReady AI
    </span>
  );
}
