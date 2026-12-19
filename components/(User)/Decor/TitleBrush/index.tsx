import styles from "./TitleBrush.module.css";

export default function TitleBrush({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`${styles.brush} ${className}`} viewBox="0 0 320 20" focusable="false">
      <path d="M4 13C76 9 144 11 221 8c34-1 67-3 94-2-52 7-130 9-203 11-42 1-77 0-108-4Z" fill="currentColor" />
    </svg>
  );
}
