const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const SECRET_KEY = 'kojec_secret_key_2026';

const authController = {
  login: (req, res) => {
    const { username, password } = req.body;
    
    db.get("SELECT * FROM admin_users WHERE username = ?", [username], (err, row) => {
      if (err) return res.status(500).json({ success: false, error: 'Lỗi cơ sở dữ liệu' });
      if (!row) return res.status(401).json({ success: false, error: 'Tài khoản không tồn tại' });
      
      const isValid = bcrypt.compareSync(password, row.password);
      if (isValid) {
        const token = jwt.sign({ id: row.id, username: row.username }, SECRET_KEY, { expiresIn: '24h' });
        return res.json({ success: true, token });
      } else {
        return res.status(401).json({ success: false, error: 'Mật khẩu không chính xác' });
      }
    });
  },

  changePassword: (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const username = req.user.username; // Lấy từ middleware verifyToken

    db.get("SELECT * FROM admin_users WHERE username = ?", [username], (err, row) => {
      if (err || !row) return res.status(500).json({ success: false, error: 'Không tìm thấy tài khoản' });
      
      if (!bcrypt.compareSync(oldPassword, row.password)) {
        return res.status(400).json({ success: false, error: 'Mật khẩu cũ không đúng' });
      }

      const salt = bcrypt.genSaltSync(10);
      const newHash = bcrypt.hashSync(newPassword, salt);
      
      db.run("UPDATE admin_users SET password = ? WHERE username = ?", [newHash, username], (updateErr) => {
        if (updateErr) return res.status(500).json({ success: false, error: 'Không thể cập nhật mật khẩu' });
        res.json({ success: true, message: 'Đổi mật khẩu thành công' });
      });
    });
  }
};

module.exports = { authController, SECRET_KEY };
