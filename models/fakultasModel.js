const mongoose = require('mongoose');

const fakultasSchema = new mongoose.Schema({
  nama: { type: String, required: [true, 'nama wajib diisi'], trim: true, unique: true },
});

module.exports = mongoose.model('Fakultas', fakultasSchema);