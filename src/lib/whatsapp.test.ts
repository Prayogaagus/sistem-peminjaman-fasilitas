import assert from "node:assert/strict";
import { test } from "node:test";
import { buatLinkWhatsapp } from "./whatsapp";

const pesan = "Halo, Admin PKPVenue & peminjam!";
for (const nomor of ["081234567890", "+62 812 3456 7890", "6281234567890", "81234567890"]) {
  test(`menormalkan ${nomor}`, () => {
    assert.equal(buatLinkWhatsapp(nomor, pesan), `https://wa.me/6281234567890?text=${encodeURIComponent(pesan)}`);
  });
}

test("menolak nomor kosong atau di luar panjang yang diizinkan", () => {
  for (const nomor of [null, "", "bukan nomor", "0812", "6281234567890123"]) {
    assert.equal(buatLinkWhatsapp(nomor, pesan), null);
  }
});
