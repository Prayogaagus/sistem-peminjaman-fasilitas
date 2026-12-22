import { buatLinkWhatsapp } from "./whatsapp";

export type BantuanSettings = {
  whatsapp_aktif: string;
  whatsapp_nomor: string;
  whatsapp_pesan_awal: string;
  nama_kantor: string;
  jam_bantuan_mulai: string;
  jam_bantuan_selesai: string;
  estimasi_balas_menit: string;
  kontak_alamat: string;
  kontak_telepon: string;
  kontak_email: string;
};

export const bantuanKeys = [
  "whatsapp_aktif", "whatsapp_nomor", "whatsapp_pesan_awal", "nama_kantor",
  "jam_bantuan_mulai", "jam_bantuan_selesai", "estimasi_balas_menit",
  "kontak_alamat", "kontak_telepon", "kontak_email",
] as const;

export const defaultPesanBantuan = "Halo Admin, saya ingin bertanya tentang peminjaman fasilitas.";

export function bantuanDariPengaturan(settings: Record<string, string>): BantuanSettings {
  const nomor = settings.whatsapp_nomor ?? settings.kontak_telepon ?? "";
  return {
    whatsapp_aktif: settings.whatsapp_aktif ?? (buatLinkWhatsapp(nomor, "") ? "true" : "false"),
    whatsapp_nomor: nomor,
    whatsapp_pesan_awal: settings.whatsapp_pesan_awal ?? defaultPesanBantuan,
    nama_kantor: settings.nama_kantor ?? "",
    jam_bantuan_mulai: settings.jam_bantuan_mulai ?? "08:00",
    jam_bantuan_selesai: settings.jam_bantuan_selesai ?? "16:00",
    estimasi_balas_menit: settings.estimasi_balas_menit ?? "5",
    kontak_alamat: settings.kontak_alamat ?? "",
    kontak_telepon: settings.kontak_telepon ?? "",
    kontak_email: settings.kontak_email ?? "",
  };
}

export function tautanBantuan(settings: BantuanSettings) {
  if (settings.whatsapp_aktif !== "true") return null;
  const pesan = settings.whatsapp_pesan_awal
    .replaceAll("{nama_kantor}", settings.nama_kantor || "Admin")
    .replaceAll("{jam_mulai}", settings.jam_bantuan_mulai)
    .replaceAll("{jam_selesai}", settings.jam_bantuan_selesai);
  return buatLinkWhatsapp(settings.whatsapp_nomor, pesan);
}
