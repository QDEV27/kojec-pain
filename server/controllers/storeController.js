const StoreModel = require('../models/storeModel');

const storeController = {
  getAllStores: (req, res) => {
    StoreModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },

  createStore: (req, res) => {
    const { name, province, address, phone, maps_link } = req.body;
    StoreModel.create({ name, province, address, phone, maps_link }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.status(201).json({ success: true });
    });
  },

  updateStore: (req, res) => {
    const { name, province, address, phone, maps_link } = req.body;
    StoreModel.update(req.params.id, { name, province, address, phone, maps_link }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },

  deleteStore: (req, res) => {
    StoreModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  }
};

module.exports = storeController;
