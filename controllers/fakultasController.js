const Fakultas = require('../models/fakultasModel');
const { errorHttp } = require('../middlewares/errorHandler');

exports.getAll = async (req, res) => {
  const data = await Fakultas.find().sort({ nama: 1 });
  res.json(data);
};

exports.getById = async (req, res) => {
  const data = await Fakultas.findById(req.params.id);
  if (!data) throw errorHttp(404, 'Fakultas tidak ditemukan');
  res.json(data);
};

exports.create = async (req, res) => {
  const { nama } = req.body;
  if (!nama) throw errorHttp(400, 'nama wajib diisi');

  const baru = await Fakultas.create({ nama });
  res.status(201).json(baru);
};