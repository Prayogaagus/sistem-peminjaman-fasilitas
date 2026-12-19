import styles from "./Splat.module.css";

type SplatProps = { className?: string; mirrored?: boolean };

export default function Splat({ className = "", mirrored = false }: SplatProps) {
  return (
    <svg aria-hidden="true" className={`${styles.splat} ${mirrored ? styles.mirrored : ""} ${className}`} viewBox="0 0 160 110" focusable="false">
      <path className={styles.mark} d="M18 51c8-6 14-5 21-10 5-4 6-13 13-15 6-2 13 6 20 5 9-1 15-12 24-9 9 2 9 14 17 18 8 4 19-1 24 6 6 8-1 17 1 26 2 8 13 15 8 22-5 8-16 3-24 6-9 4-13 17-22 16-9-1-12-13-20-17-9-4-20 2-27-4-7-7-2-18-6-26-4-8-17-9-19-18-1-1 0-1 0 0Z" />
      <circle className={styles.dot} cx="25" cy="22" r="4" />
      <circle className={styles.peachDot} cx="140" cy="31" r="5" />
      <path className={styles.stroke} d="M119 11c11 3 17 9 21 17" />
    </svg>
  );
}
