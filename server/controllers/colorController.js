const ColorModel = require('../models/colorModel');

const colorController = {
  getAllColors: (req, res) => {
    ColorModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },

  createColor: (req, res) => {
    const { name, code, hex, category } = req.body;
    const id = 'color-' + Date.now();
    ColorModel.create({ id, name, code, hex, category }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.status(201).json({ success: true, data: { id, name, code, hex, category } });
    });
  },

  updateColor: (req, res) => {
    const { name, code, hex, category } = req.body;
    ColorModel.update(req.params.id, { name, code, hex, category }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },

  deleteColor: (req, res) => {
    ColorModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  }
};

module.exports = colorController;
