export function buatLinkWhatsapp(noHp: string | null | undefined, pesan: string) {
  const angka = noHp?.replace(/\D/g, "") ?? "";
  const nomor = angka.startsWith("0") ? `62${angka.slice(1)}` : angka.startsWith("8") ? `62${angka}` : angka;
  if (!/^[1-9]\d{9,14}$/.test(nomor)) return null;
  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}
