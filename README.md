# Đồ Gỗ Trường Vinh — Ứng Dụng Phối Mẫu Gian Thờ & Bình Chọn Dòng Họ

Ứng dụng web tĩnh (ES6 Modules) kết hợp backend **Google Apps Script + Google Sheets** có xác thực mật khẩu băm **SHA-256**, cấp phiên đăng nhập tạm thời (Token) và tính năng **Phòng Bình Chọn Gia Đình / Dòng Họ**.

## Cấu trúc thư mục
```text
dogo-truongvinh-app/
├── index.html               # Giao diện chính & điều phối module
├── README.md                # Hướng dẫn cài đặt
├── config/
│   └── workshop.js          # Cấu hình xưởng, 6 loại gỗ, URL API
├── modules/
│   ├── loban.js             # Lõi tính thước Lỗ Ban 38.8cm (Âm trạch)
│   ├── renderer.js          # Vẽ phối cảnh Canvas & xuất ảnh PNG
│   ├── api.js               # Kết nối Apps Script (có sẵn chế độ Demo Offline)
│   ├── viral-poll.js        # Logic tạo & bỏ phiếu Bình Chọn Dòng Họ
│   └── admin.js             # Giao diện Quản trị & xuất CSV (bảo vệ bằng Token)
└── backend/
    └── Code.gs              # Mã nguồn dán vào Google Apps Script
```

## Hướng dẫn triển khai nhanh (0 đồng)
1. **Tạo Google Sheet & Apps Script:**
   - Mở Google Sheet mới -> **Tiện ích mở rộng > Apps Script**.
   - Dán toàn bộ nội dung file `backend/Code.gs` -> Lưu -> Chọn hàm `setupDatabase` và bấm **Chạy (Run)** để cấp quyền và tự tạo 5 tab dữ liệu (Mật khẩu mặc định: `truongvinh2026`).
2. **Xuất bản Web App:**
   - Bấm **Triển khai (Deploy) > Triển khai mới** -> Loại: **Ứng dụng web (Web app)**.
   - Mục *Người có quyền truy cập*: chọn **Bất kỳ ai (Anyone)** -> Triển khai và sao chép URL Web App.
3. **Gắn URL API vào Web:**
   - Mở `config/workshop.js` và dán URL vừa chép vào thuộc tính `apiUrl`.
   - *(Nếu để trống `apiUrl`, web tự động chạy chế độ Demo Offline lưu trên trình duyệt).*
4. **Đẩy lên GitHub Pages:**
   - Upload toàn bộ các file (giữ nguyên cấu trúc thư mục) lên repository GitHub và bật **Settings > Pages**.
