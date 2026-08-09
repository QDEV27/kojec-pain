const db = require('../config/db');

const BannerModel = {
  // Lấy tất cả ảnh banner
  getAll: (callback) => {
    db.all("SELECT * FROM banners ORDER BY order_index ASC, id DESC", callback);
  },

  // Thêm ảnh banner mới
  create: (image, callback) => {
    db.run(
      "INSERT INTO banners (image) VALUES (?)",
      [image],
      function(err) {
        callback(err, this ? this.lastID : null);
      }
    );
  },

  // Xóa ảnh banner theo id
  delete: (id, callback) => {
    db.run("DELETE FROM banners WHERE id = ?", [id], callback);
  }
};

module.exports = BannerModel;
