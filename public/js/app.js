// API Configuration
const API_URL = 'http://localhost:5000/api';
let socket;
let currentUser = null;
let currentStream = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initEventListeners();
});

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentUser = JSON.parse(user);
        showPage('dashboardPage');
        initDashboard();
        connectSocket();
    } else {
        showPage('loginPage');
    }
}

// Show/Hide pages
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}

// Initialize event listeners
function initEventListeners() {
    // Login
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('showRegister').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('registerPage');
    });
    
    // Register
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('loginPage');
    });
    document.getElementById('regRole').addEventListener('change', (e) => {
        const studentIdGroup = document.getElementById('studentIdGroup');
        studentIdGroup.style.display = e.target.value === 'student' ? 'block' : 'none';
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Menu navigation
    document.querySelectorAll('.menu a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            showTab(page);
            
            document.querySelectorAll('.menu a').forEach(a => a.classList.remove('active'));
            e.target.classList.add('active');
        });
    });
    
    // Create class
    document.getElementById('createClassBtn').addEventListener('click', () => {
        openModal('createClassModal');
    });
    document.getElementById('createClassForm').addEventListener('submit', handleCreateClass);
    
    // Generate QR
    document.getElementById('generateQRForm').addEventListener('submit', handleGenerateQR);
    document.getElementById('useLocation').addEventListener('change', (e) => {
        document.getElementById('locationFields').style.display = e.target.checked ? 'block' : 'none';
    });
    document.getElementById('getCurrentLocation').addEventListener('click', getCurrentLocation);
    document.getElementById('downloadQR').addEventListener('click', downloadQRCode);
    document.getElementById('fullscreenQR').addEventListener('click', openFullscreenQR);
    document.getElementById('closeFullscreenQR').addEventListener('click', closeFullscreenQR);
    
    // Scan QR
    document.getElementById('startScan').addEventListener('click', startQRScan);
    document.getElementById('stopScan').addEventListener('click', stopQRScan);
    
    // Modal close
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            closeModal(e.target.closest('.modal').id);
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;
            showPage('dashboardPage');
            initDashboard();
            connectSocket();
        } else {
            alert(data.message || 'Đăng nhập thất bại');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Lỗi kết nối đến server');
    }
}

// Handle register
async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        fullName: document.getElementById('regFullName').value,
        username: document.getElementById('regUsername').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value,
        role: document.getElementById('regRole').value,
        studentId: document.getElementById('regStudentId').value
    };
    
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Đăng ký thành công!');
            showPage('loginPage');
            document.getElementById('registerForm').reset();
        } else {
            alert(data.message || 'Đăng ký thất bại');
        }
    } catch (error) {
        console.error('Register error:', error);
        alert('Lỗi kết nối đến server');
    }
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    if (socket) socket.disconnect();
    showPage('loginPage');
}

// Connect to Socket.IO
function connectSocket() {
    socket = io();
    
    socket.on('connect', () => {
        console.log('✅ Socket connected:', socket.id);
    });
    
    socket.on('disconnect', () => {
        console.log('❌ Socket disconnected');
    });
    
    socket.on('new-session', (session) => {
        console.log('🔔 New session received:', session);
        
        // Reload attendance list if student is on that tab
        if (currentUser && currentUser.role === 'student') {
            const attendanceTab = document.getElementById('attendanceTab');
            if (attendanceTab && attendanceTab.classList.contains('active')) {
                console.log('🔄 Reloading attendance list...');
                setTimeout(() => {
                    loadAttendance();
                }, 500); // Wait 500ms for DB to be fully saved
            }
            showNotification('🔔 Buổi học mới: ' + session.sessionName, 'info');
        }
    });
    
    socket.on('attendance-update', (data) => {
        console.log('📝 Attendance updated:', data);
        
        const attendanceTab = document.getElementById('attendanceTab');
        if (attendanceTab && attendanceTab.classList.contains('active')) {
            loadAttendance();
        }
    });
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === 'info' ? '#2196F3' : type === 'success' ? '#4CAF50' : '#f44336'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Initialize dashboard
async function initDashboard() {
    document.getElementById('userInfo').textContent = `👤 ${currentUser.fullName}`;
    
    // Show/hide buttons based on role
    if (currentUser.role === 'teacher' || currentUser.role === 'admin') {
        document.getElementById('createClassBtn').style.display = 'block';
    }
    
    loadDashboardStats();
    loadClasses();
}

// Show tab
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Load data for specific tabs
    if (tabName === 'dashboard') {
        loadDashboardStats();
    } else if (tabName === 'classes') {
        loadClasses();
    } else if (tabName === 'attendance') {
        loadAttendance();
    } else if (tabName === 'reports') {
        loadReports();
    }
}

