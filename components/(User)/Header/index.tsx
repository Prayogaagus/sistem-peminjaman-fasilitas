"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AccountMenu from "./AccountMenu";
import styles from "./Header.module.css";

const navigation = [
  { id: "beranda", label: "Beranda" },
  { id: "tempat", label: "Tempat" },
  { id: "peminjaman", label: "Peminjaman" },
  { id: "bantuan", label: "Bantuan" },
] as const;
type SectionId = typeof navigation[number]["id"];

export default function Header({ nama, email, role }: { nama?: string; email?: string; role?: "admin" | "peminjam" }) {
  const pathname = usePathname();
  const home = pathname === "/beranda";
  const [homeActive, setHomeActive] = useState<SectionId>("beranda");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState<{ x: number; width: number } | null>(null);
  const links = useRef<HTMLDivElement>(null);
  const lockUntil = useRef(0);
  const active = home ? homeActive : pathname.startsWith("/tempat") ? "tempat"
    : pathname.startsWith("/peminjaman") ? "peminjaman" : null;

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      setScrolled(window.scrollY > 8);
      if (!home || performance.now() < lockUntil.current) return;
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (bottom && document.documentElement.scrollHeight > window.innerHeight + 2) {
        setHomeActive("bantuan");
        return;
      }
      let current: SectionId = "beranda";
      for (const item of navigation) {
        const section = document.getElementById(item.id);
        if (section && section.getBoundingClientRect().top <= window.innerHeight * .4) current = item.id;
      }
      setHomeActive(current);
    }
    function schedule() { if (!frame) frame = window.requestAnimationFrame(update); }
    if (home) {
      const hash = window.location.hash.slice(1);
      const target = navigation.find(item => item.id === hash || (hash === "hero" && item.id === "beranda"));
      if (target) {
        lockUntil.current = performance.now() + 900;
        frame = window.requestAnimationFrame(() => { setHomeActive(target.id); update(); });
      } else lockUntil.current = 0;
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [home]);

  useEffect(() => {
    const container = links.current;
    if (!container) return;
    let cancelled = false;
    function measure() {
      if (cancelled || !container) return;
      const link = container.querySelector<HTMLElement>(`[data-s="${active}"]`);
      if (!link || !link.offsetWidth) { setIndicator(null); return; }
      setIndicator(previous => previous?.x === link.offsetLeft && previous.width === link.offsetWidth
        ? previous : { x: link.offsetLeft, width: link.offsetWidth });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure);
    document.fonts.ready.then(measure);
    return () => { cancelled = true; observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [active]);

  function navigate(id: SectionId, timeStamp: number) {
    setMenuOpen(false);
    setHomeActive(id);
    lockUntil.current = timeStamp + 900;
    window.setTimeout(() => {
      if (home) window.dispatchEvent(new Event("scroll"));
    }, 910);
  }

  const navLink = (item: typeof navigation[number], mobile = false) => (
    <Link key={item.id} href={home ? `#${item.id}` : `/beranda#${item.id}`}
      data-s={item.id} aria-current={active === item.id ? "true" : undefined}
      className={`${mobile ? styles.mobileLink : styles.navLink} ${active === item.id ? styles.active : ""}`}
      onClick={event => navigate(item.id, event.timeStamp)}>{item.label}</Link>
  );
  const account = (mobile = false) => (
    nama ? <AccountMenu nama={nama} email={email} role={role} mobile={mobile} onNavigate={() => setMenuOpen(false)} /> :
      <Link className={mobile ? styles.mobileAccount : styles.account} href="/masuk" onClick={() => setMenuOpen(false)}>
        <UserRound size={18} aria-hidden="true" /><span>Masuk/Daftar</span>
      </Link>
  );

  return <div className={styles.headerSpace} data-signed-in={!!nama}>
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`} data-home={home}>
    <div className={styles.inner}>
      <Link className={styles.brand} href={home ? "#beranda" : "/beranda"} aria-label="PKP Venue, Beranda"
        onClick={event => navigate("beranda", event.timeStamp)}>
        <span className={styles.logo}><Image src="/assets/Logo Pemkot.png" alt="" width={34} height={34} /></span>
        <span>PKP <strong>Venue</strong></span>
      </Link>
      <nav aria-label="Navigasi utama" className={styles.nav}>
        <div className={styles.links} ref={links} data-ready={!!indicator}>
          {indicator && active && <span className={styles.ind} aria-hidden="true"
            style={{ width: indicator.width, transform: `translateX(${indicator.x}px)` }} />}
          {navigation.map(item => navLink(item))}
        </div>
        <div id="public-menu" className={styles.mobilePanel} hidden={!menuOpen}>
          {navigation.map(item => navLink(item, true))}
          {account(true)}
        </div>
      </nav>
      <div className={styles.desktopAccount}>{account()}</div>
      <button type="button" className={styles.toggle} aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={menuOpen} aria-controls="public-menu" onClick={() => setMenuOpen(value => !value)}>
        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
    </div>
    </header>
  </div>;
}
