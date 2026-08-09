const db = require('../config/db');

const ColorModel = {
  // Lấy tất cả màu sơn
  getAll: (callback) => {
    db.all("SELECT * FROM colors", callback);
  },

  // Thêm màu sơn mới
  create: (color, callback) => {
    db.run(
      "INSERT INTO colors (id, name, code, hex, category) VALUES (?, ?, ?, ?, ?)",
      [color.id, color.name, color.code, color.hex, color.category],
      callback
    );
  },

  // Sửa màu sơn
  update: (id, color, callback) => {
    db.run(
      "UPDATE colors SET name = ?, code = ?, hex = ?, category = ? WHERE id = ?",
      [color.name, color.code, color.hex, color.category, id],
      callback
    );
  },

  // Xóa màu sơn
  delete: (id, callback) => {
    db.run("DELETE FROM colors WHERE id = ?", [id], callback);
  }
};

module.exports = ColorModel;
