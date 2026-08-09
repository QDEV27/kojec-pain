const db = require('../config/db');

const CompanyModel = {
  // Lấy thông tin công ty duy nhất
  getInfo: (callback) => {
    db.get("SELECT * FROM company_info LIMIT 1", callback);
  },

  // Cập nhật thông tin công ty
  updateInfo: (info, callback) => {
    db.run(
      `UPDATE company_info SET 
        name = ?, brand = ?, founded = ?, address = ?, phone = ?, email = ?, website = ?, aboutShort = ?, aboutLong = ?, hero_type = ?, hero_banner_image = ?, banner_speed = ?, hero_title = ?, hero_image = ?, logo = ?
       WHERE id = 1`,
      [info.name, info.brand, info.founded, info.address, info.phone, info.email, info.website, info.aboutShort, info.aboutLong, info.hero_type, info.hero_banner_image, info.banner_speed, info.hero_title, info.hero_image, info.logo],
      callback
    );
  }
};

module.exports = CompanyModel;
