const mongoose = require('mongoose');

const prodiSchema = new mongoose.Schema({
  kode: { type: String, required: [true, 'kode wajib diisi'], unique: true, trim: true, uppercase: true },
  nama: { type: String, required: [true, 'nama wajib diisi'], trim: true },
  fakultasId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Fakultas',
    required: [true, 'fakultas wajib dipilih'],
  },
});

module.exports = mongoose.model('Prodi', prodiSchema);