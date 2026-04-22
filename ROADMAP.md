# 🎯 QR ATTENDANCE SYSTEM - ROADMAP & FEATURES

## 📋 MỤC LỤC
- [Chức năng hiện tại](#chức-năng-hiện-tại)
- [Chức năng tương lai](#chức-năng-tương-lai)
- [Roadmap ưu tiên](#roadmap-ưu-tiên)

---

## ✅ CHỨC NĂNG HIỆN TẠI

### 👨‍🏫 **GIẢNG VIÊN/ADMIN**

#### 1. Quản lý lớp học
- ✅ Tạo/sửa/xóa lớp học
- ✅ Thêm/xóa sinh viên khỏi lớp
- ✅ Tìm kiếm sinh viên theo tên/mã số
- ✅ Xem chi tiết lớp với danh sách sinh viên đầy đủ

#### 2. Tạo QR điểm danh
- ✅ Tạo mã QR cho buổi học với thông tin:
  - Tên buổi học
  - Thời gian bắt đầu/kết thúc
  - Địa điểm
- ✅ Thiết lập GPS location và bán kính cho phép (mặc định 100m)
- ✅ QR code tự động hết hiệu lực sau thời gian kết thúc
- ✅ Hiển thị QR dạng hình ảnh để sinh viên quét

#### 3. Xem báo cáo điểm danh
- ✅ Dashboard thống kê tổng quan:
  - Tổng số lớp đang dạy
  - Tổng số sinh viên
  - Tổng số buổi học
- ✅ Xem chi tiết điểm danh từng lớp
- ✅ Xem chi tiết từng sinh viên:
  - Số buổi có mặt/vắng
  - Điểm số theo thang 10
  - Lịch sử điểm danh từng buổi
- ✅ Đánh dấu vắng có phép (trừ 0.5 điểm thay vì 1 điểm)

#### 4. Hệ thống chấm điểm
- ✅ Thang điểm 10
- ✅ Công thức: `Điểm = 10 - (số buổi vắng không phép × 1) - (số buổi vắng có phép × 0.5)`
- ✅ Màu sắc trực quan:
  - 🟢 Xanh lá: ≥ 8 điểm
  - 🟡 Vàng: 5-7.9 điểm
  - 🔴 Đỏ: < 5 điểm

---

### 👨‍🎓 **SINH VIÊN**

#### 1. Xem lớp học
- ✅ Danh sách lớp đã tham gia
- ✅ Thông tin giảng viên, mã lớp
- ✅ Số lượng sinh viên trong lớp

#### 2. Quét QR điểm danh
- ✅ Quét QR bằng camera điện thoại/laptop
- ✅ Tự động kiểm tra:
  - Thời gian hợp lệ (trong khoảng start-end time)
  - GPS location (nếu giảng viên bật)
  - Bán kính cho phép
- ✅ Thông báo trạng thái:
  - ✅ Có mặt (đúng giờ)
  - ⏰ Đi muộn (sau 15 phút từ giờ bắt đầu)
- ✅ Hiển thị lỗi chi tiết nếu không hợp lệ

#### 3. Xem điểm danh cá nhân
- ✅ Dashboard thống kê:
  - Tổng số buổi học
  - Số buổi đã điểm danh
  - Tỷ lệ điểm danh
- ✅ Xem chi tiết điểm danh từng lớp
- ✅ Xem điểm số theo thang 10
- ✅ Lịch sử điểm danh chi tiết từng buổi

#### 4. Real-time updates
- ✅ Nhận thông báo tức thì khi giảng viên tạo QR mới
- ✅ Tự động cập nhật danh sách buổi học đang diễn ra
- ✅ Hiển thị notification popup với animation

---

### 🔐 **HỆ THỐNG**

#### 1. Xác thực & Phân quyền
- ✅ Đăng ký/Đăng nhập với JWT token
- ✅ 3 vai trò: Admin, Teacher, Student
- ✅ Bảo mật API với middleware authentication
- ✅ Token expiration: 7 ngày

#### 2. Socket.IO Real-time
- ✅ Kết nối WebSocket tự động
- ✅ Thông báo tức thì khi có buổi học mới
- ✅ Cập nhật danh sách điểm danh real-time
- ✅ Event: `new-session`, `attendance-update`

#### 3. Database
- ✅ MongoDB với Mongoose ODM
- ✅ 3 Collections chính:
  - Users (Admin, Teacher, Student)
  - Classes (Thông tin lớp học)
  - AttendanceSessions (Buổi điểm danh)

#### 4. UI/UX
- ✅ Responsive design (mobile-friendly)
- ✅ Single Page Application (SPA)
- ✅ Modal dialogs cho các actions
- ✅ Loading states & error handling
- ✅ Toast notifications với animation

---

## 🚀 CHỨC NĂNG TƯƠNG LAI (ĐỀ XUẤT)

### 🔥 **ƯU TIÊN CAO - BẢO MẬT ĐIỂM DANH**

#### 1. 📸 **Chụp ảnh khuôn mặt khi điểm danh**
**Mô tả**: Khi sinh viên quét QR, tự động chụp ảnh từ camera trước

**Mục đích**: 
- Chống gian lận (nhờ người khác quét QR)
- Xác thực danh tính thực tế
- Có bằng chứng hình ảnh

**Chi tiết kỹ thuật**:
- Sử dụng WebRTC API để truy cập camera
- Chụp ảnh tự động sau khi quét QR thành công (trước khi gửi request check-in)
- Convert ảnh sang base64 hoặc upload file
- Lưu ảnh với tên: `{studentId}_{sessionId}_{timestamp}.jpg`
- Storage: MongoDB GridFS hoặc cloud storage (AWS S3, Cloudinary)
- Giảng viên xem được ảnh khi review điểm danh
- Thêm gallery view để xem tất cả ảnh của 1 buổi học

**Nâng cao**:
- AI nhận diện khuôn mặt (Face Recognition)
- So sánh với ảnh hồ sơ sinh viên
- Cảnh báo nếu độ tương đồng < 80%
- Sử dụng TensorFlow.js hoặc Face-api.js

**Estimate**: 3-5 ngày

---

#### 2. 🌐 **Chặn IP trùng lặp**
**Mô tả**: Mỗi IP chỉ được điểm danh 1 lần cho 1 buổi học

**Mục đích**: 
- Chống nhiều người dùng chung 1 thiết bị
- Phát hiện hành vi gian lận

**Chi tiết kỹ thuật**:
- Server lưu IP address khi check-in vào database
- Thêm field `ipAddress` vào attendances array:
  ```javascript
  attendances: [{
    student: ObjectId,
    timestamp: Date,
    status: String,
    ipAddress: String,  // NEW
    location: {...}
  }]
  ```
- Middleware để lấy IP từ request:
  ```javascript
  const ip = req.headers['x-forwarded-for'] || 
             req.connection.remoteAddress
  ```
- Kiểm tra IP đã điểm danh cho buổi này chưa:
  ```javascript
  const existingIP = session.attendances.find(
    att => att.ipAddress === clientIP
  )
  if (existingIP) {
    return res.status(400).json({ 
      message: 'IP này đã được sử dụng để điểm danh' 
    })
  }
  ```
- Giảng viên xem được:
  - Danh sách IP đã điểm danh
  - Cảnh báo nếu có nhiều sinh viên từ cùng 1 IP
  - Thống kê IP bất thường

**Lưu ý**:
- Cho phép giảng viên tắt/bật tính năng này
- Whitelist IP cho các trường hợp đặc biệt (thư viện, phòng lab)

**Estimate**: 2-3 ngày

---

#### 3. 📍 **GPS bắt buộc + Bán kính động**
**Hiện trạng**: Đã có kiểm tra GPS trong bán kính mặc định 100m

**Cải tiến**:

##### 3.1 Bán kính tùy chỉnh
- Giảng viên tự điều chỉnh bán kính cho mỗi buổi (50m - 500m)
- Thêm slider trong form tạo QR:
  ```html
  <label>Bán kính cho phép: <span id="radiusValue">100</span>m</label>
  <input type="range" min="50" max="500" value="100" 
         id="maxDistance" step="10">
  ```
- Lưu vào database field `maxDistance`

##### 3.2 Bản đồ vị trí
- Tích hợp Google Maps hoặc OpenStreetMap
- Hiển thị vị trí giảng viên (tâm)
- Hiển thị vòng tròn bán kính cho phép
- Đánh dấu vị trí sinh viên đã điểm danh
- Màu sắc:
  - 🟢 Xanh: trong bán kính
  - 🟡 Vàng: ngoài bán kính nhưng được phép
  - 🔴 Đỏ: ngoài bán kính (rejected)

##### 3.3 Điểm danh ngoại lệ
- Cho phép điểm danh ngoài bán kính nhưng đánh dấu đặc biệt
- Thêm field `outOfRange: Boolean` vào attendance record
- Giảng viên review và approve/reject sau
- Thêm lý do nếu điểm danh ngoài bán kính

##### 3.4 GPS bắt buộc
- Thêm option "Bắt buộc GPS" khi tạo QR
- Nếu bật: từ chối hoàn toàn nếu không có GPS
- Nếu tắt: cho phép điểm danh không cần GPS (cho trường hợp indoor)

**Estimate**: 4-5 ngày

---

### 📊 **BÁO CÁO & THỐNG KÊ NÂNG CAO**

#### 4. 📈 **Dashboard Analytics**
**Mô tả**: Biểu đồ và thống kê chi tiết

**Tính năng**:
- **Biểu đồ tỷ lệ điểm danh theo thời gian**
  - Line chart: attendance rate qua các tuần/tháng
  - Bar chart: so sánh giữa các lớp
  - Pie chart: tỷ lệ có mặt/vắng/muộn

- **Top Rankings**
  - Top 10 sinh viên chăm chỉ nhất
  - Top 10 sinh viên vắng nhiều nhất
  - Lớp có tỷ lệ điểm danh cao nhất

- **Alerts & Warnings**
  - Sinh viên vắng > 20% số buổi (nguy cơ trượt)
  - Lớp có tỷ lệ vắng bất thường
  - Xu hướng vắng tăng đột biến

- **Export Reports**
  - Export Excel (.xlsx)
  - Export PDF với charts
  - Tùy chọn khoảng thời gian
  - Lọc theo lớp, sinh viên

**Công nghệ**:
- Chart.js hoặc Recharts
- ExcelJS cho export Excel
- jsPDF + html2canvas cho PDF

**Estimate**: 5-7 ngày

---

#### 5. 📧 **Thông báo tự động**

##### 5.1 Email notifications
- **Nhắc nhở sinh viên**:
  - 15 phút trước giờ học
  - Quên điểm danh (sau 30 phút từ khi bắt đầu)
  
- **Cảnh báo phụ huynh**:
  - Vắng > 3 buổi liên tiếp
  - Tỷ lệ vắng > 20%
  - Nguy cơ trượt môn

- **Thông báo giảng viên**:
  - Tổng kết điểm danh sau mỗi buổi
  - Sinh viên vắng bất thường
  - Weekly/Monthly summary report

##### 5.2 SMS notifications
- Tích hợp Twilio hoặc Nexmo
- Gửi OTP khi đăng ký
- SMS cảnh báo khẩn cấp

##### 5.3 Push notifications
- Service Worker cho PWA
- Firebase Cloud Messaging (FCM)
- Thông báo ngay cả khi đóng browser

**Công nghệ**:
- NodeMailer cho email
- Twilio API cho SMS
- Firebase FCM cho push notifications

**Estimate**: 4-5 ngày

---

### 🎓 **QUẢN LÝ HỌC VỤ**

#### 6. 📅 **Lịch học tự động**
**Mô tả**: Tạo và quản lý lịch học định kỳ

**Tính năng**:
- **Tạo lịch học cố định**:
  - Chọn ngày trong tuần (Thứ 2, 3, 4...)
  - Chọn giờ học (VD: 7:00 - 9:30)
  - Chọn địa điểm mặc định
  - Số tuần lặp lại

- **Tự động tạo QR**:
  - Tự động generate QR theo lịch đã đặt
  - Gửi thông báo trước 15 phút
  - Giảng viên có thể skip/edit buổi cụ thể

- **Calendar view**:
  - Xem lịch dạng calendar (tuần/tháng)
  - Drag & drop để đổi lịch
  - Color-coded theo lớp

**Công nghệ**:
- FullCalendar.js
- Cron jobs (node-cron) để tự động tạo QR
- Recurring events logic

**Estimate**: 5-6 ngày

---

#### 7. 📝 **Quản lý bài tập/tài liệu**
**Mô tả**: LMS mini trong hệ thống

**Tính năng**:
- **Đăng tài liệu**:
  - Upload PDF, PPT, Word
  - Nhúng video YouTube
  - Tạo bài đọc markdown

- **Quản lý bài tập**:
  - Tạo assignment với deadline
  - Sinh viên nộp bài online
  - Chấm điểm và feedback

- **Forum thảo luận**:
  - Q&A cho mỗi lớp
  - Upvote/downvote câu hỏi
  - Giảng viên trả lời

**Estimate**: 7-10 ngày

---

#### 8. 👥 **Điểm danh nhóm**
**Mô tả**: Hỗ trợ learning groups

**Tính năng**:
- Tạo nhóm trong lớp (3-5 sinh viên)
- QR code riêng cho từng nhóm
- Thống kê điểm danh theo nhóm
- Điểm nhóm dựa trên attendance

**Estimate**: 3-4 ngày

---

### 🔧 **CẢI TIẾN UX/UI**

#### 9. 📱 **PWA - Progressive Web App**
**Mô tả**: Biến web thành app di động

**Tính năng**:
- **Installable**:
  - Thêm manifest.json
  - Icon cho iOS/Android
  - Splash screen

- **Offline support**:
  - Service Worker
  - Cache static assets
  - Xem lịch sử offline

- **Native features**:
  - Push notifications
  - Add to home screen
  - Fullscreen mode

**Công nghệ**:
- Workbox cho Service Worker
- IndexedDB cho offline storage

**Estimate**: 3-4 ngày

---

#### 10. 🌙 **Dark mode**
**Mô tả**: Chế độ giao diện tối

**Tính năng**:
- Toggle switch dark/light
- Tự động theo giờ (6PM-6AM)
- Tự động theo system preference
- Lưu preference vào localStorage

**CSS Variables**:
```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #333333;
}

[data-theme="dark"] {
  --bg-primary: #1a1a1a;
  --text-primary: #ffffff;
}
```

**Estimate**: 2 ngày

---

#### 11. 🌍 **Đa ngôn ngữ (i18n)**
**Mô tả**: Hỗ trợ nhiều ngôn ngữ

**Ngôn ngữ**:
- 🇻🇳 Tiếng Việt (mặc định)
- 🇬🇧 English
- 🇰🇷 한국어 (Korean)
- 🇨🇳 中文 (Chinese)

**Công nghệ**:
- i18next
- JSON files cho mỗi ngôn ngữ
- Language selector trong header

**Estimate**: 3-4 ngày

---

### 🔐 **BẢO MẬT NÂNG CAO**

#### 12. 🔑 **Two-Factor Authentication (2FA)**
**Mô tả**: Xác thực 2 lớp

**Phương thức**:
- SMS OTP
- Email OTP
- Authenticator app (Google Authenticator)
- Backup codes

**Áp dụng cho**:
- Đăng nhập giảng viên/admin
- Reset password
- Thay đổi thông tin quan trọng

**Công nghệ**:
- speakeasy (TOTP)
- QR code cho authenticator setup

**Estimate**: 4-5 ngày

---

#### 13. 📜 **Audit Log**
**Mô tả**: Ghi lại mọi hành động quan trọng

**Log nội dung**:
- User login/logout
- Tạo/sửa/xóa lớp
- Tạo/xóa buổi điểm danh
- Thêm/xóa sinh viên
- Đánh dấu vắng có phép
- Export reports

**Schema**:
```javascript
{
  action: String,        // 'CREATE_CLASS', 'DELETE_SESSION'
  user: ObjectId,        // Người thực hiện
  target: ObjectId,      // Đối tượng bị tác động
  targetModel: String,   // 'Class', 'Session', 'User'
  changes: Object,       // Dữ liệu thay đổi (before/after)
  ipAddress: String,
  userAgent: String,
  timestamp: Date
}
```

**UI**:
- Admin xem được toàn bộ logs
- Lọc theo user, action, date range
- Export logs

**Estimate**: 3-4 ngày

---

#### 14. 🛡️ **Rate Limiting**
**Mô tả**: Chống spam và brute force

**Áp dụng**:
- Login: 5 lần/5 phút
- Register: 3 lần/giờ
- Check-in: 10 lần/phút
- API calls: 100 requests/phút

**Công nghệ**:
- express-rate-limit
- Redis cho distributed rate limiting

**Estimate**: 1-2 ngày

---

### 🤖 **AI & MACHINE LEARNING**

#### 15. 🧠 **Nhận diện khuôn mặt (Face Recognition)**
**Mô tả**: AI xác thực danh tính

**Flow**:
1. Sinh viên upload ảnh hồ sơ khi đăng ký
2. Khi điểm danh, chụp ảnh real-time
3. AI so sánh 2 ảnh
4. Tính độ tương đồng (similarity score)
5. Accept nếu score > 80%

**Models**:
- Face-api.js (browser-side)
- TensorFlow.js
- Hoặc server-side: Python + OpenCV + dlib

**Challenges**:
- Training data
- Lighting conditions
- Angles và expressions
- Performance optimization

**Estimate**: 10-14 ngày

---

#### 16. 📊 **Dự đoán vắng học (Predictive Analytics)**
**Mô tả**: AI phân tích pattern và cảnh báo sớm

**Features**:
- Phân tích lịch sử điểm danh
- Tìm pattern (vắng thứ mấy, giờ nào)
- Dự đoán sinh viên có nguy cơ bỏ học
- Đề xuất can thiệp sớm

**Data points**:
- Attendance history
- Grades (nếu có)
- Participation in class
- Time of day, day of week

**Models**:
- Logistic Regression
- Random Forest
- Neural Networks (LSTM for time series)

**Estimate**: 14-21 ngày

---

#### 17. 🤖 **Chatbot hỗ trợ**
**Mô tả**: AI assistant cho hệ thống

**Tính năng**:
- Trả lời FAQ:
  - "Làm sao để điểm danh?"
  - "Tôi vắng bao nhiêu buổi?"
  - "Điểm của tôi là mấy?"
  
- Hướng dẫn sử dụng
- Troubleshooting
- Natural language queries:
  - "Cho tôi xem lịch sử điểm danh tháng này"
  - "Lớp nào tôi vắng nhiều nhất?"

**Công nghệ**:
- Dialogflow (Google)
- Rasa (open source)
- GPT-4 API (OpenAI)

**Estimate**: 7-10 ngày

---

## 🎯 ROADMAP ƯU TIÊN

### **Phase 1: Bảo mật điểm danh (2-3 tuần)**
**Mục tiêu**: Ngăn chặn gian lận

| # | Tính năng | Estimate | Priority |
|---|-----------|----------|----------|
| 1 | 📸 Chụp ảnh khi quét QR | 3-5 ngày | 🔥 Critical |
| 2 | 🌐 Chặn IP trùng lặp | 2-3 ngày | 🔥 Critical |
| 3 | 📍 GPS bắt buộc + Bán kính động | 4-5 ngày | 🔥 Critical |

**Total**: 9-13 ngày

**Deliverables**:
- ✅ Mỗi lần điểm danh có ảnh khuôn mặt
- ✅ 1 IP chỉ điểm danh 1 lần/buổi
- ✅ GPS bắt buộc với bán kính tùy chỉnh
- ✅ Bản đồ hiển thị vị trí sinh viên

---

### **Phase 2: Báo cáo & UX (2-3 tuần)**
**Mục tiêu**: Cải thiện trải nghiệm người dùng

| # | Tính năng | Estimate | Priority |
|---|-----------|----------|----------|
| 4 | 📊 Dashboard Analytics | 5-7 ngày | ⭐ High |
| 5 | 📧 Email/SMS Notifications | 4-5 ngày | ⭐ High |
| 6 | 📱 PWA Mobile Support | 3-4 ngày | ⭐ High |
| 7 | 🌙 Dark Mode | 2 ngày | 💡 Medium |

**Total**: 14-18 ngày

**Deliverables**:
- ✅ Biểu đồ thống kê chi tiết
- ✅ Export Excel/PDF
- ✅ Email nhắc nhở tự động
- ✅ Install như app mobile
- ✅ Dark mode

---

### **Phase 3: Quản lý nâng cao (3-4 tuần)**
**Mục tiêu**: Mở rộng tính năng học vụ

| # | Tính năng | Estimate | Priority |
|---|-----------|----------|----------|
| 8 | 📅 Lịch học tự động | 5-6 ngày | ⭐ High |
| 9 | 📝 Quản lý tài liệu | 7-10 ngày | 💡 Medium |
| 10 | 🔐 Two-Factor Authentication | 4-5 ngày | ⭐ High |
| 11 | 📜 Audit Log | 3-4 ngày | 💡 Medium |
| 12 | 🛡️ Rate Limiting | 1-2 ngày | ⭐ High |

**Total**: 20-27 ngày

**Deliverables**:
- ✅ Lịch học định kỳ tự động
- ✅ Upload/download tài liệu
- ✅ 2FA cho tài khoản quan trọng
- ✅ Log mọi hành động hệ thống
- ✅ Bảo vệ khỏi spam/abuse

---

### **Phase 4: AI Integration (4-8 tuần)**
**Mục tiêu**: Tự động hóa và thông minh hóa

| # | Tính năng | Estimate | Priority |
|---|-----------|----------|----------|
| 13 | 🧠 Face Recognition | 10-14 ngày | 🚀 Future |
| 14 | 📊 Predictive Analytics | 14-21 ngày | 🚀 Future |
| 15 | 🤖 Chatbot | 7-10 ngày | 💡 Medium |

**Total**: 31-45 ngày

**Deliverables**:
- ✅ AI nhận diện khuôn mặt tự động
- ✅ Dự đoán sinh viên nguy cơ bỏ học
- ✅ Chatbot hỗ trợ 24/7

---

## 📊 TECH STACK ĐỀ XUẤT

### **Backend**
- Node.js + Express.js (hiện tại)
- MongoDB + Mongoose (hiện tại)
- Socket.IO (hiện tại)
- Redis (cache + rate limiting)
- Bull (job queue)
- node-cron (scheduled tasks)
- NodeMailer (email)
- Twilio (SMS)
- Multer (file upload)
- Sharp (image processing)

### **Frontend**
- Vanilla JS (hiện tại)
- Chart.js (biểu đồ)
- FullCalendar.js (lịch học)
- Leaflet/Google Maps (bản đồ)
- Face-api.js (face recognition)
- i18next (đa ngôn ngữ)
- Workbox (PWA)

### **AI/ML**
- TensorFlow.js (browser)
- Python + Flask (AI microservice)
- OpenCV (computer vision)
- Scikit-learn (ML models)

### **DevOps**
- Docker (containerization)
- Nginx (reverse proxy)
- PM2 (process manager)
- GitHub Actions (CI/CD)
- AWS S3 (file storage)
- CloudFlare (CDN)

---

## 💰 CHI PHÍ ƯỚC TÍNH

### **Development Cost** (Based on 1 developer)
- Phase 1: 2-3 tuần × 5 ngày/tuần = **10-15 ngày**
- Phase 2: 2-3 tuần = **10-15 ngày**
- Phase 3: 3-4 tuần = **15-20 ngày**
- Phase 4: 4-8 tuần = **20-40 ngày**

**Tổng**: 55-90 ngày làm việc

### **Infrastructure Cost** (Ước tính hàng tháng)
- VPS/Cloud hosting: $10-50/tháng
- MongoDB Atlas: $0-25/tháng (Free tier - Shared cluster)
- File storage (AWS S3): $1-10/tháng
- Email service: $0-10/tháng (SendGrid free tier)
- SMS service: $0-50/tháng (tùy số lượng)
- Domain: $10-15/năm

**Tổng**: $20-145/tháng

---

## 🎓 HỌC TẬP & TÀI LIỆU

### **Tutorials cần thiết**
- WebRTC & Camera API
- Face Recognition với TensorFlow.js
- Socket.IO advanced patterns
- MongoDB performance optimization
- PWA development
- Machine Learning basics

### **Documentation**
- API documentation (Swagger/OpenAPI)
- User guide (cho giảng viên & sinh viên)
- Admin manual
- Developer documentation
- Deployment guide

---

## 🤝 ĐÓNG GÓP

Mọi ý tưởng mới hoặc đề xuất cải tiến đều được chào đón!

**Contact**:
- GitHub Issues
- Email: support@qrattendance.com
- Discord: [Join our community](#)

---

## 📝 GHI CHÚ

- Roadmap này là **đề xuất** và có thể thay đổi theo nhu cầu thực tế
- Thời gian estimate là ước tính cho 1 developer full-time
- Priority có thể điều chỉnh dựa trên feedback từ người dùng
- Một số tính năng có thể phát triển song song

**Last updated**: December 7, 2025
**Version**: 1.0
