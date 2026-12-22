import type { FacilityOptions, OperatingHours } from "./types";

type ExtendedFacility = {
  category: number; description: string; statusValue: string; amenities: number[];
  rules: string[]; extraPhotos: string[]; hours: OperatingHours; image: string | null;
};
const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const defaultHours = days.map((_, index) => ({ day: index + 1, open: true, from: "08:00", to: "23:00" }));

export function HoursFields({ hours = defaultHours }: { hours?: OperatingHours }) {
  return (
    <fieldset>
      <legend>Jam operasional</legend>
      {hours.map(row => (
        <div key={row.day}>
          <label><input type="checkbox" name={`open-${row.day}`} defaultChecked={row.open} /> {days[row.day - 1]}</label>{" "}
          <input type="time" name={`from-${row.day}`} aria-label={`Jam buka ${days[row.day - 1]}`} defaultValue={row.from} required />{" "}
          <input type="time" name={`to-${row.day}`} aria-label={`Jam tutup ${days[row.day - 1]}`} defaultValue={row.to} required />
        </div>
      ))}
    </fieldset>
  );
}

export const readHours = (form: FormData) => days.map((_, index) => {
  const day = index + 1;
  return { day, open: form.has(`open-${day}`), from: String(form.get(`from-${day}`)), to: String(form.get(`to-${day}`)) };
});

export function readFacilityFields(form: FormData) {
  const lines = (name: string) => String(form.get(name) ?? "").split("\n").map(x => x.trim()).filter(Boolean);
  const extraPhotos = [
    ...lines("existing-extra-photos"),
    ...form.getAll("extra-photos").filter((value): value is File => value instanceof File && value.size > 0),
  ];
  return { category: Number(form.get("category")), status: String(form.get("venue-status")),
    description: String(form.get("description") ?? ""), amenities: form.getAll("amenities").map(Number),
    rules: lines("rules"), extraPhotos, hours: readHours(form), removeCover: form.has("remove-cover") };
}

export default function FacilityFields({ options, current, fieldClass }: {
  options: FacilityOptions; current?: ExtendedFacility; fieldClass: string;
}) {
  return (
    <>
      <div className={fieldClass}>
        <label>Kategori
          <select name="category" defaultValue={current?.category ?? ""} required>
            <option value="" disabled>Pilih kategori</option>
            {options.categories.map(x => <option key={x.id} value={x.id}>{x.nama}</option>)}
          </select>
        </label>
      </div>
      <div className={fieldClass}>
        <label>Status <select name="venue-status" defaultValue={current?.statusValue ?? "aktif"}>
          <option value="aktif">Aktif</option><option value="nonaktif">Non-Aktif</option><option value="perawatan">Perawatan</option>
        </select></label>
      </div>
      <details>
        <summary>Deskripsi, foto tambahan, sarana, aturan, dan jam operasional</summary>
        <div className={fieldClass}><label>Deskripsi <textarea name="description" maxLength={5000} defaultValue={current?.description} /></label></div>
        <div className={fieldClass}>
          <label htmlFor="extra-facility-photos">Foto tambahan (JPG/PNG, maksimal 2 MB per foto)</label>
          {current?.extraPhotos.map(url => <input key={url} type="hidden" name="existing-extra-photos" value={url} />)}
          <input id="extra-facility-photos" type="file" name="extra-photos" accept="image/jpeg,image/png" multiple />
          <small>Pilih hingga {Math.max(0, 10 - (current?.extraPhotos.length ?? 0))} foto tambahan.</small>
        </div>
        {current?.image && <label><input type="checkbox" name="remove-cover" /> Hapus foto sampul</label>}
        <fieldset>
          <legend>Sarana</legend>
          {options.amenities.map(x => <label key={x.id}><input type="checkbox" name="amenities" value={x.id}
            defaultChecked={current?.amenities.includes(x.id)} /> {x.nama}{" "}</label>)}
        </fieldset>
        <div className={fieldClass}><label>Aturan (satu per baris) <textarea name="rules" defaultValue={current?.rules.join("\n")} /></label></div>
        <HoursFields hours={current?.hours} />
      </details>
    </>
  );
}
