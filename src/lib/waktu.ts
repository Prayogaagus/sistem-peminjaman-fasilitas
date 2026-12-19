export const WIB = "Asia/Jakarta";
export const hariIniWIB = (now = new Date()) => new Intl.DateTimeFormat("en-CA", {
  timeZone: WIB, year: "numeric", month: "2-digit", day: "2-digit",
}).format(now);
export const tanggalSQL = (value: Date) => value.toISOString().slice(0, 10);
export const jamSQL = (value: Date) => value.toISOString().slice(11, 16);
export function tanggalValid(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return undefined;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(+date) && tanggalSQL(date) === value ? value : undefined;
}
export function tambahHari(date: string, days: number) {
  const value = new Date(date + "T00:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return tanggalSQL(value);
}
export const hariISO = (date: string) => new Date(date + "T00:00:00Z").getUTCDay() || 7;
export function jamDitutup(date: string, hour: number, closures: { mulai_pada: string; selesai_pada: string }[]) {
  const start = Date.parse(date + "T00:00:00+07:00") + hour * 3600000;
  return closures.some(row => start < Date.parse(row.selesai_pada) && start + 3600000 > Date.parse(row.mulai_pada));
}
export function batasJam(value: string, opening: boolean) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours + (opening && minutes > 0 ? 1 : 0);
}

export function waktuWIB(date: string, time: string) {
  const midnight = Date.parse(date + "T00:00:00+07:00");
  const [hour, minute, second = 0] = time.split(":").map(Number);
  return new Date(midnight + ((hour * 60 + minute) * 60 + second) * 1000);
}
