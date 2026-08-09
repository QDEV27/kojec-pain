const ProductModel = require('../models/productModel');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

const productController = {
  // 1. Read All
  getAllProducts: (req, res) => {
    ProductModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json(rows);
    });
  },

  // 2. Read One
  getProductById: (req, res) => {
    ProductModel.getById(req.params.id, (err, row) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      if (!row) return res.status(404).json({ success: false, error: 'Sản phẩm không tồn tại' });
      res.json(row);
    });
  },

  // 3. Create
  createProduct: (req, res) => {
    const { name, category, description, coverage, durability, image } = req.body;
    
    // Tự sinh ID dạng slug
    const id = name.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s-]+/g, '-')
      .trim() + '-' + Date.now();

    ProductModel.create({ id, name, category, description, coverage, durability, image }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.status(201).json({ success: true, data: { id, name, category, description, coverage, durability, image } });
    });
  },

  // 4. Update
  updateProduct: (req, res) => {
    const { name, category, description, coverage, durability, image } = req.body;
    ProductModel.update(req.params.id, { name, category, description, coverage, durability, image }, (err) => {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true });
    });
  },

  // 5. Delete
  deleteProduct: (req, res) => {
    const id = req.params.id;

    // Lấy đường dẫn ảnh cũ để xóa file vật lý trên VPS
    ProductModel.getById(id, (err, row) => {
      if (row && row.image && !row.image.startsWith('http') && !row.image.includes('seed-')) {
        const filePath = path.join(__dirname, '..', '..', 'public', row.image);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath); // Xóa ảnh vật lý khỏi ổ đĩa
        }
      }
      
      // Xóa bản ghi trong Database
      ProductModel.delete(id, (err) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true });
      });
    });
  },

  // --- UPLOAD & TỐI ƯU HÓA HÌNH ẢNH / VIDEO ---
  uploadImage: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'Vui lòng cung cấp file' });
      }

      const originalName = req.file.originalname;
      const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'));
      const ext = path.extname(originalName).toLowerCase();
      
      const slug = nameWithoutExt.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s-]+/g, '-')
        .trim();

      // Nếu là Video hoặc GIF, giữ nguyên định dạng và lưu file thô, không dùng Sharp
      if (['.mp4', '.webm', '.ogg', '.gif'].includes(ext)) {
        const filename = `${slug}-${Date.now()}${ext}`;
        const targetPath = path.join(UPLOAD_DIR, filename);
        const fs = require('fs');
        fs.writeFileSync(targetPath, req.file.buffer);
        return res.json({ success: true, url: `/uploads/${filename}` });
      }

      // Các ảnh bình thường thì dùng Sharp nén thành WebP
      const filename = `${slug}-${Date.now()}.webp`;
      const targetPath = path.join(UPLOAD_DIR, filename);

      await sharp(req.file.buffer)
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(targetPath);

      res.json({ success: true, url: `/uploads/${filename}` });
    } catch (error) {
      console.error('Lỗi xử lý file upload ở Controller:', error);
      res.status(500).json({ success: false, error: 'Không thể tải file lên' });
    }
  }
};

module.exports = productController;
