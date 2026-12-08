// Tambahkan atau perbarui contoh data tanpa menghapus data yang sudah ada.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Fakultas = require('./models/fakultasModel');
const Prodi = require('./models/prodiModel');
const Mahasiswa = require('./models/mahasiswaModel');

const NAMA = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fitri', 'Gita', 'Hadi', 'Indra', 'Joko',
  'Kiki', 'Lina', 'Maya', 'Nanda', 'Oka', 'Putri', 'Qori', 'Rina', 'Sari', 'Tono',
  'Umar', 'Vina', 'Wawan', 'Yuni', 'Zaki'];
const KOTA = ['Palembang', 'Indralaya', 'Prabumulih', 'Lubuklinggau'];
const NAMA_FAKULTAS = [
  'Fakultas Ilmu Komputer dan Rekayasa',
  'Fakultas Ekonomi dan Bisnis',
];
const DATA_PRODI = [
  { kode: 'SI', nama: 'Sistem Informasi' },
  { kode: 'TI', nama: 'Teknik Informatika' },
  { kode: 'MI', nama: 'Manajemen Informatika' },
];

async function main() {
  const mongoUri = process.env.MONGODB_URI || process.env.DB_URI;
  if (!mongoUri) throw new Error('MONGODB_URI atau DB_URI belum diisi di .env');

  await mongoose.connect(mongoUri);

  for (const nama of NAMA_FAKULTAS) {
    await Fakultas.updateOne({ nama }, { $setOnInsert: { nama } }, { upsert: true });
  }
  const fakultas = await Fakultas.findOne({ nama: NAMA_FAKULTAS[0] });

  for (const prodi of DATA_PRODI) {
    await Prodi.updateOne(
      { kode: prodi.kode },
      { $set: { nama: prodi.nama, fakultasId: fakultas._id } },
      { upsert: true }
    );
  }

  const prodi = await Prodi.find({ kode: { $in: DATA_PRODI.map(({ kode }) => kode) } }).sort({ kode: 1 });

  const mahasiswa = NAMA.map((nama, i) => ({
    nama,
    nim: String(2301001 + i),
    alamat: { jalan: `Jl. Contoh No. ${i + 1}`, kota: KOTA[i % KOTA.length] },
    prodiId: prodi[i % prodi.length]._id,
  }));

  await Mahasiswa.bulkWrite(mahasiswa.map((data) => ({
    updateOne: {
      filter: { nim: data.nim },
      update: { $setOnInsert: data },
      upsert: true,
    },
  })));

  console.log(`Seed selesai: ${prodi.length} prodi, ${NAMA_FAKULTAS.length} fakultas; ${mahasiswa.length} mahasiswa ditambahkan hanya jika belum ada`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});