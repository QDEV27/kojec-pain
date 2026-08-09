# KOJEC PAINT WEBSITE - THẦN CODE MONOLITH (EXPRESS & SQLITE)

Dự án website giới thiệu sản phẩm và quản trị doanh nghiệp hoàn thiện cho hãng sơn **KOJEC** (Công ty TNHH Sản xuất và Thương mại Sơn Nhật Anh).

Hệ thống được thiết kế theo mô hình Monolith tích hợp (Frontend tĩnh phục vụ qua Express, Backend API kết nối cơ sở dữ liệu SQLite và tích hợp nén ảnh Sharp).

---

## 📂 Cấu Trúc Thư Mục Dự Án Chuẩn

```
kojec-paint-website/
├── public/                # Chứa toàn bộ Frontend tĩnh (HTML/CSS/JS)
│   ├── index.html         # Trang chủ giới thiệu Kojec Paint
│   ├── gioi-thieu.html    # Trang giới thiệu Sơn Nhật Anh
│   ├── san-pham.html      # Trang bộ sưu tập sản phẩm
│   ├── chi-tiet.html      # Trang chi tiết sản phẩm
│   ├── phoi-mau.html      # Bộ phối màu ảo & máy tính sơn
│   ├── admin.html         # Giao diện admin quản trị CRUD
│   ├── api.js             # API Service gọi RESTful backend
│   └── style.css          # CSS stylesheet dùng chung
├── server.js              # Mã nguồn Backend Node.js / Express API chính
├── package.json           # Danh sách các thư viện phụ thuộc
├── database.sqlite        # Tệp tin CSDL SQLite (tự sinh khi khởi chạy)
└── README.md              # Tài liệu hướng dẫn sử dụng này
```

---

## ⚡ Các Tính Năng Đã Triển Khai Hoàn Thiện

1.  **Backend Server (Express):** Cung cấp API RESTful để quản lý sản phẩm sơn và cấu hình thông tin công ty. Phục vụ giao diện tĩnh từ thư mục `/public`.
2.  **Cơ Sở Dữ Liệu (SQLite3):** Sử dụng SQLite dạng file gọn nhẹ, không cần cấu hình cài đặt server. Tự động sinh cấu trúc bảng và nạp dữ liệu mẫu Kojec khi khởi chạy lần đầu.
3.  **Tối Ưu Hóa Ảnh Tự Động (Sharp):** Tích hợp xử lý ảnh ở API `/api/upload`. Khi Admin chọn một ảnh chụp thô dung lượng lớn để upload, Backend tự động dùng thư viện C++ **Sharp** để nén chất lượng còn 80%, resize độ rộng tối đa 1200px, xóa siêu dữ liệu thừa và convert trực tiếp sang định dạng `.webp` siêu nhẹ trước khi lưu vào đĩa cứng.
4.  **Bảo Mật CRUD (JWT Token):** Đăng nhập tại trang admin bằng tài khoản mặc định. Token JWT được sinh ra ở backend, lưu tại frontend và đính kèm vào header mỗi lần thực hiện thêm/sửa/xóa để đảm bảo an toàn tuyệt đối.
5.  **Giao Diện Phối Màu & Dự Toán (Frontend):** Phối màu ảo tương tác canvas 2D sử dụng blend mode CSS và máy tính tính số thùng sơn cần mua dựa trên diện tích phòng khách thực tế.

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy Tại Local

### 1. Yêu cầu hệ thống
*   Đã cài đặt sẵn **Node.js** (Phiên bản khuyến nghị LTS v18 trở lên).

### 2. Cài đặt các thư viện
1. Mở Terminal / PowerShell trên máy tính của bạn.
2. Di chuyển dấu nhắc lệnh vào thư mục dự án:
   ```bash
   cd C:\Users\pnq37\.gemini\antigravity\scratch\kojec-paint-website
   ```
3. Chạy lệnh cài đặt các gói thư viện (Express, SQLite3, Sharp, Multer...):
   ```bash
   npm install
   ```

### 3. Khởi chạy ứng dụng
Chạy lệnh khởi động server:
```bash
npm start
```
Khi màn hình terminal hiển thị thông báo:
```
====================================================
   BACKEND SERVER CHẠY TẠI: http://localhost:5000   
====================================================
```
➔ Nghĩa là website đã sẵn sàng hoạt động!

### 4. Truy cập & Trải nghiệm
Mở trình duyệt web của bạn và truy cập địa chỉ:
👉 **[http://localhost:5000](http://localhost:5000)**

*   **Tài khoản đăng nhập trang quản trị CRUD (`/admin.html`):**
    *   *Tên đăng nhập:* `admin`
    *   *Mật khẩu:* `admin123`
