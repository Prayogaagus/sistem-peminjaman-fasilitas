import type { ReactNode } from "react";
import { Building2, LogOut, Mail, Phone, ShieldCheck } from "lucide-react";
import { keluarAction } from "@/app/(Auth)/actions";
import type { PenggunaRow } from "@/types/venue";
import Button from "../Button";
import styles from "./ProfileDashboard.module.css";

export default function AccountCard({ user, admin = false, children }: { user: PenggunaRow; admin?: boolean; children: ReactNode }) {
  const initials = user.nama_lengkap.trim().split(/\s+/).slice(0, 2).map(name => name.charAt(0)).join("").toUpperCase();

  return (
    <section className={styles.profileCard} aria-labelledby="account-name">
      <div className={styles.identity}>
        <div className={styles.avatar} aria-hidden="true">{initials}</div>
        <div>
          <h2 id="account-name">{user.nama_lengkap}</h2>
          {(admin || user.terverifikasi) && (
            <span className={styles.verified}><ShieldCheck size={15} aria-hidden="true" />{admin ? "Administrator" : "Akun terverifikasi"}</span>
          )}
        </div>
      </div>
      <div className={styles.profileInfo}>
        <ProfileInfo icon={<Mail />} title="Email" value={user.email} />
        <ProfileInfo icon={<Phone />} title="Nomor HP" value={user.no_hp} />
        <ProfileInfo icon={<Building2 />} title="Instansi" value={user.instansi} />
      </div>
      <div className={styles.accountActions}>{children}</div>
      <form className={styles.logoutForm} action={keluarAction}>
        <Button className={styles.logoutButton} fullWidth type="submit" variant="ghost">
          <LogOut size={17} aria-hidden="true" /> Keluar dari akun
        </Button>
      </form>
    </section>
  );
}

function ProfileInfo({ icon, title, value }: { icon: ReactNode; title: string; value: string | null }) {
  return (
    <div className={styles.profileInfoItem}>
      <span aria-hidden="true">{icon}</span>
      <div><small>{title}</small><strong>{value || "Belum diisi"}</strong></div>
    </div>
  );
}
