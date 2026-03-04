# FileUpload Frontend

這是一個使用 Angular 18 建立的檔案上傳系統前端應用程式，提供使用者登入、檔案上傳和檔案管理功能。

## 功能特色

- JWT 身份驗證（登入/登出）
- 檔案上傳功能
- 檔案清單顯示
- 檔案下載功能
- 響應式設計

## 技術架構

- Angular 18
- TypeScript
- RxJS
- Angular Router
- HttpClient with Interceptors
- Standalone Components

## 專案結構

```
src/
├── app/
│   ├── components/
│   │   ├── login/              # 登入元件
│   │   └── file-manager/       # 檔案管理元件
│   ├── services/
│   │   ├── auth.service.ts     # 身份驗證服務
│   │   └── file.service.ts     # 檔案管理服務
│   ├── guards/
│   │   └── auth.guard.ts       # 路由守衛
│   ├── interceptors/
│   │   └── auth.interceptor.ts # HTTP 攔截器（自動加入 JWT Token）
│   ├── models/
│   │   └── auth.model.ts       # 資料模型
│   ├── app.routes.ts           # 路由設定
│   └── app.config.ts           # 應用程式設定
└── styles.css                  # 全域樣式
```

## 安裝與執行

### 前置需求

- Node.js 18 或更高版本
- npm 或 yarn

### 安裝步驟

1. 安裝相依套件：
   ```bash
   npm install
   ```

2. 啟動開發伺服器：
   ```bash
   npm start
   ```
   或
   ```bash
   ng serve
   ```

3. 開啟瀏覽器訪問：
   ```
   http://localhost:4200
   ```

### 建置正式版本

```bash
npm run build
```

建置後的檔案會在 `dist/` 目錄中。

## 使用說明

### 登入

1. 開啟應用程式後會自動導向登入頁面
2. 輸入帳號密碼：
   - 預設帳號：`admin`
   - 預設密碼：`admin123`
3. 點擊「登入」按鈕

### 檔案上傳

1. 登入成功後會進入檔案管理頁面
2. 點擊「選擇檔案」按鈕選擇要上傳的檔案
3. 點擊「上傳」按鈕完成上傳

### 檔案管理

- 檔案清單會顯示所有已上傳的檔案
- 每個檔案顯示：檔案名稱、大小、上傳時間
- 點擊「下載」按鈕可下載檔案

### 登出

點擊右上角的「登出」按鈕即可登出系統。

## API 設定

Backend API 預設位址設定在：
- `http://localhost:5000`

如需修改，請編輯以下檔案：
- `src/app/services/auth.service.ts`
- `src/app/services/file.service.ts`

## 路由設定

- `/` - 重新導向至登入頁面
- `/login` - 登入頁面
- `/files` - 檔案管理頁面（需要身份驗證）

## 身份驗證機制

### JWT Token 處理

1. 登入成功後，JWT Token 會儲存在 localStorage
2. HTTP Interceptor 會自動在每個請求的 Header 加入 Token
3. Auth Guard 保護需要驗證的路由
4. Token 過期後需要重新登入

### 路由守衛

使用 `authGuard` 保護需要身份驗證的路由，未登入的使用者會被重新導向至登入頁面。

## 開發建議

### 開發模式

```bash
ng serve --open
```

這會自動開啟瀏覽器並啟用熱重載功能。

### 程式碼檢查

```bash
ng lint
```

### 執行測試

```bash
ng test
```

## 環境需求

確保 Backend API 已經啟動並執行在 `http://localhost:5000`，否則前端將無法正常運作。

## 疑難排解

### CORS 錯誤

如果遇到 CORS 錯誤，請確認：
1. Backend API 已正確設定 CORS 政策
2. Backend API 允許來自 `http://localhost:4200` 的請求

### 無法連接 API

1. 確認 Backend API 是否正在執行
2. 檢查 API 位址是否正確
3. 查看瀏覽器開發者工具的 Console 和 Network 標籤

### Token 過期

JWT Token 預設有效期為 60 分鐘，過期後需要重新登入。

## 安全性注意事項

1. JWT Token 儲存在 localStorage，請注意 XSS 攻擊風險
2. 在正式環境中應使用 HTTPS
3. 建議實作 Token 刷新機制
4. 考慮使用 HttpOnly Cookie 儲存 Token

## 瀏覽器支援

- Chrome（最新版本）
- Firefox（最新版本）
- Safari（最新版本）
- Edge（最新版本）

## 授權

此專案僅供學習和開發使用。
