
# 📸 KẾ HOẠCH TRIỂN KHAI DỰ ÁN PHOTOBOOTH
**Công nghệ: NextJS + Firebase**

---

## I. Tổng quan dự án

### Mục tiêu
Xây dựng hệ thống **Photobooth phục vụ kinh doanh thực tế**, hoạt động ổn định tại địa điểm cố định và trên nền web.

- Trải nghiệm realtime, mượt
- Giao diện đẹp, hiện đại
- Người dùng **không cần đăng nhập**
- **Admin** đăng nhập để quản trị
- Có khả năng **mở rộng thanh toán**
- Người dùng **tải ảnh về qua QR code**

---

## II. Công nghệ sử dụng

### Frontend
- NextJS (App Router)
- TailwindCSS
- shadcn/ui
- Framer Motion
- Zustand

### Camera & Image
- MediaDevices API
- Canvas API

### Backend (Firebase)
- Firebase Auth (Admin)
- Firestore
- Firebase Storage
- Cloud Functions

### Khác
- QR Code (`qrcode` npm package)

---

## III. Kiến trúc tổng thể

```
Browser (Webcam)
   ↓
NextJS App
   ↓
Firebase
 ├─ Auth (Admin)
 ├─ Firestore (Sessions, Frames)
 ├─ Storage (Images)
 └─ Cloud Functions (Render, Cleanup)
```

---

## IV. Luồng người dùng (User Flow)

1. Idle Screen – “Chạm để bắt đầu”
2. Tạo session chụp ảnh
3. Xin quyền camera & preview
4. Countdown 3–2–1
5. Chụp nhiều ảnh liên tiếp
6. Upload ảnh nền
7. Chọn khung ảnh
8. Render ảnh cuối
9. Hiển thị QR code
10. Người dùng quét QR & tải ảnh

---

## V. Firestore Data Model

### Collection: `sessions`
```ts
{
  id: string,
  createdAt: timestamp,
  status: "init" | "done",
  images: string[],
  finalImageUrl: string,
  downloadCount: number,
  expiredAt: timestamp
}
```

### Collection: `frames`
```ts
{
  id: string,
  name: string,
  imageUrl: string,
  isActive: boolean
}
```

### Collection: `admins`
```ts
{
  uid: string,
  role: "admin"
}
```

---

## VI. Tính năng tải ảnh (Download)

- Ảnh cuối lưu tại Firebase Storage
- Quyền truy cập: public read
- QR code trỏ tới `/download/[sessionId]`
- Trang download hiển thị ảnh & nút **Tải ảnh về**
- Không yêu cầu đăng nhập

---

## VII. Cleanup & Bảo trì

- Cloud Function chạy định kỳ
- Xóa ảnh & session hết hạn
- Giảm chi phí Storage

---

## VIII. Các giai đoạn triển khai

### Phase 1 – MVP
- Chụp ảnh
- Upload ảnh
- Render ảnh cuối
- QR & Download

### Phase 2 – Admin
- Login admin
- Dashboard
- Quản lý khung ảnh

### Phase 3 – UX nâng cao
- Animation mượt
- Flash effect
- Auto reset kiosk

### Phase 4 – Thanh toán
- Thanh toán trước khi chụp
- Mở khóa session

---

## IX. Thứ tự triển khai đề xuất

1. Setup NextJS + Tailwind + shadcn
2. Setup Firebase project
3. Camera preview & capture
4. Upload ảnh Storage
5. Firestore session logic
6. Cloud Function render ảnh
7. QR code & download page
8. Admin dashboard

---

## X. Ghi chú kiến trúc

- Realtime xử lý ở Frontend
- Backend xử lý tác vụ nặng
- Không dùng WebSocket ở MVP
- Tối ưu cho kiosk

---

## XI. Định hướng mở rộng

- Thanh toán VNPay / Momo
- Branding theo sự kiện
- Multi-branch
- SaaS Photobooth Platform
