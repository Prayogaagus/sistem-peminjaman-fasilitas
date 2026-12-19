import styles from "./WaveDivider.module.css";

export default function WaveDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`${styles.wrapper} ${className}`}>
      <svg className={styles.wave} preserveAspectRatio="none" viewBox="0 0 1200 64" focusable="false">
        <defs>
          <linearGradient id="pkp-wave-gradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--pkp-orange)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--pkp-orange)" stopOpacity=".72" />
            <stop offset="100%" stopColor="var(--pkp-orange)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 25C190 61 292 5 481 24s276 42 435 10S1092 4 1200 30" />
        <path d="M0 42c159-30 303 21 468 4s308-44 456-10 197 21 276-2" />
        <circle cx="594" cy="31" r="4" />
        <circle className={styles.peachDot} cx="614" cy="28" r="3" />
      </svg>
    </div>
  );
}
