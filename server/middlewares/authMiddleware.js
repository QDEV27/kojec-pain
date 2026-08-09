const jwt = require('jsonwebtoken');
const { SECRET_KEY } = require('../controllers/authController');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(403).json({ success: false, error: 'Yêu cầu cung cấp token xác thực' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(403).json({ success: false, error: 'Token không đúng định dạng' });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, error: 'Phiên làm việc đã hết hạn hoặc token không hợp lệ' });
    }
    req.userId = decoded.username;
    next();
  });
};

module.exports = verifyToken;
