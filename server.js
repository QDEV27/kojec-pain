require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5080;

// Đảm bảo thư mục uploads tồn tại để lưu trữ file
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Cấu hình Middleware cơ bản
app.use(cors());
app.use(express.json());

// Phục vụ ảnh tĩnh từ thư mục /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Đăng ký Router chính quản lý các API MVC
const apiRoutes = require('./server/routes/apiRoutes');
app.use('/api', apiRoutes);

// Phục vụ giao diện tĩnh của React từ thư mục /client/dist (Dành cho Production)
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// Phục vụ React App nếu gọi bất kỳ link nào khác không phải API
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

// KHỞI CHẠY SERVER
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  MVC BACKEND SERVER CHẠY TẠI: http://localhost:${PORT} `);
  console.log(`====================================================`);
});