// Load dashboard stats
async function loadDashboardStats() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/reports/dashboard`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load stats');
        }
        
        const stats = await response.json();
        
        let statsHTML = '';
        if (currentUser.role === 'teacher' || currentUser.role === 'admin') {
            statsHTML = `
                <div class="stat-card">
                    <h3>Tổng số lớp</h3>
                    <div class="stat-value">${stats.totalClasses || 0}</div>
                </div>
                <div class="stat-card">
                    <h3>Tổng sinh viên</h3>
                    <div class="stat-value">${stats.totalStudents || 0}</div>
                </div>
                <div class="stat-card">
                    <h3>Buổi học hôm nay</h3>
                    <div class="stat-value">${stats.todaySessions || 0}</div>
                </div>
                <div class="stat-card">
                    <h3>Buổi học đang diễn ra</h3>
                    <div class="stat-value">${stats.activeSessions || 0}</div>
                </div>
            `;
        } else {
            statsHTML = `
                <div class="stat-card">
                    <h3>Lớp học của tôi</h3>
                    <div class="stat-value">${stats.totalClasses || 0}</div>
                </div>
                <div class="stat-card">
                    <h3>Có mặt</h3>
                    <div class="stat-value">${stats.presentCount || 0}</div>
                </div>
                <div class="stat-card">
                    <h3>Đi muộn</h3>
                    <div class="stat-value">${stats.lateCount || 0}</div>
                </div>
                <div class="stat-card">
                    <h3>Tỷ lệ tham gia</h3>
                    <div class="stat-value">${stats.attendanceRate || 0}%</div>
                </div>
            `;
        }
        
        document.getElementById('statsGrid').innerHTML = statsHTML;
    } catch (error) {
        console.error('Error loading stats:', error);
        document.getElementById('statsGrid').innerHTML = `
            <div class="stat-card">
                <h3>⚠️ Không thể tải dữ liệu</h3>
                <p>Vui lòng thử lại sau</p>
            </div>
        `;
    }
}

// Load classes
async function loadClasses() {
    try {
        const token = localStorage.getItem('token');
        const endpoint = currentUser.role === 'student' ? '/classes/my-classes' : '/classes';
        
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load classes');
        }
        
        const classes = await response.json();
        
        let classesHTML = '<div class="classes-grid">';
        classes.forEach(cls => {
            const actions = currentUser.role === 'teacher' 
                ? `
                    <button class="btn btn-primary btn-sm" onclick="openGenerateQR('${cls._id}')">
                        📱 Tạo QR
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="viewClassDetails('${cls._id}')">
                        👥 Chi tiết
                    </button>
                `
                : `
                    <button class="btn btn-primary btn-sm" onclick="openScanQR('${cls._id}')">
                        📷 Điểm danh
                    </button>
                `;
            
            classesHTML += `
                <div class="class-card">
                    <h3>${cls.className}</h3>
                    <p class="class-code">Mã lớp: ${cls.classCode}</p>
                    <p>Giảng viên: ${cls.teacher.fullName}</p>
                    <p>Sinh viên: ${cls.students?.length || 0} người</p>
                    <div class="class-actions">
                        ${actions}
                    </div>
                </div>
            `;
        });
        classesHTML += '</div>';
        
        if (classes.length === 0) {
            classesHTML = '<p style="text-align: center; padding: 40px;">📚 Chưa có lớp học nào</p>';
        }
        
        document.getElementById('classesList').innerHTML = classesHTML;
    } catch (error) {
        console.error('Error loading classes:', error);
        document.getElementById('classesList').innerHTML = 
            '<p style="text-align: center; padding: 40px; color: red;">⚠️ Không thể tải danh sách lớp học</p>';
    }
}

// Create class
async function handleCreateClass(e) {
    e.preventDefault();
    
    const formData = {
        className: document.getElementById('className').value,
        classCode: document.getElementById('classCode').value,
        semester: document.getElementById('semester').value,
        year: parseInt(document.getElementById('year').value),
        description: document.getElementById('description').value
    };
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/classes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            alert('Tạo lớp thành công!');
            closeModal('createClassModal');
            document.getElementById('createClassForm').reset();
            loadClasses();
        } else {
            const data = await response.json();
            alert(data.message || 'Tạo lớp thất bại');
        }
    } catch (error) {
        console.error('Error creating class:', error);
        alert('Lỗi kết nối đến server');
    }
}

// Open generate QR modal
function openGenerateQR(classId) {
    document.getElementById('qrClassId').value = classId;
    document.getElementById('qrCodeDisplay').style.display = 'none';
    openModal('generateQRModal');
}

// Handle generate QR
async function handleGenerateQR(e) {
    e.preventDefault();
    
    const formData = {
        classId: document.getElementById('qrClassId').value,
        sessionName: document.getElementById('sessionName').value,
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        location: document.getElementById('location').value
    };
    
    if (document.getElementById('useLocation').checked) {
        // Chuyển đổi dấu phẩy thành dấu chấm nếu có
        const latValue = document.getElementById('latitude').value.replace(',', '.');
        const lngValue = document.getElementById('longitude').value.replace(',', '.');
        
        formData.locationCoords = {
            latitude: parseFloat(latValue),
            longitude: parseFloat(lngValue)
        };
        formData.maxDistance = parseInt(document.getElementById('maxDistance').value);
        formData.gpsRequired = document.getElementById('gpsRequired').checked;
    } else {
        // Nếu không dùng GPS thì set gpsRequired = false
        formData.gpsRequired = false;
    }
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/qrcode/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            document.getElementById('qrCodeImage').src = data.qrCodeImage;
            document.getElementById('qrCodeInfo').textContent = 
                `Buổi học: ${data.sessionName} | Thời gian: ${new Date(data.startTime).toLocaleString('vi-VN')}:00 - ${new Date(data.endTime).toLocaleString('vi-VN')}`;
            document.getElementById('qrCodeDisplay').style.display = 'block';
            
            // Show success message
            showNotification('✅ Tạo QR thành công: ' + data.sessionName, 'success');
        } else {
            alert(data.message || 'Tạo QR thất bại');
        }
    } catch (error) {
        console.error('Error generating QR:', error);
        alert('Lỗi kết nối đến server');
    }
}

// Get current location
function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            document.getElementById('latitude').value = position.coords.latitude;
            document.getElementById('longitude').value = position.coords.longitude;
        }, (error) => {
            alert('Không thể lấy vị trí hiện tại');
        });
    } else {
        alert('Trình duyệt không hỗ trợ định vị GPS');
    }
}

// Download QR code
function downloadQRCode() {
    const img = document.getElementById('qrCodeImage');
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = img.src;
    link.click();
}

// Open fullscreen QR
function openFullscreenQR() {
    const qrImage = document.getElementById('qrCodeImage');
    const qrInfo = document.getElementById('qrCodeInfo');
    
    // Copy to fullscreen elements
    document.getElementById('fullscreenQRImage').src = qrImage.src;
    document.getElementById('fullscreenQRInfo').textContent = qrInfo.textContent;
    
    // Show fullscreen modal
    document.getElementById('fullscreenQRModal').style.display = 'flex';
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
}

// Close fullscreen QR
function closeFullscreenQR() {
    document.getElementById('fullscreenQRModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Close on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const fullscreenModal = document.getElementById('fullscreenQRModal');
        if (fullscreenModal.style.display === 'flex') {
            closeFullscreenQR();
        }
    }
});

// Open scan QR modal
function openScanQR(classId) {
    openModal('scanQRModal');
}

// Start QR scan
async function startQRScan() {
    try {
        // Show video and hide message
        const video = document.getElementById('qrVideo');
        video.style.display = 'block';
        document.getElementById('scanningMessage').style.display = 'none';
        document.getElementById('scanResult').innerHTML = '';
        
        currentStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        video.srcObject = currentStream;
        
        document.getElementById('startScan').style.display = 'none';
        document.getElementById('stopScan').style.display = 'inline-block';
        
        scanQRCode();
    } catch (error) {
        console.error('Error starting scan:', error);
        alert('Không thể truy cập camera');
    }
}

// Stop QR scan
function stopQRScan() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
    }
    document.getElementById('startScan').style.display = 'inline-block';
    document.getElementById('stopScan').style.display = 'none';
}

// Scan QR code
function scanQRCode() {
    const video = document.getElementById('qrVideo');
    const canvas = document.getElementById('qrCanvas');
    const context = canvas.getContext('2d');
    
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        if (code) {
            stopQRScan();
            handleQRCodeScanned(code.data);
            return;
        }
    }
    
    if (currentStream) {
        requestAnimationFrame(scanQRCode);
    }
}

// Handle QR code scanned
async function handleQRCodeScanned(qrData) {
    try {
        console.log('📱 QR Data received:', qrData);
        
        document.getElementById('scanResult').innerHTML = 
            '<div class="alert alert-info">⏳ Đang xác thực QR...</div>';

        // Verify QR code first
        const verifyResponse = await fetch(`${API_URL}/qrcode/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ qrCodeData: qrData })
        });
        
        const verifyData = await verifyResponse.json();
        console.log('✅ Verify response:', verifyData);
        
        if (!verifyResponse.ok) {
            document.getElementById('scanResult').innerHTML = 
                `<div class="alert alert-danger">❌ ${verifyData.message}</div>`;
            return;
        }

        // Stop QR scanning and hide video
        stopQRScan();
        document.getElementById('qrVideo').style.display = 'none';
        
        // Show scanning message
        document.getElementById('scanningMessage').style.display = 'block';
        
        // Wait a moment for UI update
        await new Promise(resolve => setTimeout(resolve, 500));

        // Show face capture instruction
        document.getElementById('scanResult').innerHTML = `
            <div class="alert alert-info" style="text-align: center;">
                <h3>📸 Chuẩn bị chụp ảnh khuôn mặt</h3>
                <p>Hãy nhìn thẳng vào camera</p>
                <div id="countdown" style="font-size: 48px; font-weight: bold; margin: 20px 0;">3</div>
            </div>
        `;

        // Countdown 3, 2, 1
        for (let i = 3; i > 0; i--) {
            document.getElementById('countdown').textContent = i;
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        document.getElementById('countdown').textContent = '📸';
        
        // Show video again for face capture
        const video = document.getElementById('qrVideo');
        video.style.display = 'block';
        
        // Restart camera for face capture
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'user', // Front camera
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });
        video.srcObject = stream;
        await video.play();
        
        // Wait for video to be ready
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Capture face image
        const canvas = document.createElement('canvas');
        
        // Resize to smaller dimensions to reduce file size
        const maxWidth = 640;
        const maxHeight = 480;
        const videoWidth = video.videoWidth || 1280;
        const videoHeight = video.videoHeight || 720;
        
        let width = videoWidth;
        let height = videoHeight;
        
        // Calculate scaling
        if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
        }
        if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
        }
        
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        context.drawImage(video, 0, 0, width, height);
        
        // Stop camera after capture
        stream.getTracks().forEach(track => track.stop());
        
        // Use lower quality to reduce size (0.6 = 60%)
        const faceImage = canvas.toDataURL('image/jpeg', 0.6);
        console.log('📸 Face image captured, size:', faceImage.length, 'dimensions:', width, 'x', height);
        
        // Show captured image preview
        document.getElementById('scanResult').innerHTML = `
            <div class="alert alert-info" style="text-align: center;">
                <h3>✅ Đã chụp ảnh!</h3>
                <img src="${faceImage}" style="max-width: 300px; border-radius: 10px; margin: 10px 0;" />
                <p>Đang xử lý điểm danh...</p>
            </div>
        `;

        // Get current location
        let latitude, longitude;
        
        // Chỉ lấy GPS nếu session yêu cầu
        if (verifyData.session.gpsRequired && navigator.geolocation) {
            try {
                document.getElementById('scanResult').innerHTML = `
                    <div class="alert alert-info" style="text-align: center;">
                        <p>🌍 Đang lấy vị trí GPS...</p>
                        <div class="spinner" style="margin: 20px auto;"></div>
                    </div>
                `;
                
                const position = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 15000,
                        maximumAge: 0
                    });
                });
                latitude = position.coords.latitude;
                longitude = position.coords.longitude;
                console.log('📍 GPS:', { latitude, longitude });
            } catch (gpsError) {
                console.log('⚠️ GPS error:', gpsError);
                
                // Hide scanning message
                document.getElementById('scanningMessage').style.display = 'none';
                
                document.getElementById('scanResult').innerHTML = `
                    <div class="alert alert-danger">
                        <h3>❌ Lỗi GPS</h3>
                        <p>Buổi học này yêu cầu bật GPS để điểm danh.</p>
                        <p><strong>Hướng dẫn:</strong></p>
                        <ul style="text-align: left;">
                            <li>Bật GPS/Location trên thiết bị</li>
                            <li>Cho phép trình duyệt truy cập vị trí</li>
                            <li>Đợi vài giây để GPS định vị</li>
                            <li>Thử quét lại mã QR</li>
                        </ul>
                        <p><em>Lỗi: ${gpsError.message}</em></p>
                    </div>
                `;
                return;
            }
        }

        // Check in with face image
        const token = localStorage.getItem('token');
        console.log('🔐 Session ID:', verifyData.session._id);
        
        const checkinResponse = await fetch(`${API_URL}/attendance/checkin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                sessionId: verifyData.session._id,
                latitude,
                longitude,
                faceImage
            })
        });
        
        const checkinData = await checkinResponse.json();
        console.log('📝 Checkin response:', checkinData);
        
        if (checkinResponse.ok) {
            // Handle both response formats
            const attendance = checkinData.attendance || { 
                status: checkinData.status || 'present', 
                checkInTime: checkinData.checkInTime || new Date() 
            };
            
            const statusText = attendance.status === 'present' ? '✅ Có mặt' : '⏰ Đi muộn';
            const timeText = new Date(attendance.checkInTime).toLocaleString('vi-VN');
            
            document.getElementById('scanResult').innerHTML = `
                <div class="alert alert-success" style="text-align: center;">
                    <h3>✅ Điểm danh thành công!</h3>
                    <img src="${faceImage}" style="max-width: 250px; border-radius: 10px; margin: 10px 0;" />
                    <p><strong>Buổi học:</strong> ${verifyData.session.sessionName}</p>
                    <p><strong>Trạng thái:</strong> ${statusText}</p>
                    <p><strong>Thời gian:</strong> ${timeText}</p>
                    <p style="color: #4CAF50;"><strong>✅ Đã lưu ảnh xác thực</strong></p>
                </div>
            `;
            
            // Hide scanning message
            document.getElementById('scanningMessage').style.display = 'none';
            
            // Reload attendance list
            if (document.getElementById('attendanceTab').classList.contains('active')) {
                loadAttendance();
            }
        } else {
            // Hide scanning message
            document.getElementById('scanningMessage').style.display = 'none';
            
            document.getElementById('scanResult').innerHTML = 
                `<div class="alert alert-danger">❌ ${checkinData.message || 'Điểm danh thất bại'}<br><small>${checkinData.detail || ''}</small></div>`;
        }
    } catch (error) {
        console.error('❌ Error handling QR code:', error);
        
        // Hide scanning message
        document.getElementById('scanningMessage').style.display = 'none';
        
        document.getElementById('scanResult').innerHTML = 
            '<div class="alert alert-danger">❌ Lỗi xử lý mã QR. Vui lòng thử lại.</div>';
    }
}

// Load attendance
async function loadAttendance() {
    try {
        const token = localStorage.getItem('token');
        
        if (currentUser.role === 'student') {
            // Lấy danh sách lớp của sinh viên
            const classesRes = await fetch(`${API_URL}/classes/my-classes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const classes = await classesRes.json();
            console.log('📚 My classes:', classes);
            
            if (classes.length === 0) {
                document.getElementById('attendanceContent').innerHTML = `
                    <div style="text-align: center; padding: 40px;">
                        <h3>📚 Chưa có lớp học nào</h3>
                    </div>
                `;
                return;
            }
            
            // Lấy tất cả buổi học đang hoạt động
            let activeSessions = [];
            for (const cls of classes) {
                const sessionsRes = await fetch(`${API_URL}/attendance/class/${cls._id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const sessions = await sessionsRes.json();
                console.log(`📋 Sessions for class ${cls.className}:`, sessions);
                
                // Lọc các buổi đang diễn ra (không cần check isActive vì đã lọc theo thời gian)
                const now = new Date();
                const active = sessions.filter(s => {
                    const start = new Date(s.startTime);
                    const end = new Date(s.endTime);
                    console.log(`⏰ Checking session "${s.sessionName}": now=${now}, start=${start}, end=${end}, valid=${now >= start && now <= end}`);
                    return now >= start && now <= end;
                });
                
                activeSessions.push(...active.map(s => ({ ...s, className: cls.className })));
            }
            
            console.log('✅ Active sessions:', activeSessions);
            
            let html = '<h3>📋 Buổi học đang diễn ra</h3>';
            
            if (activeSessions.length === 0) {
                html += `
                    <div style="text-align: center; padding: 40px; background: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                        <h4>📅 Không có buổi học nào đang diễn ra</h4>
                        <p>Vào menu "Lớp học" để xem danh sách lớp và quét QR khi giảng viên tạo</p>
                    </div>
                `;
            } else {
                html += '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; margin-top: 20px;">';
                
                activeSessions.forEach(session => {
                    const hasAttended = session.attendances.some(
                        att => att.student._id === currentUser.id || att.student === currentUser.id
                    );
                    
                    html += `
                        <div class="class-card" style="border-left: 4px solid ${hasAttended ? '#4CAF50' : '#2196F3'};">
                            <h3>${session.sessionName}</h3>
                            <p><strong>Lớp:</strong> ${session.className || 'N/A'}</p>
                            <p><strong>Thời gian:</strong> ${new Date(session.startTime).toLocaleTimeString('vi-VN')} - ${new Date(session.endTime).toLocaleTimeString('vi-VN')}</p>
                            <p><strong>Địa điểm:</strong> ${session.location}</p>
                            ${hasAttended 
                                ? '<p style="color: #4CAF50; font-weight: bold;">✅ Đã điểm danh</p>'
                                : `<button class="btn btn-primary" onclick="quickScanQR('${session._id}')">📷 Điểm danh ngay</button>`
                            }
                        </div>
                    `;
                });
                
                html += '</div>';
            }
            
            document.getElementById('attendanceContent').innerHTML = html;
            
        } else {
            // Giảng viên - hiển thị các buổi đã tạo
            const classesRes = await fetch(`${API_URL}/classes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const classes = await classesRes.json();
            
            let allSessions = [];
            for (const cls of classes) {
                const sessionsRes = await fetch(`${API_URL}/attendance/class/${cls._id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const sessions = await sessionsRes.json();
                allSessions.push(...sessions.map(s => ({ ...s, className: cls.className })));
            }
            
            // Sắp xếp theo thời gian mới nhất
            allSessions.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
            
            let html = '<h3>📋 Các buổi điểm danh</h3>';
            
            if (allSessions.length === 0) {
                html += '<p style="text-align: center; padding: 40px;">Chưa có buổi điểm danh nào</p>';
            } else {
                html += '<div style="overflow-x: auto;"><table class="table"><thead><tr>';
                html += '<th>Buổi học</th><th>Lớp</th><th>Thời gian</th><th>Địa điểm</th><th>Đã điểm danh</th><th>Trạng thái</th><th>Thao tác</th>';
                html += '</tr></thead><tbody>';
                
                allSessions.forEach(session => {
                    const now = new Date();
                    const start = new Date(session.startTime);
                    const end = new Date(session.endTime);
                    const isActive = now >= start && now <= end && session.isActive;
                    
                    html += `<tr>
                        <td>${session.sessionName}</td>
                        <td>${session.className || 'N/A'}</td>
                        <td>${start.toLocaleString('vi-VN')}</td>
                        <td>${session.location}</td>
                        <td>${session.attendances.length} sinh viên</td>
                        <td><span class="badge ${isActive ? 'badge-success' : 'badge-secondary'}">${isActive ? 'Đang diễn ra' : 'Đã kết thúc'}</span></td>
                        <td>
                            <button class="btn btn-secondary btn-sm" onclick="viewSessionImages('${session._id}')" title="Xem ảnh điểm danh">
                                📸 Ảnh
                            </button>
                        </td>
                    </tr>`;
                });
                
                html += '</tbody></table></div>';
            }
            
            document.getElementById('attendanceContent').innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading attendance:', error);
        document.getElementById('attendanceContent').innerHTML = 
            '<p style="text-align: center; padding: 40px; color: red;">⚠️ Không thể tải dữ liệu điểm danh</p>';
    }
}

// Quick scan QR for active session
function quickScanQR(sessionId) {
    // Store session ID for later use
    window.currentSessionId = sessionId;
    openModal('scanQRModal');
}

// Load reports
async function loadReports() {
    try {
        const token = localStorage.getItem('token');
        const endpoint = currentUser.role === 'student' 
            ? `/reports/student/${currentUser.id}` 
            : '/classes';
        
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load reports');
        }
        
        const data = await response.json();
        
        if (currentUser.role === 'student') {
            let reportsHTML = '<h3>Lịch sử điểm danh</h3>';
            if (data.length === 0) {
                reportsHTML += '<p style="text-align: center; padding: 40px;">📋 Chưa có lịch sử điểm danh</p>';
            } else {
                reportsHTML += '<div style="overflow-x: auto;"><table class="table"><thead><tr>';
                reportsHTML += '<th>Buổi học</th><th>Lớp</th><th>Thời gian</th><th>Trạng thái</th>';
                reportsHTML += '</tr></thead><tbody>';
                data.forEach(item => {
                    const statusClass = item.status === 'present' ? 'badge-success' : 
                                       item.status === 'late' ? 'badge-warning' : 'badge-danger';
                    const statusText = item.status === 'present' ? 'Có mặt' : 
                                      item.status === 'late' ? 'Đi muộn' : 'Vắng';
                    reportsHTML += `<tr>
                        <td>${item.sessionName}</td>
                        <td>${item.class.className}</td>
                        <td>${new Date(item.startTime).toLocaleString('vi-VN')}</td>
                        <td><span class="badge ${statusClass}">${statusText}</span></td>
                    </tr>`;
                });
                reportsHTML += '</tbody></table></div>';
            }
            document.getElementById('reportsContent').innerHTML = reportsHTML;
        } else {
            let reportsHTML = '<h3>Chọn lớp học để xem báo cáo</h3>';
            reportsHTML += '<div class="classes-grid">';
            data.forEach(cls => {
                reportsHTML += `
                    <div class="class-card" onclick="viewClassReport('${cls._id}')" style="cursor: pointer;">
                        <h3>${cls.className}</h3>
                        <p class="class-code">Mã lớp: ${cls.classCode}</p>
                        <p>Sinh viên: ${cls.students?.length || 0} người</p>
                        <button class="btn btn-secondary btn-sm">📊 Xem báo cáo</button>
                    </div>
                `;
            });
            reportsHTML += '</div>';
            document.getElementById('reportsContent').innerHTML = reportsHTML;
        }
    } catch (error) {
        console.error('Error loading reports:', error);
        document.getElementById('reportsContent').innerHTML = 
            '<p style="text-align: center; padding: 40px; color: red;">⚠️ Không thể tải báo cáo</p>';
    }
}

// View class details
async function viewClassDetails(classId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/classes/${classId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const classData = await response.json();
        
        // Store current class ID
        window.currentClassId = classId;
        
        // Display class info
        let classInfoHTML = `
            <div class="class-card">
                <h3>${classData.className}</h3>
                <p><strong>Mã lớp:</strong> ${classData.classCode}</p>
                <p><strong>Giảng viên:</strong> ${classData.teacher.fullName}</p>
                <p><strong>Học kỳ:</strong> ${classData.semester || 'N/A'}</p>
                <p><strong>Năm học:</strong> ${classData.year || 'N/A'}</p>
                <p><strong>Tổng sinh viên:</strong> ${classData.students.length} người</p>
            </div>
        `;
        document.getElementById('classInfo').innerHTML = classInfoHTML;
        
        // Display students list
        let studentsHTML = '';
        if (classData.students.length === 0) {
            studentsHTML = '<p style="text-align: center; padding: 20px; color: #999;">Chưa có sinh viên nào trong lớp</p>';
        } else {
            studentsHTML = '<table class="table"><thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th><th>Thao tác</th></tr></thead><tbody>';
            classData.students.forEach(student => {
                studentsHTML += `
                    <tr>
                        <td>${student.studentId || 'N/A'}</td>
                        <td>${student.fullName}</td>
                        <td>${student.email}</td>
                        <td><button class="btn btn-danger btn-sm" onclick="removeStudentFromClass('${classId}', '${student._id}')">🗑️ Xóa</button></td>
                    </tr>
                `;
            });
            studentsHTML += '</tbody></table>';
        }
        document.getElementById('studentsList').innerHTML = studentsHTML;
        
        openModal('classDetailModal');
        
    } catch (error) {
        console.error('Error viewing class details:', error);
        alert('Không thể tải thông tin lớp học');
    }
}

// Add student button handler
document.getElementById('addStudentBtn').addEventListener('click', () => {
    const form = document.getElementById('addStudentForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    if (form.style.display === 'block') {
        document.getElementById('searchStudent').focus();
    }
});

// Search students
let searchTimeout;
document.getElementById('searchStudent').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();
    
    if (query.length < 2) {
        document.getElementById('searchResults').innerHTML = '';
        return;
    }
    
    searchTimeout = setTimeout(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/students/search?q=${encodeURIComponent(query)}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            const students = await response.json();
            
            let resultsHTML = '';
            if (students.length === 0) {
                resultsHTML = '<p style="padding: 10px; color: #999;">Không tìm thấy sinh viên</p>';
            } else {
                students.forEach(student => {
                    resultsHTML += `
                        <div style="padding: 10px; border-bottom: 1px solid #ddd; cursor: pointer; display: flex; justify-content: space-between; align-items: center;"
                             onmouseover="this.style.background='#f0f0f0'" 
                             onmouseout="this.style.background='white'">
                            <div>
                                <strong>${student.fullName}</strong> (${student.studentId || 'N/A'})<br>
                                <small style="color: #666;">${student.email}</small>
                            </div>
                            <button class="btn btn-primary btn-sm" onclick="addStudentToClass('${student._id}')">➕ Thêm</button>
                        </div>
                    `;
                });
            }
            
            document.getElementById('searchResults').innerHTML = resultsHTML;
            
        } catch (error) {
            console.error('Error searching students:', error);
        }
    }, 300);
});

// Add student to class
async function addStudentToClass(studentId) {
    try {
        const token = localStorage.getItem('token');
        const classId = window.currentClassId;
        
        const response = await fetch(`${API_URL}/classes/${classId}/students`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ studentIds: [studentId] })
        });
        
        if (response.ok) {
            // Reload class details
            document.getElementById('searchStudent').value = '';
            document.getElementById('searchResults').innerHTML = '';
            document.getElementById('addStudentForm').style.display = 'none';
            viewClassDetails(classId);
        } else {
            const data = await response.json();
            alert(data.message || 'Không thể thêm sinh viên');
        }
    } catch (error) {
        console.error('Error adding student:', error);
        alert('Lỗi khi thêm sinh viên');
    }
}

// Remove student from class
async function removeStudentFromClass(classId, studentId) {
    if (!confirm('Bạn có chắc muốn xóa sinh viên này khỏi lớp?')) {
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/classes/${classId}/students/${studentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            viewClassDetails(classId);
        } else {
            alert('Không thể xóa sinh viên');
        }
    } catch (error) {
        console.error('Error removing student:', error);
        alert('Lỗi khi xóa sinh viên');
    }
}

// View class report
async function viewClassReport(classId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/reports/class/${classId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load report');
        }
        
        const report = await response.json();
        
        let reportsHTML = `
            <div style="margin-bottom: 20px;">
                <button class="btn btn-secondary" onclick="loadReports()">← Quay lại</button>
            </div>
            <h2>📊 Báo cáo lớp: ${report.class.className}</h2>
            <div class="stats-grid" style="margin: 20px 0;">
                <div class="stat-card">
                    <h3>Tổng số buổi học</h3>
                    <div class="stat-value">${report.totalSessions}</div>
                </div>
                <div class="stat-card">
                    <h3>Tổng sinh viên</h3>
                    <div class="stat-value">${report.totalStudents}</div>
                </div>
            </div>
        `;
        
        if (report.report.length === 0) {
            reportsHTML += '<p style="text-align: center; padding: 40px;">📋 Chưa có dữ liệu điểm danh</p>';
        } else {
            reportsHTML += '<h3>Thống kê điểm danh từng sinh viên</h3>';
            reportsHTML += '<div style="overflow-x: auto;"><table class="table"><thead><tr>';
            reportsHTML += '<th>MSSV</th><th>Họ tên</th><th>Có mặt</th><th>Đi muộn</th><th>Vắng</th><th>Điểm (10)</th><th>Thao tác</th>';
            reportsHTML += '</tr></thead><tbody>';
            
            report.report.forEach(item => {
                const score = parseFloat(item.score);
                const scoreClass = score >= 8 ? 'badge-success' : score >= 5 ? 'badge-warning' : 'badge-danger';
                
                reportsHTML += `<tr>
                    <td>${item.student.studentId || 'N/A'}</td>
                    <td>${item.student.fullName}</td>
                    <td>${item.presentCount}</td>
                    <td>${item.lateCount}</td>
                    <td>${item.absentCount}</td>
                    <td><span class="badge ${scoreClass}">${score}</span></td>
                    <td><button class="btn btn-secondary btn-sm" onclick="viewStudentDetail('${classId}', '${item.student.id}')">Chi tiết</button></td>
                </tr>`;
            });
            
            reportsHTML += '</tbody></table></div>';
        }
        
        document.getElementById('reportsContent').innerHTML = reportsHTML;
        
    } catch (error) {
        console.error('Error loading class report:', error);
        alert('Không thể tải báo cáo lớp học');
    }
}

// View student detail and manage excused absences
async function viewStudentDetail(classId, studentId) {
    try {
        const token = localStorage.getItem('token');
        
        // Lấy tất cả các buổi học của lớp
        const response = await fetch(`${API_URL}/attendance/class/${classId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const sessions = await response.json();
        
        let detailHTML = `
            <div style="margin-bottom: 20px;">
                <button class="btn btn-secondary" onclick="viewClassReport('${classId}')">← Quay lại</button>
            </div>
            <h3>📋 Chi tiết điểm danh sinh viên</h3>
        `;
        
        detailHTML += '<div style="overflow-x: auto;"><table class="table"><thead><tr>';
        detailHTML += '<th>Buổi học</th><th>Thời gian</th><th>Trạng thái</th><th>Thao tác</th>';
        detailHTML += '</tr></thead><tbody>';
        
        sessions.forEach(session => {
            const attendance = session.attendances.find(
                att => (att.student._id || att.student).toString() === studentId
            );
            
            let status = 'Vắng';
            let statusClass = 'badge-danger';
            let isExcused = false;
            
            if (attendance) {
                if (attendance.status === 'present') {
                    status = 'Có mặt';
                    statusClass = 'badge-success';
                } else if (attendance.status === 'late') {
                    status = 'Đi muộn';
                    statusClass = 'badge-warning';
                }
                isExcused = attendance.excused || false;
            }
            
            const sessionTime = new Date(session.startTime).toLocaleString('vi-VN');
            
            detailHTML += `<tr>
                <td>${session.sessionName}</td>
                <td>${sessionTime}</td>
                <td><span class="badge ${statusClass}">${status}${isExcused ? ' (Có phép)' : ''}</span></td>
                <td>
                    ${status === 'Vắng' ? 
                        `<button class="btn btn-sm ${isExcused ? 'btn-danger' : 'btn-secondary'}" 
                                onclick="toggleExcused('${session._id}', '${studentId}', ${!isExcused})">
                            ${isExcused ? '❌ Hủy có phép' : '✅ Đánh dấu có phép'}
                         </button>` 
                        : '<span style="color: #999;">-</span>'
                    }
                </td>
            </tr>`;
        });
        
        detailHTML += '</tbody></table></div>';
        
        // Tính điểm
        let score = 10;
        sessions.forEach(session => {
            const attendance = session.attendances.find(
                att => (att.student._id || att.student).toString() === studentId
            );
            if (!attendance) {
                score -= 1; // Vắng không phép
            } else if (attendance.excused) {
                score -= 0.5; // Vắng có phép
            }
        });
        score = Math.max(0, score);
        
        detailHTML += `
            <div class="stat-card" style="margin-top: 20px; text-align: center;">
                <h3>Điểm chuyên cần</h3>
                <div class="stat-value" style="color: ${score >= 8 ? '#4CAF50' : score >= 5 ? '#ff9800' : '#f44336'}">
                    ${score.toFixed(1)}/10
                </div>
                <p style="margin-top: 10px; color: #666;">
                    Vắng không phép: -1 điểm | Vắng có phép: -0.5 điểm
                </p>
            </div>
        `;
        
        document.getElementById('reportsContent').innerHTML = detailHTML;
        
    } catch (error) {
        console.error('Error viewing student detail:', error);
        alert('Không thể tải chi tiết sinh viên');
    }
}

// Toggle excused status
async function toggleExcused(sessionId, studentId, isExcused) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/attendance/session/${sessionId}/excused`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ studentId, excused: isExcused })
        });
        
        if (response.ok) {
            // Reload chi tiết
            const classId = document.querySelector('[onclick*="viewClassReport"]')?.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
            if (classId) {
                viewStudentDetail(classId, studentId);
            }
        } else {
            alert('Không thể cập nhật trạng thái có phép');
        }
    } catch (error) {
        console.error('Error toggling excused:', error);
        alert('Lỗi khi cập nhật');
    }
}

// View attendance images for a session
async function viewSessionImages(sessionId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/attendance/session/${sessionId}/images`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load images');
        }
        
        const data = await response.json();
        
        let html = `
            <div class="modal active" id="imageGalleryModal">
                <div class="modal-content" style="max-width: 1200px; max-height: 90vh; overflow-y: auto;">
                    <span class="close" onclick="document.getElementById('imageGalleryModal').remove()">&times;</span>
                    <h2>📸 Ảnh điểm danh - ${data.sessionName}</h2>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-top: 20px;">
        `;
        
        if (data.images.length === 0) {
            html += '<p style="text-align: center; grid-column: 1/-1;">Chưa có sinh viên nào điểm danh</p>';
        } else {
            for (const img of data.images) {
                const statusBadge = img.status === 'present' ? 'badge-success' : 
                                   img.status === 'late' ? 'badge-warning' : 'badge-danger';
                const statusText = img.status === 'present' ? 'Có mặt' : 
                                  img.status === 'late' ? 'Đi muộn' : 'Vắng';
                
                // Get address from coordinates
                let addressText = 'Đang tải...';
                if (img.location && img.location.latitude && img.location.longitude) {
                    addressText = `📍 ${img.location.latitude.toFixed(6)}, ${img.location.longitude.toFixed(6)}`;
                }
                
                html += `
                    <div style="border: 1px solid #ddd; border-radius: 8px; padding: 15px; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        ${img.faceImage ? 
                            `<img src="${img.faceImage}" style="width: 100%; height: 250px; object-fit: cover; border-radius: 4px;" alt="Face">` :
                            '<div style="width: 100%; height: 250px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; border-radius: 4px;">Không có ảnh</div>'
                        }
                        <h4 style="margin: 10px 0 5px;">${img.student.fullName}</h4>
                        <p style="margin: 5px 0; color: #666; font-size: 14px;">MSSV: ${img.student.studentId || 'N/A'}</p>
                        <p style="margin: 5px 0;"><span class="badge ${statusBadge}">${statusText}</span></p>
                        <div style="font-size: 13px; color: #555; margin-top: 10px; line-height: 1.6;">
                            <p style="margin: 3px 0;">⏰ ${new Date(img.checkInTime).toLocaleString('vi-VN')}</p>
                            <p style="margin: 3px 0;" id="address_${img.student._id || img.student.id}">${addressText}</p>
                            <p style="margin: 3px 0; word-break: break-all;">🌐 IP: <strong>${img.ipAddress || 'N/A'}</strong></p>
                        </div>
                    </div>
                `;
            }
            
            // Load addresses after rendering
            setTimeout(async () => {
                for (const img of data.images) {
                    if (img.location && img.location.latitude && img.location.longitude) {
                        const address = await getAddressFromCoords(img.location.latitude, img.location.longitude);
                        const elementId = `address_${img.student._id || img.student.id}`;
                        const element = document.getElementById(elementId);
                        if (element) {
                            element.innerHTML = `📍 ${address}`;
                        }
                    }
                }
            }, 100);
        }
        
        html += `
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', html);
    } catch (error) {
        console.error('Error viewing images:', error);
        alert('Không thể tải ảnh điểm danh');
    }
}

// Get address from GPS coordinates using Nominatim OpenStreetMap
async function getAddressFromCoords(lat, lng) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'User-Agent': 'QR Attendance System'
                }
            }
        );
        
        if (!response.ok) {
            return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        }
        
        const data = await response.json();
        
        if (data.address) {
            const parts = [];
            if (data.address.road) parts.push(data.address.road);
            if (data.address.suburb) parts.push(data.address.suburb);
            if (data.address.city) parts.push(data.address.city);
            if (data.address.state) parts.push(data.address.state);
            
            return parts.length > 0 ? parts.join(', ') : data.display_name;
        }
        
        return data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    } catch (error) {
        console.error('Error getting address:', error);
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
}


// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    if (modalId === 'scanQRModal') {
        stopQRScan();
    }
}
