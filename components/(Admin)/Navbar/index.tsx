
import styles from "./navbar.module.css";

export default function Navbar() {
  return (
    <header className={styles.navbar}>
      <div className={styles.searchContainer}>
        <input
          type="search"
          placeholder="Cari Peminjam atau fasilitas"
          aria-label="Cari peminjam atau fasilitas"
          className={styles.searchInput}
        />

        <button
          type="button"
          className={styles.searchButton}
          aria-label="Cari"
        >
          ⌕
        </button>
      </div>

      <button
        type="button"
        className={styles.addButton}
      >
        <span>+</span>
        Tambah Fasilitas
      </button>

      <button
        type="button"
        className={styles.notificationButton}
        aria-label="Notifikasi"
      >
        ♟
      </button>

      <div className={styles.adminProfile}>
        <div className={styles.avatar}>A</div>

        <div className={styles.adminInfo}>
          <strong>Admin</strong>
          <span>admin@gmail.com</span>
        </div>
      </div>
    </header>
  );
}
