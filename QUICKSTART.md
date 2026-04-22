# 🚀 HƯỚNG DẪN CHẠY NHANH

## Bước 1: Cài đặt Dependencies

```powershell
npm install
```

## Bước 2: Khởi động MongoDB

Mở terminal mới và chạy:
```powershell
mongod
```

Hoặc nếu đã cài MongoDB làm service, có thể bỏ qua bước này.

## Bước 3: Tạo dữ liệu demo (tùy chọn)

```powershell
npm run seed
```

Lệnh này sẽ tạo:
- 1 tài khoản admin
- 1 tài khoản giảng viên  
- 10 tài khoản sinh viên
- 2 lớp học mẫu

## Bước 4: Chạy ứng dụng

```powershell
npm run dev
```

## Bước 5: Truy cập ứng dụng

Mở trình duyệt và truy cập: http://localhost:5000

## Tài khoản demo

### Giảng viên
- Username: `teacher1`
- Password: `teacher123`

### Sinh viên
- Username: `student1` đến `student10`
- Password: `student123`

### Admin
- Username: `admin`
- Password: `admin123`

## Test thử nghiệm nhanh

### 1. Đăng nhập với tài khoản giảng viên
- Username: teacher1
- Password: teacher123

### 2. Tạo mã QR điểm danh
- Vào menu "Lớp học"
- Chọn một lớp
- Click "📱 Tạo QR"
- Điền thông tin:
  - Tên buổi: "Buổi 1"
  - Thời gian bắt đầu: (hiện tại)
  - Thời gian kết thúc: (1 giờ sau)
  - Địa điểm: "Phòng A101"
- Click "Tạo mã QR"

### 3. Mở tab mới và đăng nhập sinh viên
- Username: student1
- Password: student123

### 4. Quét QR để điểm danh
- Vào menu "Lớp học"
- Click "📷 Điểm danh"
- Click "Bắt đầu quét"
- Hướng camera vào mã QR (hoặc chụp màn hình mã QR từ tab giảng viên)

### 5. Kiểm tra kết quả
- Quay lại tab giảng viên
- Vào "Báo cáo" để xem thống kê realtime

## Xử lý lỗi

### Lỗi: Cannot connect to MongoDB
```
Giải pháp: Đảm bảo MongoDB đang chạy
mongod
```

### Lỗi: Port 5000 already in use
```
Giải pháp: Thay đổi PORT trong file .env
PORT=3000
```

### Lỗi: Camera không hoạt động
```
Giải pháp: 
- Cho phép trình duyệt truy cập camera
- Sử dụng HTTPS hoặc localhost
```

## Chức năng đã hoàn thiện

✅ Đăng ký/Đăng nhập  
✅ Quản lý lớp học  
✅ Tạo mã QR điểm danh  
✅ Quét QR điểm danh  
✅ Kiểm tra vị trí GPS  
✅ Kiểm tra thời gian  
✅ Dashboard thống kê  
✅ Báo cáo chi tiết  
✅ Cập nhật realtime (Socket.IO)  

## Cấu trúc API

```
GET    /api/classes              - Danh sách lớp học
POST   /api/classes              - Tạo lớp học
POST   /api/qrcode/generate      - Tạo mã QR
POST   /api/qrcode/verify        - Xác thực mã QR
POST   /api/attendance/checkin   - Điểm danh
GET    /api/reports/dashboard    - Thống kê dashboard
GET    /api/reports/class/:id    - Báo cáo lớp học
```

---

**Chúc bạn trải nghiệm thành công! 🎉**
