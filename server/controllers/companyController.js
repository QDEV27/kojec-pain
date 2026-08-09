const CompanyModel = require('../models/companyModel');

const companyController = {
  getCompanyInfo: (req, res) => {
    CompanyModel.getInfo((err, row) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(row);
    });
  },

  updateCompanyInfo: (req, res) => {
    const { name, brand, founded, address, phone, email, website, aboutShort, aboutLong, hero_type, hero_banner_image, banner_speed, hero_title, hero_image, logo } = req.body;
    CompanyModel.updateInfo({ name, brand, founded, address, phone, email, website, aboutShort, aboutLong, hero_type, hero_banner_image, banner_speed, hero_title, hero_image, logo }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  }
};

module.exports = companyController;
