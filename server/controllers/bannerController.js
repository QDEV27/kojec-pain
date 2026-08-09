const BannerModel = require('../models/bannerModel');

const bannerController = {
  // Lấy danh sách banner
  getBanners: (req, res) => {
    BannerModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },

  // Tạo banner mới
  createBanner: (req, res) => {
    const { image } = req.body;
    if (!image) return res.status(400).json({ success: false, error: 'Đường dẫn ảnh banner không được để trống' });

    BannerModel.create(image, (err, insertId) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, id: insertId });
    });
  },

  // Xóa banner
  deleteBanner: (req, res) => {
    const { id } = req.params;
    BannerModel.delete(id, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  }
};

module.exports = bannerController;
