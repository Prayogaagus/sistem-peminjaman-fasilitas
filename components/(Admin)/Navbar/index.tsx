
"use client";

import { useState } from "react";
import styles from "./navbar.module.css";
import AddFacilityModal from "../Dashboard/TambahFasilitas";
import { FaBell, FaChevronRight, FaUserTie } from "react-icons/fa6";

const notifications = [
  {
    id: 1,
    message: "Ada permohonan peminjaman fasilitas terbaru",
    date: "19 Oktober 2026",
  },
  {
    id: 2,
    message: "Ada Evaluasi terbaru",
    date: "18 Oktober 2026",
  },
  {
    id: 3,
    message: "Ada permohonan peminjaman fasilitas terbaru",
    date: "19 Oktober 2026",
  },
];

export default function Navbar() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  return (
    <>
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
          onClick={() => setIsModalOpen(true)}
        >
          <span>+</span>
          Tambah Fasilitas
        </button>

        {/* Notifikasi */}
        <div className={styles.notificationWrapper}>
          <button
            type="button"
            className={styles.notificationButton}
            aria-label="Notifikasi"
            aria-expanded={isNotificationOpen}
            onClick={() =>
              setIsNotificationOpen(!isNotificationOpen)
            }
          >
            <FaBell />
          </button>

          {isNotificationOpen && (
            <div className={styles.notificationPopup}>
              <div className={styles.notificationHeader}>
                <button
                  type="button"
                  className={styles.notificationClose}
                  aria-label="Tutup notifikasi"
                  onClick={() => setIsNotificationOpen(false)}
                >
                  <FaChevronRight />
                </button>

                <h3>Notifikasi</h3>
              </div>

              <div className={styles.notificationBody}>
                <div className={styles.notificationList}>
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={styles.notificationItem}
                    >
                      <div className={styles.notificationAvatar}>
                        <FaUserTie />
                      </div>

                      <div className={styles.notificationContent}>
                        <div className={styles.notificationMessage}>
                          <span className={styles.notificationDot}></span>
                          <strong>{notification.message}</strong>
                        </div>

                        <span className={styles.notificationDate}>
                          {notification.date}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={styles.adminProfile}>
          <div className={styles.avatar}>A</div>

          <div className={styles.adminInfo}>
            <strong>Admin</strong>
            <span>admin@gmail.com</span>
          </div>
        </div>
      </header>

      {isModalOpen && (
        <AddFacilityModal
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
