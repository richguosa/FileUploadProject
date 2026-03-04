# FileUpload Backend API

這是一個使用 .NET Core 8.0 建立的檔案上傳 Web API，提供 JWT 身份驗證和檔案管理功能。

## 功能特色

- JWT 身份驗證機制
- 檔案上傳至暫存資料夾
- 檔案清單查詢
- 檔案下載

## 技術架構

- .NET Core 8.0
- ASP.NET Core Web API
- JWT Bearer Authentication
- CORS 支援

## 初始設定

### 預設管理員帳號

在 `appsettings.json` 中設定：
- 帳號：`admin`
- 密碼：`admin123`

### 檔案儲存位置

檔案會儲存在專案根目錄下的 `uploads` 資料夾（自動建立）。

## 安裝與執行

### 前置需求

- .NET SDK 8.0 或更高版本

### 安裝步驟

1. 安裝 .NET SDK（如果尚未安裝）：
   ```bash
   # macOS (使用 Homebrew)
   brew install dotnet-sdk
   
   # 或從官網下載：https://dotnet.microsoft.com/download
   ```

2. 還原套件：
   ```bash
   dotnet restore
   ```

3. 執行應用程式：
   ```bash
   dotnet run
   ```

API 將在 `http://localhost:5000` 或 `https://localhost:5001` 啟動。

## API 端點

### 身份驗證

#### 登入
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

回應：
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin"
}
```

### 檔案管理（需要 JWT Token）

所有檔案管理 API 都需要在 Header 中加入：
```
Authorization: Bearer {your-jwt-token}
```

#### 上傳檔案
```
POST /api/files/upload
Content-Type: multipart/form-data

FormData:
- file: [檔案]

回應：
{
  "message": "檔案上傳成功",
  "fileName": "20260304120000_example.pdf",
  "size": 1024
}
```

#### 取得檔案清單
```
GET /api/files/list

回應：
[
  {
    "name": "20260304120000_example.pdf",
    "size": 1024,
    "uploadDate": "2026-03-04T12:00:00"
  }
]
```

#### 下載檔案
```
GET /api/files/download/{fileName}

回應：檔案二進位資料
```

## 設定檔說明

### appsettings.json

```json
{
  "JwtSettings": {
    "SecretKey": "密鑰（至少32字元）",
    "Issuer": "發行者",
    "Audience": "接收者",
    "ExpirationMinutes": 60
  },
  "AdminUser": {
    "Username": "admin",
    "Password": "admin123"
  },
  "FileStorage": {
    "TempFolder": "uploads"
  }
}
```

## 安全性注意事項

1. 在正式環境中，請修改 `JwtSettings.SecretKey` 為更安全的密鑰
2. 請修改預設的管理員密碼
3. 考慮使用資料庫儲存使用者資訊而非設定檔
4. 建議使用 HTTPS 進行通訊
5. 設定適當的 CORS 政策

## 開發建議

- 使用 `dotnet watch run` 可以在開發時自動重新載入
- 查看日誌以了解 API 運作狀況
- 可以使用 Postman 或 curl 測試 API

## 疑難排解

### 無法啟動
- 確認已安裝 .NET SDK 8.0
- 檢查連接埠 5000/5001 是否被佔用

### CORS 錯誤
- 確認 Frontend 執行在 `http://localhost:4200`
- 如需修改，請調整 `Program.cs` 中的 CORS 設定

### JWT 驗證失敗
- 確認 Token 格式正確：`Bearer {token}`
- 檢查 Token 是否過期（預設 60 分鐘）
