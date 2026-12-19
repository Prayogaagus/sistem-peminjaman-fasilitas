import styles from "./Blob.module.css";

type BlobProps = { className?: string; variant?: "orange" | "peach" };

export default function Blob({ className = "", variant = "orange" }: BlobProps) {
  return (
    <svg aria-hidden="true" className={`${styles.blob} ${styles[variant]} ${className}`} viewBox="0 0 280 280" focusable="false">
      <path d="M56 18C91-1 134 7 162 27c25 18 30 43 52 61 29 24 57 41 54 78-4 43-32 73-72 91-38 17-79 12-111-10-25-18-29-43-50-63C13 164-5 141 2 107 8 70 23 37 56 18Z" fill="currentColor" />
    </svg>
  );
}
