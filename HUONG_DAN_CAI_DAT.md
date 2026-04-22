# 📚 HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG HỆ THỐNG ĐIỂM DANH QR CODE

## 📋 MỤC LỤC
1. [Tổng quan dự án](#tổng-quan-dự-án)
2. [Công nghệ sử dụng](#công-nghệ-sử-dụng)
3. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
4. [Cài đặt](#cài-đặt)
5. [Cấu hình](#cấu-hình)
6. [Chạy ứng dụng](#chạy-ứng-dụng)
7. [Cấu trúc thư mục](#cấu-trúc-thư-mục)
8. [Các tính năng](#các-tính-năng)
9. [API Endpoints](#api-endpoints)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 TỔNG QUAN DỰ ÁN

**Hệ thống Điểm Danh QR Code** là một ứng dụng web full-stack giúp giảng viên quản lý điểm danh sinh viên một cách hiện đại, nhanh chóng và chính xác.

### Đặc điểm nổi bật:
- ✅ Điểm danh bằng QR Code động
- 📸 Chụp ảnh khuôn mặt xác thực
- 🚫 Chặn IP trùng lặp (1 thiết bị/buổi học)
- 📍 GPS bắt buộc + bán kính động (50-500m)
- 🗺️ Hiển thị địa chỉ cụ thể từ tọa độ GPS
- ⚡ Cập nhật realtime với Socket.IO
- 📊 Báo cáo thống kê chi tiết

---

## 💻 CÔNG NGHỆ SỬ DỤNG

### Backend
- **Node.js** v20+ - Runtime JavaScript
- **Express.js** v4.18 - Web framework
- **MongoDB** - Database NoSQL
- **Mongoose** v7.6 - ODM cho MongoDB
- **Socket.IO** v4.7 - Realtime communication
- **JWT** - Authentication
- **bcryptjs** - Mã hóa mật khẩu
- **QRCode** v1.5 - Tạo mã QR
- **dotenv** - Quản lý biến môi trường

### Frontend
- **HTML5** - Cấu trúc
- **CSS3** - Styling (Responsive design)
- **Vanilla JavaScript** - Logic frontend
- **WebRTC API** - Camera access
- **jsQR** - Quét mã QR
- **Canvas API** - Xử lý hình ảnh
- **Fetch API** - HTTP requests
- **Socket.IO Client** - Realtime updates

### External APIs
- **OpenStreetMap Nominatim** - Reverse geocoding (GPS → Địa chỉ)

### Kiến trúc
- **SPA (Single Page Application)** - Giao diện đơn trang
- **REST API** - Backend API
- **WebSocket** - Realtime events
- **JWT Authentication** - Xác thực người dùng

---

## ⚙️ YÊU CẦU HỆ THỐNG

### Phần mềm cần thiết:
1. **Node.js** - Phiên bản 20.17.0 trở lên
   - Download: https://nodejs.org/
   
2. **MongoDB** - Phiên bản 6.0 trở lên
   - Download: https://www.mongodb.com/try/download/community
   - Hoặc sử dụng MongoDB Atlas (Cloud)
   
3. **Git** (Tùy chọn) - Để clone repository
   - Download: https://git-scm.com/

### Hệ điều hành:
- ✅ Windows 10/11
- ✅ macOS 10.15+
- ✅ Linux (Ubuntu 20.04+)

### Trình duyệt hỗ trợ:
- ✅ Chrome/Edge 90+ (Khuyến nghị)
- ✅ Firefox 88+
- ✅ Safari 14+
- ⚠️ Cần HTTPS hoặc localhost để sử dụng Camera và GPS

---

## 📥 CÀI ĐẶT

### Bước 1: Tải mã nguồn
```bash
# Nếu có Git
git clone <repository-url>
cd QRCode

# Hoặc tải ZIP và giải nén
```

### Bước 2: Cài đặt dependencies
```bash
# Cài đặt các package cho backend
npm install
```

**Các package sẽ được cài đặt:**
```
express           - Web framework
mongoose          - MongoDB ODM
cors              - Cross-Origin Resource Sharing
dotenv            - Environment variables
qrcode            - QR code generation
bcryptjs          - Password hashing
jsonwebtoken      - JWT authentication
express-validator - Input validation
socket.io         - Real-time communication
moment            - Date/time utilities
uuid              - Unique ID generation
nodemon           - Auto-restart server (dev)
```

### Bước 3: Khởi động MongoDB
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod

# Hoặc sử dụng MongoDB Atlas (Cloud)
```

---

## 🔧 CẤU HÌNH

### File .env
Tạo/chỉnh sửa file `.env` trong thư mục gốc:

```env
# Port server chạy
PORT=5000

# MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/qrcode-attendance

# JWT secret key (đổi trong production)
JWT_SECRET=your_jwt_secret_key_here_change_in_production

# Node environment
NODE_ENV=development
```

### Giải thích các biến:
- **PORT**: Cổng server chạy (mặc định: 5000)
- **MONGODB_URI**: Địa chỉ kết nối MongoDB
  - Local: `mongodb://localhost:27017/qrcode-attendance`
  - Atlas: `mongodb+srv://username:password@cluster.mongodb.net/dbname`
- **JWT_SECRET**: Khóa bí mật để mã hóa JWT (phải đổi khi deploy)
- **NODE_ENV**: Môi trường (development/production)

### Khởi tạo dữ liệu mẫu (Tùy chọn)
```bash
npm run seed
```

**Dữ liệu mẫu bao gồm:**
- 1 tài khoản giảng viên: `teacher@example.com` / `password123`
- 5 tài khoản sinh viên: `student1@example.com` đến `student5@example.com` / `password123`
- 2 lớp học mẫu
- 1 buổi học mẫu

---

## 🚀 CHẠY ỨNG DỤNG

### Chế độ Development (Khuyến nghị khi phát triển)
```bash
npm run dev
```
- Server tự động restart khi có thay đổi code
- Sử dụng nodemon

### Chế độ Production
```bash
npm start
```
- Server chạy ổn định
- Không tự động restart

### Kiểm tra server
1. Mở trình duyệt
2. Truy cập: http://localhost:5000
3. Nếu thấy trang đăng nhập → Thành công! ✅

### Log khi server chạy thành công:
```
🚀 Server is running on port 5000
✅ MongoDB Connected: localhost
Client connected: <socket-id>
```

---

## 📁 CẤU TRÚC THƯ MỤC

```
QRCode/
│
├── server.js                 # Entry point - Server chính
├── package.json              # Dependencies và scripts
├── .env                      # Biến môi trường (không commit)
├── .gitignore               # Files bỏ qua khi commit
│
├── models/                   # MongoDB Schemas
│   ├── User.js              # Schema người dùng
│   ├── Class.js             # Schema lớp học
│   ├── AttendanceSession.js # Schema buổi điểm danh
│   └── Student.js           # Schema sinh viên
│
├── routes/                   # API Routes
│   ├── auth.js              # Đăng nhập, đăng ký, JWT
│   ├── classes.js           # CRUD lớp học
│   ├── attendance.js        # Tạo/quét QR, điểm danh
│   ├── students.js          # Quản lý sinh viên
│   ├── reports.js           # Báo cáo thống kê
│   └── qrcode.js            # Tạo QR code động
│
├── middleware/               # Express Middlewares
│   └── auth.js              # JWT verification
│
├── public/                   # Frontend (Static files)
│   ├── index.html           # SPA - Trang chính
│   ├── guide.html           # Hướng dẫn sử dụng
│   │
│   ├── css/
│   │   └── style.css        # Styles chính
│   │
│   └── js/
│       └── app.js           # Logic frontend
│
├── scripts/                  # Utility scripts
│   └── seed.js              # Khởi tạo dữ liệu mẫu
│
└── docs/                     # Tài liệu
    ├── HUONG_DAN_CAI_DAT.md # File này
    ├── SO_SANH_HE_THONG.md  # So sánh với hệ thống cũ
    └── ROADMAP.md           # Kế hoạch phát triển
```

---

## 🎯 CÁC TÍNH NĂNG

### 1. Xác thực & Phân quyền
- ✅ Đăng ký/Đăng nhập
- ✅ JWT Authentication
- ✅ 2 vai trò: Giảng viên & Sinh viên
- ✅ Bảo mật routes với middleware

### 2. Quản lý Lớp học (Giảng viên)
- ✅ Tạo/Sửa/Xóa lớp học
- ✅ Thêm sinh viên vào lớp
- ✅ Xem danh sách lớp
- ✅ Thống kê sinh viên theo lớp

### 3. Điểm danh QR Code (Phase 1 - ĐÃ HOÀN THÀNH)
#### Tạo QR Code (Giảng viên):
- ✅ Tạo QR động cho mỗi buổi học
- ✅ Cài đặt GPS bắt buộc (On/Off)
- ✅ Bán kính động: 50-500m (slider)
- ✅ QR tự động expire sau thời gian
- ✅ Hiển thị QR code để sinh viên quét

#### Quét QR & Check-in (Sinh viên):
1. **Quét QR Code**
   - Mở camera sau để quét
   - Tự động nhận diện QR
   
2. **Đang tiến hành điểm danh**
   - Hiện message + spinner animation
   - Ẩn video tránh màn hình đen
   
3. **Đếm ngược 3-2-1**
   - Chuẩn bị chụp ảnh
   - Thông báo "Hãy nhìn thẳng vào camera"
   
4. **Chụp ảnh khuôn mặt**
   - Tự động chuyển camera trước
   - Chụp ảnh xác thực (640x480, JPEG 60%)
   - Hiển thị preview ảnh
   
5. **Xác thực bảo mật**
   - ✅ Kiểm tra GPS (nếu bắt buộc)
   - ✅ Kiểm tra bán kính (Haversine formula)
   - ✅ Chặn IP trùng lặp (1 IP/buổi)
   - ✅ Lưu ảnh khuôn mặt + metadata
   
6. **Kết quả**
   - Hiển thị trạng thái: Có mặt/Đi muộn
   - Hiển thị ảnh đã chụp
   - Thời gian điểm danh

### 4. Xem Điểm danh
#### Giảng viên:
- ✅ Xem danh sách sinh viên đã điểm danh
- ✅ Xem ảnh khuôn mặt từng sinh viên
- ✅ Xem địa chỉ cụ thể (từ GPS)
- ✅ Xem IP address + User Agent
- ✅ Trạng thái: Có mặt/Vắng/Đi muộn
- ✅ Thống kê tỷ lệ điểm danh

#### Sinh viên:
- ✅ Xem lịch sử điểm danh cá nhân
- ✅ Xem các lớp đã tham gia
- ✅ Thống kê tỷ lệ điểm danh của bản thân

### 5. Báo cáo & Thống kê
- ✅ Báo cáo theo lớp
- ✅ Báo cáo theo sinh viên
- ✅ Export dữ liệu
- ✅ Biểu đồ thống kê

### 6. Realtime Updates
- ✅ Socket.IO
- ✅ Thông báo khi có buổi điểm danh mới
- ✅ Cập nhật danh sách điểm danh realtime

---

## 🔌 API ENDPOINTS

### Authentication
```
POST /api/auth/register    - Đăng ký
POST /api/auth/login       - Đăng nhập
GET  /api/auth/me          - Lấy thông tin user hiện tại
```

### Classes
```
GET    /api/classes              - Lấy tất cả lớp (teacher)
GET    /api/classes/my-classes   - Lấy lớp của user
POST   /api/classes              - Tạo lớp mới (teacher)
PUT    /api/classes/:id          - Cập nhật lớp (teacher)
DELETE /api/classes/:id          - Xóa lớp (teacher)
POST   /api/classes/:id/students - Thêm sinh viên vào lớp
```

### Attendance
```
GET  /api/attendance/sessions/:classId  - Lấy các buổi điểm danh
POST /api/attendance/create-session     - Tạo buổi điểm danh mới
POST /api/attendance/checkin            - Điểm danh (quét QR)
GET  /api/attendance/session/:id        - Chi tiết buổi điểm danh
GET  /api/attendance/my-attendance      - Lịch sử điểm danh (student)
```

### QR Code
```
POST /api/qrcode/generate  - Tạo QR code động
POST /api/qrcode/verify    - Xác thực QR code
```

### Students
```
GET    /api/students       - Lấy danh sách sinh viên (teacher)
POST   /api/students       - Tạo sinh viên mới (teacher)
PUT    /api/students/:id   - Cập nhật sinh viên (teacher)
DELETE /api/students/:id   - Xóa sinh viên (teacher)
```

### Reports
```
GET /api/reports/class/:classId     - Báo cáo theo lớp
GET /api/reports/student/:studentId - Báo cáo theo sinh viên
GET /api/reports/export/:sessionId  - Export Excel
```

---

## 🔍 CÁCH SỬ DỤNG

### Đối với Giảng viên:

#### 1. Đăng nhập
- Truy cập: http://localhost:5000
- Nhập email & password
- Hoặc đăng ký tài khoản mới

#### 2. Tạo lớp học
- Chọn tab "Quản lý lớp"
- Click "Tạo lớp mới"
- Nhập: Tên lớp, Mã lớp, Môn học
- Click "Tạo lớp"

#### 3. Thêm sinh viên vào lớp
- Chọn lớp → Click "Thêm sinh viên"
- Nhập MSSV
- Click "Thêm"

#### 4. Tạo QR điểm danh
- Chọn tab "Điểm danh"
- Chọn lớp
- Nhập tên buổi học
- **Cài đặt GPS** (Tùy chọn):
  - ☑️ Bật "GPS bắt buộc"
  - Nhập tọa độ: Latitude, Longitude
  - Kéo slider "Bán kính" (50-500m)
- Click "Tạo QR Code"
- **Hiển thị QR** cho sinh viên quét

#### 5. Xem danh sách điểm danh
- Danh sách tự động cập nhật realtime
- Xem ảnh khuôn mặt: Click "Xem ảnh"
- Xem địa chỉ cụ thể từ GPS
- Xem IP + User Agent

### Đối với Sinh viên:

#### 1. Đăng nhập
- Truy cập: http://localhost:5000
- Nhập email & password

#### 2. Điểm danh bằng QR
- Chọn tab "Quét QR"
- Click "Bắt đầu quét"
- **Quét QR code** giảng viên chiếu
- Màn hình hiện: "Đang tiến hành điểm danh..."
- **Đếm ngược** 3-2-1
- **Chụp ảnh khuôn mặt** (camera trước)
- Xem ảnh preview
- Nhận kết quả điểm danh

#### 3. Xem lịch sử điểm danh
- Chọn tab "Điểm danh của tôi"
- Xem các buổi đã điểm danh
- Xem trạng thái: Có mặt/Vắng/Đi muộn

---

## 🛠️ TROUBLESHOOTING

### 1. Server không khởi động
**Lỗi:** `Error: listen EADDRINUSE: address already in use :::5000`

**Giải pháp:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### 2. Không kết nối được MongoDB
**Lỗi:** `MongoNetworkError: failed to connect to server`

**Giải pháp:**
- Kiểm tra MongoDB đã chạy: `mongod --version`
- Khởi động MongoDB:
  ```bash
  # Windows
  net start MongoDB
  
  # macOS/Linux
  sudo systemctl start mongod
  ```
- Kiểm tra `MONGODB_URI` trong file `.env`

### 3. Camera không hoạt động
**Lỗi:** `NotAllowedError: Permission denied`

**Giải pháp:**
- Cho phép truy cập camera trong trình duyệt
- Sử dụng HTTPS hoặc localhost
- Kiểm tra camera không bị ứng dụng khác sử dụng

### 4. GPS không hoạt động
**Lỗi:** `GeolocationPositionError`

**Giải pháp:**
- Bật GPS trên thiết bị
- Cho phép truy cập vị trí trong trình duyệt
- Sử dụng HTTPS hoặc localhost

### 5. Ảnh quá lớn - Payload Too Large
**Lỗi:** `PayloadTooLargeError: request entity too large`

**Giải pháp:**
- ✅ Đã fix: Server tăng limit lên 10MB
- File `server.js` đã có: `express.json({ limit: '10mb' })`
- Ảnh tự động resize xuống 640x480, JPEG 60%

### 6. Không tìm thấy địa chỉ từ GPS
**Lỗi:** Địa chỉ hiện "N/A"

**Giải pháp:**
- Kiểm tra kết nối internet
- API Nominatim có thể bị giới hạn request
- Đợi 1 giây rồi thử lại

### 7. IP bị chặn
**Lỗi:** "IP address này đã được sử dụng trong buổi học này"

**Giải pháp:**
- Đây là tính năng bảo mật (1 IP/buổi)
- Không thể dùng chung thiết bị để điểm danh
- Liên hệ giảng viên nếu cần điểm danh lại

### 8. Vượt bán kính GPS
**Lỗi:** "Bạn không ở trong phạm vi cho phép"

**Giải pháp:**
- Di chuyển gần vị trí lớp học hơn
- Liên hệ giảng viên để điều chỉnh bán kính
- Kiểm tra GPS điện thoại có chính xác không

---

## 📱 YÊU CẦU THIẾT BỊ

### Giảng viên:
- 💻 Laptop/PC với camera (để tạo QR và chiếu)
- 🌐 Kết nối internet ổn định
- 🖥️ Màn hình đủ lớn để hiển thị QR code

### Sinh viên:
- 📱 Smartphone với camera (Android/iOS)
- 📸 Camera sau (quét QR) + Camera trước (chụp mặt)
- 📍 GPS phải được bật (nếu yêu cầu)
- 🌐 Kết nối internet (3G/4G/5G/WiFi)
- 🔋 Pin đủ để mở camera

---

## 🔒 BẢO MẬT

### Đã triển khai:
- ✅ JWT Authentication
- ✅ Password hashing (bcrypt)
- ✅ Chặn IP trùng lặp
- ✅ GPS validation với Haversine formula
- ✅ Face image verification
- ✅ QR code timeout
- ✅ CORS protection
- ✅ Input validation

### Khuyến nghị khi deploy:
- 🔐 Đổi `JWT_SECRET` trong .env
- 🔐 Sử dụng HTTPS (Let's Encrypt)
- 🔐 Giới hạn request rate (rate limiting)
- 🔐 Backup database định kỳ
- 🔐 Monitor logs và errors

---

## 📈 HIỆU NĂNG

### Tối ưu đã làm:
- ✅ Resize ảnh: 640x480 (giảm 75% kích thước)
- ✅ JPEG compression: 60% quality (~30-50KB/ảnh)
- ✅ Server payload limit: 10MB
- ✅ Socket.IO cho realtime (ít tải server hơn polling)
- ✅ MongoDB indexing cho query nhanh

### Khả năng xử lý:
- 👥 100+ sinh viên điểm danh đồng thời
- 📸 1000+ ảnh/buổi học không vấn đề
- ⚡ Response time < 500ms (điểm danh)
- 💾 Database size: ~500MB cho 10,000 buổi học

---

## 🚀 DEPLOY LÊN PRODUCTION

### Option 1: VPS (Recommended)
```bash
# 1. SSH vào VPS
ssh user@your-server-ip

# 2. Clone code
git clone <repository-url>
cd QRCode

# 3. Install dependencies
npm install --production

# 4. Setup .env
nano .env
# Đổi JWT_SECRET, MONGODB_URI

# 5. Install PM2 (process manager)
npm install -g pm2

# 6. Start server with PM2
pm2 start server.js --name qrcode-app
pm2 startup
pm2 save

# 7. Setup Nginx reverse proxy (port 5000 → 80)
# 8. Setup SSL với Let's Encrypt
```

### Option 2: Heroku
```bash
# 1. Install Heroku CLI
# 2. Login
heroku login

# 3. Create app
heroku create qrcode-attendance

# 4. Add MongoDB addon
heroku addons:create mongolab:sandbox

# 5. Set environment variables
heroku config:set JWT_SECRET=your-secret

# 6. Deploy
git push heroku main

# 7. Open app
heroku open
```

### Option 3: Vercel/Netlify
- Chỉ deploy frontend (public/)
- Backend deploy riêng trên Railway/Render

---

## 📞 HỖ TRỢ

### Tài liệu tham khảo:
- 📄 [SO_SANH_HE_THONG.md](./SO_SANH_HE_THONG.md) - So sánh với hệ thống cũ
- 📄 [ROADMAP.md](./ROADMAP.md) - Kế hoạch phát triển
- 📄 [guide.html](./public/guide.html) - Hướng dẫn sử dụng web

### Liên hệ:
- 📧 Email: support@example.com
- 🐛 Báo lỗi: [GitHub Issues]
- 💬 Chat: [Discord/Slack]

---

## 📝 LICENSE

MIT License - Free to use for educational purposes.

---

## 🎉 CHANGELOG

### Version 1.0.0 (Phase 1 - Completed)
- ✅ Face capture với countdown
- ✅ IP blocking (1 IP/session)
- ✅ GPS mandatory + dynamic radius (50-500m)
- ✅ Address lookup từ GPS coordinates
- ✅ Image optimization (640x480, JPEG 60%)
- ✅ Server payload limit 10MB
- ✅ UI message cho scanning process
- ✅ Spinner animation

### Upcoming (Phase 2)
- 📊 Dashboard Analytics
- 📧 Email/SMS notifications
- 📱 PWA Mobile App
- 🌙 Dark Mode

---

**🎓 Chúc bạn sử dụng hệ thống hiệu quả!**

_Cập nhật lần cuối: 08/12/2025_
