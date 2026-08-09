const db = require('../config/db');

const ProductModel = {
  // 1. Lấy tất cả sản phẩm
  getAll: (callback) => {
    db.all("SELECT * FROM products", callback);
  },

  // 2. Lấy 1 sản phẩm theo ID
  getById: (id, callback) => {
    db.get("SELECT * FROM products WHERE id = ?", [id], callback);
  },

  // 3. Thêm sản phẩm mới
  create: (product, callback) => {
    db.run(
      `INSERT INTO products (id, name, category, description, coverage, durability, image) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [product.id, product.name, product.category, product.description, product.coverage, product.durability, product.image],
      callback
    );
  },

  // 4. Cập nhật sản phẩm
  update: (id, product, callback) => {
    db.run(
      `UPDATE products SET 
         name = ?, category = ?, description = ?, coverage = ?, durability = ?, image = ?
       WHERE id = ?`,
      [product.name, product.category, product.description, product.coverage, product.durability, product.image, id],
      callback
    );
  },

  // 5. Xóa sản phẩm
  delete: (id, callback) => {
    db.run("DELETE FROM products WHERE id = ?", [id], callback);
  }
};

module.exports = ProductModel;
