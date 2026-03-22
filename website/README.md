# 🎓 Graduation AI (Frontend)

**Cổng thông tin học thuật số** - Hệ thống hỗ trợ giảng viên tạo đề thi thông minh dựa trên AI, được tối ưu hóa cho giáo dục hiện đại.

---

## 🚀 Công nghệ sử dụng (Tech Stack)

- **Frontend Core:** React 19 (Hooks & Functional Components)
- **Language:** TypeScript (Strict typing for DTOs & Props)
- **Build Tool:** Vite 6 + NPM
- **Styling:** Tailwind CSS v4 (Using the new engine)
- **Routing:** React Router v7
- **HTTP Client:** Axios (Interceptors configured for JWT & Global errors)

---

## 📂 Cấu trúc thư mục (Project Structure)

Dự án được tổ chức theo mô hình module hóa để dễ dàng bảo trì và mở rộng:

```text
Graduation-Project-Web/
├── public/                 # Tài sản tĩnh (Logo, favicon)
├── src/
│   ├── api/                # Cấu hình Axios & Interceptors
│   ├── assets/             # Hình ảnh, icons tĩnh
│   ├── components/         # Các UI Components dùng chung (Button, Input, Card...)
│   ├── layouts/            # Các khung giao diện chính (Sidebar, DashboardLayout...)
│   ├── pages/              # Các trang chức năng chính
│   │   ├── Login/          # Trang đăng nhập
│   │   ├── Signup/         # Trang đăng ký
│   │   ├── Dashboard/      # Trang tổng quan
│   │   └── CreateExam/     # Quy trình tạo đề thi AI
│   ├── services/           # Tầng xử lý nghiệp vụ & gọi API (Auth, Exam service)
│   ├── styles/             # Quản lý CSS tách biệt theo component/trang
│   │   ├── components/
│   │   ├── layouts/
│   │   └── pages/
│   ├── types/              # Định nghĩa TypeScript (Interfaces, Enums, DTOs)
│   ├── utils/              # Các hàm tiện ích (Storage, Formatting...)
│   ├── App.tsx             # Định nghĩa Routes & App logic
│   ├── index.css           # Điểm nhập Tailwind & Global styles
│   └── main.tsx            # Điểm khởi chạy ứng dụng
├── package.json            # Quản lý thư viện & scripts
├── tsconfig.json           # Cấu hình TypeScript
└── vite.config.ts          # Cấu hình Vite & Tailwind Plugin
```

---

## 📦 Hướng dẫn cài đặt (Setup Guide)

### 1. Yêu cầu hệ thống
- **Node.js**: Phiên bản 18.x trở lên
- **NPM**: Phiên bản 9.x trở lên

### 2. Cài đặt các bước
1.  **Clone dự án**:
    ```bash
    git clone [url-du-an]
    cd Graduation-Project-Web
    ```
2.  **Cài đặt thư viện**:
    ```bash
    npm install
    ```
3.  **Cấu hình môi trường**:
    Tạo file `.env` tại thư mục gốc (nếu chưa có) và cấu hình các biến sau:
    ```env
    # API
    VITE_API_URL=http://localhost:3000/api

    # Branding
    VITE_APP_NAME="Graduation AI"
    VITE_APP_NAME_SHORT="Graduation"

    # Social Auth
    VITE_GOOGLE_AUTH_URL="#"
    ```

---

## 🛠 Lệnh vận hành (Scripts)

| Lệnh | Ý nghĩa |
| :--- | :--- |
| `npm run dev` | Chạy ứng dụng ở chế độ phát triển (HMR) |
| `npm run build` | Biên dịch và đóng gói cho Production |
| `npm run preview` | Chạy thử bản build Production cục bộ |
| `npm run lint` | Kiểm tra lỗi cú pháp và định dạng code |

---

## ✨ Tính năng nổi bật

- **Giao diện Compact**: Tối ưu hóa không gian hiển thị, hạn chế thanh cuộn.
- **AI Integration**: Giao diện tạo đề thi thông minh với các bước trực quan.
- **Tiếng Việt 100%**: Mọi thông báo và nhãn nhãn đều được bản địa hóa.
- **Bảo mật**: Hệ thống JWT Authentication mạnh mẽ, lưu trữ Token an toàn.
- **Thiết kế cao cấp**: Sử dụng các nguyên tắc thiết kế hiện đại, mượt mà.

---
*Phát triển bởi Đội ngũ Graduation AI © 2024*
