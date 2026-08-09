const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Lỗi kết nối CSDL SQLite:', err.message);
  } else {
    console.log('Đã kết nối thành công tới Database SQLite (MVC Config).');
  }
});

// Khởi tạo các bảng dữ liệu nếu chưa có
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      coverage REAL,
      durability TEXT,
      image TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS company_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      founded TEXT,
      address TEXT,
      phone TEXT,
      email TEXT,
      website TEXT,
      aboutShort TEXT,
      aboutLong TEXT
    )
  `);

  // Bảng quản lý màu sơn phối màu ảo
  db.run(`
    CREATE TABLE IF NOT EXISTS colors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      hex TEXT NOT NULL,
      category TEXT NOT NULL
    )
  `);

  // Bảng quản lý hệ thống đại lý
  db.run(`
    CREATE TABLE IF NOT EXISTS stores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      province TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      maps_link TEXT
    )
  `);

  // Bảng quản lý danh sách ảnh banner trang chủ
  db.run(`
    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image TEXT NOT NULL,
      order_index INTEGER DEFAULT 0
    )
  `);

  // Bảng Quản trị viên
  db.run(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `, () => {
    db.get("SELECT COUNT(*) as count FROM admin_users", (err, row) => {
      if (row && row.count === 0) {
        const bcrypt = require('bcryptjs');
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync('admin123', salt);
        db.run("INSERT INTO admin_users (username, password) VALUES (?, ?)", ['admin', hash]);
      }
    });
  });

  // Bảng Tin tức / Blog
  db.run(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      thumbnail TEXT,
      content TEXT,
      summary TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_featured INTEGER DEFAULT 0
    )
  `, (err) => {
    if (!err) {
      db.run("ALTER TABLE articles ADD COLUMN is_featured INTEGER DEFAULT 0", () => {});
      db.run("ALTER TABLE articles ADD COLUMN summary TEXT", () => {});
    }
  });

  // Bảng Công trình / Dự án
  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT,
      image TEXT,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_featured INTEGER DEFAULT 0
    )
  `, (err) => {
    if (!err) {
      db.run("ALTER TABLE projects ADD COLUMN is_featured INTEGER DEFAULT 0", (err) => {});
    }
  });

  // Bảng Liên hệ
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      message TEXT,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tạo bảng thông tin công ty và tự động cập nhật các cột mới nếu đã tồn tại
  db.run(`
    CREATE TABLE IF NOT EXISTS company_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      founded TEXT,
      address TEXT,
      phone TEXT,
      email TEXT,
      website TEXT,
      aboutShort TEXT,
      aboutLong TEXT,
      hero_type TEXT DEFAULT 'classic',
      hero_banner_image TEXT,
      banner_speed INTEGER DEFAULT 4000,
      hero_title TEXT DEFAULT 'Sơn Nhật Bản <br>Cho <span>Nhà Việt</span>',
      hero_image TEXT DEFAULT 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80'
    )
  `, (err) => {
    if (!err) {
      // Tự động kiểm tra và thêm cột nếu bảng đã có từ phiên bản trước
      db.run("ALTER TABLE company_info ADD COLUMN hero_type TEXT DEFAULT 'classic'", (err) => {});
      db.run("ALTER TABLE company_info ADD COLUMN hero_banner_image TEXT", (err) => {});
      db.run("ALTER TABLE company_info ADD COLUMN banner_speed INTEGER DEFAULT 4000", (err) => {});
      db.run("ALTER TABLE company_info ADD COLUMN hero_title TEXT DEFAULT 'Sơn Nhật Bản <br>Cho <span>Nhà Việt</span>'", (err) => {});
      db.run("ALTER TABLE company_info ADD COLUMN hero_image TEXT DEFAULT 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80'", (err) => {});
    }
  });

  // Nạp dữ liệu mẫu ban đầu của Kojec Paint với link ảnh online chuẩn
  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (row && row.count === 0) {
      console.log('Database sản phẩm trống. Đang nạp dữ liệu mẫu của Kojec...');
      const seedProducts = [
        ["kojec-k800", "KOJEC K800 - Sơn Bóng Ngoại Thất Cao Cấp", "ngoai-that", "Sơn nước ngoại thất siêu cấp với công nghệ tự làm sạch, chống bám bẩn vượt trội. Bảo vệ mảng tường ngoài trời khỏi tác hại của tia UV, chống phai màu, chống rêu mốc và kiềm hóa. Màng sơn bóng sang trọng, có độ đàn hồi nhẹ giúp che lấp vết nứt chân chim.", 10.0, "8 - 10 năm", "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"],
        ["kojec-k801", "KOJEC K801 - Sơn Mịn Ngoại Thất Kinh Tế", "ngoai-that", "Sơn mịn ngoại thất chuyên dụng cho các công trình dự án lớn. Khả năng chống thấm nước khá tốt, chống phấn hóa và bong tróc màng sơn. Bề mặt mịn mờ sang trọng, độ phủ cao giúp tiết kiệm chi phí thi công tối đa.", 8.0, "3 - 5 năm", "https://images.unsplash.com/photo-1541971875076-8f970d573be6?auto=format&fit=crop&w=600&q=80"],
        ["kojec-k810", "KOJEC K810 - Sơn Bóng Nội Thất Cao Cấp", "noi-that", "Sơn nước nội thất siêu bóng với khả năng lau chùi tối ưu các vết bẩn cứng đầu (cafe, nước ngọt, màu vẽ). Màng sơn chai cứng, chống trầy xước, kháng khuẩn và kháng nấm mốc cực tốt. Hàm lượng chất hữu cơ bay hơi VOC gần như bằng 0, an toàn tuyệt đối cho sức khỏe gia đình.", 12.0, "10 năm bảo vệ", "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=600&q=80"],
        ["kojec-k820", "KOJEC K820 - Sơn Lau Chùi Hiệu Quả", "noi-that", "Sơn nội thất mịn bán bóng, chuyên dụng cho gia đình có trẻ nhỏ. Bề mặt sơn láng mịn, dễ dàng vệ sinh các vết bụi bẩn bám dính thông thường bằng khăn ẩm mà không làm trầy xước hay bay màu sơn.", 11.0, "6 - 8 năm", "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=600&q=80"],
        ["kojec-k830", "KOJEC K830 - Sơn Siêu Trắng Trần Nội Thất", "noi-that", "Sơn siêu trắng nội thất chuyên dùng cho trần nhà thạch cao hoặc tường cần độ sáng tuyệt đối. Độ trắng vượt trội hơn 25% so với sơn thông thường, độ che phủ cao, giúp không gian nội thất có cảm giác rộng rãi và sáng sủa hơn.", 10.0, "5 năm", "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80"]
      ];

      const stmt = db.prepare("INSERT INTO products (id, name, category, description, coverage, durability, image) VALUES (?, ?, ?, ?, ?, ?, ?)");
      seedProducts.forEach((p) => {
        stmt.run(p);
      });
      stmt.finalize();
    } else {
      // Đã có dữ liệu, sửa các link ảnh lỗi cục bộ (/uploads/seed-...) về link online hoạt động tốt
      const imageMap = {
        "kojec-k800": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80",
        "kojec-k801": "https://images.unsplash.com/photo-1541971875076-8f970d573be6?auto=format&fit=crop&w=600&q=80",
        "kojec-k810": "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=600&q=80",
        "kojec-k820": "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=600&q=80",
        "kojec-k830": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80"
      };

      for (const [id, url] of Object.entries(imageMap)) {
        db.run("UPDATE products SET image = ? WHERE id = ? AND (image LIKE '%seed-%' OR image = '')", [url, id]);
      }
    }
  });

  // Seed dữ liệu màu sơn mẫu
  db.get("SELECT COUNT(*) as count FROM colors", (err, row) => {
    if (row && row.count === 0) {
      console.log('Database màu sơn trống. Đang nạp bảng màu mẫu của Kojec...');
      const seedColors = [
        // Màu thương hiệu
        ["color-1", "Xám Than Đá", "KOJEC Charcoal 01", "#363435", "main"],
        ["color-2", "Đỏ Thương Hiệu", "KOJEC Red 02", "#ED3137", "main"],
        ["color-3", "Ghi Sáng", "KOJEC Grey 03", "#555555", "main"],
        ["color-4", "Trắng Sứ", "KOJEC White 04", "#E2E2E2", "main"],
        // Màu Pastel
        ["color-5", "Xanh Da Trời Nhẹ", "KOJEC Sky 05", "#E8F1F5", "pastel"],
        ["color-6", "Hồng Phấn Mơ", "KOJEC Peach 06", "#FCEAE6", "pastel"],
        ["color-7", "Lá Non", "KOJEC Green 07", "#EAF4EC", "pastel"],
        ["color-8", "Kem Sữa", "KOJEC Cream 08", "#FEF5E7", "pastel"],
        // Màu Đất
        ["color-9", "Nâu Gỗ Mun", "KOJEC Wood 09", "#8E5E38", "earth"],
        ["color-10", "Vàng Cát Sa Mạc", "KOJEC Sand 10", "#D9C39A", "earth"],
        ["color-11", "Xanh Rêu Rừng", "KOJEC Olive 11", "#4E5D43", "earth"],
        ["color-12", "Mật Ong Ấm", "KOJEC Honey 12", "#C08A3E", "earth"]
      ];
      const stmt = db.prepare("INSERT INTO colors (id, name, code, hex, category) VALUES (?, ?, ?, ?, ?)");
      seedColors.forEach((c) => stmt.run(c));
      stmt.finalize();
    }
  });

  // Seed dữ liệu đại lý mẫu
  db.get("SELECT COUNT(*) as count FROM stores", (err, row) => {
    if (row && row.count === 0) {
      console.log('Database đại lý trống. Đang nạp danh sách đại lý mẫu...');
      const seedStores = [
        ["Đại Lý Sơn Kojec Nhật Anh - Hà Nội", "Hà Nội", "Số 15 Phố Duy Tân, Quận Cầu Giấy, Hà Nội", "0912.345.678", "https://maps.google.com"],
        ["Trung Tâm Phối Màu Sơn Kojec - Đà Nẵng", "Đà Nẵng", "120 Nguyễn Văn Linh, Quận Thanh Khê, Đà Nẵng", "0988.777.666", "https://maps.google.com"],
        ["Đại Lý Sơn Kojec Nhật Anh - TP.HCM", "Hồ Chí Minh", "450 Cộng Hòa, Phường 13, Quận Tân Bình, TP. Hồ Chí Minh", "0909.123.456", "https://maps.google.com"]
      ];
      const stmt = db.prepare("INSERT INTO stores (name, province, address, phone, maps_link) VALUES (?, ?, ?, ?, ?)");
      seedStores.forEach((s) => stmt.run(s));
      stmt.finalize();
    }
  });

  // Seed danh sách ảnh banner mẫu ban đầu
  db.get("SELECT COUNT(*) as count FROM banners", (err, row) => {
    if (row && row.count === 0) {
      console.log('Database banner trống. Đang nạp danh sách banner mẫu...');
      const seedBanners = [
        ["https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=50", 1],
        ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=50", 2],
        ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=50", 3]
      ];
      const stmt = db.prepare("INSERT INTO banners (image, order_index) VALUES (?, ?)");
      seedBanners.forEach((b) => stmt.run(b));
      stmt.finalize();
    }
  });

  db.get("SELECT COUNT(*) as count FROM company_info", (err, row) => {
    if (row && row.count === 0) {
      db.run(`
        INSERT INTO company_info (name, brand, founded, address, phone, email, website, aboutShort, aboutLong, hero_type, hero_banner_image, banner_speed, hero_title, hero_image) 
        VALUES (
          'Công ty TNHH Sản xuất và Thương mại Sơn Nhật Anh',
          'KOJEC PAINT',
          '2015',
          'Khu công nghiệp vừa và nhỏ, Tp. Hà Nội',
          '0987.654.321',
          'info@nhatanhpaint.com.vn',
          'https://kojec.vn',
          'Sơn KOJEC là thương hiệu sơn và chất phủ cao cấp của Việt Nam, được sản xuất trên dây truyền công nghệ hiện đại chuyển giao từ Nhật Bản bởi Công ty TNHH SX & TM Sơn Nhật Anh. Chúng tôi tự hào mang đến các giải pháp bảo vệ tối ưu cho hàng triệu ngôi nhà Việt.',
          'Công ty TNHH Sản xuất và Thương mại Sơn Nhật Anh được thành lập với sứ mệnh tiên phong mang công nghệ chất phủ tiên tiến của thế giới về phục vụ người tiêu dùng Việt Nam. Trải qua hơn 10 năm phát triển, thương hiệu sơn KOJEC đã khẳng định được vị thế vững chắc trên thị trường vật liệu xây dựng Việt Nam. Nhà máy của chúng tôi đạt chứng nhận quản lý chất lượng ISO 9001:2015 và tiêu chuẩn thân thiện môi trường JIS (tiêu chuẩn công nghiệp Nhật Bản). Các sản phẩm sơn KOJEC luôn có mặt trong danh mục công bố giá vật liệu xây dựng uy tín của các sở ngành địa phương, là đối tác tin cậy của hàng trăm nhà thầu và đại lý trên toàn quốc.',
          'classic',
          'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=50',
          4000,
          'Sơn Nhật Bản <br>Cho <span>Nhà Việt</span>',
          'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80'
        )
      `);
    }
  });
});

module.exports = db;
