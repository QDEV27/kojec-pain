const express = require('express');
const router = express.Router();
const multer = require('multer');

// Import các Controllers
const { authController } = require('../controllers/authController');
const companyController = require('../controllers/companyController');
const productController = require('../controllers/productController');
const colorController = require('../controllers/colorController');
const storeController = require('../controllers/storeController');
const bannerController = require('../controllers/bannerController');
const contentController = require('../controllers/contentController');

// Import Middleware bảo mật
const verifyToken = require('../middlewares/authMiddleware');

// Cấu hình Multer lưu ảnh/video vào RAM tạm thời (ảnh nén Sharp, video giữ nguyên)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

// --- AUTH ROUTE ---
router.post('/auth/login', authController.login);
router.post('/auth/change-password', verifyToken, authController.changePassword);

// --- COMPANY INFO ROUTES ---
router.get('/company', companyController.getCompanyInfo);
router.put('/company', verifyToken, companyController.updateCompanyInfo);

// --- BANNERS CRUD ROUTES (SLIDER) ---
router.get('/banners', bannerController.getBanners);
router.post('/banners', verifyToken, bannerController.createBanner);
router.delete('/banners/:id', verifyToken, bannerController.deleteBanner);

// --- PRODUCTS CRUD ROUTES ---
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProductById);
router.post('/products', verifyToken, productController.createProduct);
router.put('/products/:id', verifyToken, productController.updateProduct);
router.delete('/products/:id', verifyToken, productController.deleteProduct);

// --- COLORS CRUD ROUTES (BẢNG MÀU) ---
router.get('/colors', colorController.getAllColors);
router.post('/colors', verifyToken, colorController.createColor);
router.put('/colors/:id', verifyToken, colorController.updateColor);
router.delete('/colors/:id', verifyToken, colorController.deleteColor);

// --- STORES CRUD ROUTES (ĐẠI LÝ) ---
router.get('/stores', storeController.getAllStores);
router.post('/stores', verifyToken, storeController.createStore);
router.put('/stores/:id', verifyToken, storeController.updateStore);
router.delete('/stores/:id', verifyToken, storeController.deleteStore);

// --- UPLOAD IMAGE ROUTE ---
router.post('/upload', verifyToken, upload.single('image'), productController.uploadImage);

// --- ARTICLES ---
router.get('/articles', contentController.getArticles);
router.get('/articles/:id', contentController.getArticleById);
router.post('/articles', verifyToken, contentController.createArticle);
router.put('/articles/:id', verifyToken, contentController.updateArticle);
router.delete('/articles/:id', verifyToken, contentController.deleteArticle);

// --- PROJECTS ---
router.get('/projects', contentController.getProjects);
router.get('/projects/:id', contentController.getProjectById);
router.post('/projects', verifyToken, contentController.createProject);
router.put('/projects/:id', verifyToken, contentController.updateProject);
router.delete('/projects/:id', verifyToken, contentController.deleteProject);

// --- CONTACTS ---
router.get('/contacts', verifyToken, contentController.getContacts);
router.post('/contacts', contentController.createContact); // Public route for users to submit form
router.put('/contacts/:id/read', verifyToken, contentController.markContactRead);
router.delete('/contacts/:id', verifyToken, contentController.deleteContact);

module.exports = router;
