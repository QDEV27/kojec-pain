const db = require('../config/db');

const StoreModel = {
  // Lấy tất cả đại lý
  getAll: (callback) => {
    db.all("SELECT * FROM stores", callback);
  },

  // Thêm đại lý mới
  create: (store, callback) => {
    db.run(
      "INSERT INTO stores (name, province, address, phone, maps_link) VALUES (?, ?, ?, ?, ?)",
      [store.name, store.province, store.address, store.phone, store.maps_link],
      callback
    );
  },

  // Sửa đại lý
  update: (id, store, callback) => {
    db.run(
      "UPDATE stores SET name = ?, province = ?, address = ?, phone = ?, maps_link = ? WHERE id = ?",
      [store.name, store.province, store.address, store.phone, store.maps_link, id],
      callback
    );
  },

  // Xóa đại lý
  delete: (id, callback) => {
    db.run("DELETE FROM stores WHERE id = ?", [id], callback);
  }
};

module.exports = StoreModel;
