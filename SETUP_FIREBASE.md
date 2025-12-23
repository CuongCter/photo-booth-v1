# Hướng dẫn Setup Firebase

## Bước 1: Tạo Firebase Project

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" hoặc chọn project có sẵn
3. Điền thông tin project và click "Continue"

## Bước 2: Enable các Services cần thiết

### Firestore Database
1. Vào **Firestore Database** trong Firebase Console
2. Click "Create database"
3. Chọn "Start in test mode" (sẽ setup security rules sau)
4. Chọn location gần nhất (ví dụ: `asia-southeast1`)

### Firebase Storage
1. Vào **Storage** trong Firebase Console
2. Click "Get started"
3. Chọn "Start in test mode" (sẽ setup security rules sau)
4. Chọn location giống Firestore

### Firebase Authentication
1. Vào **Authentication** trong Firebase Console
2. Click "Get started"
3. Enable **Email/Password** provider (cho admin login)

## Bước 3: Lấy Firebase Config

1. Vào **Project Settings** (biểu tượng bánh răng)
2. Scroll xuống phần "Your apps"
3. Click icon Web (`</>`) để thêm web app
4. Điền tên app và click "Register app"
5. Copy các giá trị config:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

## Bước 4: Tạo file .env.local

Tạo file `.env.local` ở root của project với nội dung:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Thay thế các giá trị `your_*` bằng giá trị từ Firebase Console.

## Bước 5: Setup Security Rules (Quan trọng!)

### Firestore Rules

Vào **Firestore Database** > **Rules** và cập nhật:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Sessions: public read, authenticated write
    match /sessions/{sessionId} {
      allow read: if true; // Public read
      allow write: if request.auth != null; // Only authenticated users
    }
    
    // Frames: public read, admin write
    match /frames/{frameId} {
      allow read: if true;
      allow write: if request.auth != null && 
        exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Admins: only read by authenticated users
    match /admins/{adminId} {
      allow read: if request.auth != null;
      allow write: if false; // Only manually add admins
    }
  }
}
```

### Storage Rules

Vào **Storage** > **Rules** và cập nhật:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Sessions folder: public read, authenticated write
    match /sessions/{sessionId}/{allPaths=**} {
      allow read: if true; // Public read
      allow write: if request.auth != null; // Only authenticated users
    }
    
    // Frames folder: public read, admin write
    match /frames/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Bước 6: Tạo Admin User (Tùy chọn)

1. Vào **Authentication** > **Users**
2. Click "Add user"
3. Nhập email và password
4. Sau đó vào **Firestore Database** và tạo document:
   - Collection: `admins`
   - Document ID: `{uid}` (UID từ Authentication)
   - Fields:
     - `role`: `"admin"`

## Lưu ý

- File `.env.local` không được commit vào git (đã có trong `.gitignore`)
- Security rules ở trên là cho development, production cần review kỹ hơn
- Storage rules cho phép public read để user có thể download ảnh qua QR code

