# FileUpload 檔案上傳系統

一個前後端分離的檔案上傳系統，使用 Angular 作為前端框架，.NET Core 作為後端 API。

## 專案概述

此系統提供完整的檔案上傳、管理和下載功能，並包含 JWT 身份驗證機制。

## 系統架構圖

### 檔案上傳流程架構

```mermaid
graph LR
    A[使用者] -->|操作| B[Frontend<br/>Angular]
    B -->|API 請求| C[Backend<br/>.NET Core]
    C -->|存取| D[檔案系統<br/>uploads]
    
    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#e8f5e9
    style D fill:#f3e5f5
```

## 系統互動流程圖

### 完整操作流程

```mermaid
sequenceDiagram
    actor User as 使用者
    participant FE as Frontend<br/>(Angular)
    participant BE as Backend API<br/>(.NET Core)
    participant FS as 檔案系統<br/>(uploads)

    Note over User,FS: 1. 身份驗證流程
    User->>FE: 輸入帳號密碼
    FE->>BE: POST /api/auth/login<br/>{username, password}
    BE->>BE: 驗證帳號密碼
    alt 驗證成功
        BE->>FE: 200 OK<br/>{token, username}
        FE->>FE: 儲存 JWT Token 至 localStorage
        FE->>User: 導向檔案管理頁面
    else 驗證失敗
        BE->>FE: 401 Unauthorized
        FE->>User: 顯示錯誤訊息
    end

    Note over User,FS: 2. 檔案上傳流程
    User->>FE: 選擇檔案並點擊上傳
    FE->>FE: 從 localStorage 取得 Token
    FE->>BE: POST /api/files/upload<br/>Header: Authorization: Bearer {token}<br/>Body: FormData(file)
    BE->>BE: 驗證 JWT Token
    alt Token 有效
        BE->>FS: 儲存檔案<br/>(時間戳記_檔名)
        FS-->>BE: 儲存成功
        BE->>FE: 200 OK<br/>{message, fileName, size}
        FE->>User: 顯示上傳成功訊息
        FE->>BE: GET /api/files/list<br/>Header: Authorization: Bearer {token}
        BE->>FS: 讀取檔案清單
        FS-->>BE: 回傳檔案資訊
        BE->>FE: 200 OK<br/>[{name, size, uploadDate}]
        FE->>User: 更新檔案清單
    else Token 無效或過期
        BE->>FE: 401 Unauthorized
        FE->>User: 導向登入頁面
    end

    Note over User,FS: 3. 檔案下載流程
    User->>FE: 點擊下載按鈕
    FE->>FE: 從 localStorage 取得 Token
    FE->>BE: GET /api/files/download/{fileName}<br/>Header: Authorization: Bearer {token}
    BE->>BE: 驗證 JWT Token
    alt Token 有效且檔案存在
        BE->>FS: 讀取檔案
        FS-->>BE: 回傳檔案內容
        BE->>FE: 200 OK<br/>Content-Type: application/octet-stream<br/>檔案二進位資料
        FE->>User: 瀏覽器下載檔案
    else Token 無效
        BE->>FE: 401 Unauthorized
        FE->>User: 導向登入頁面
    else 檔案不存在
        BE->>FE: 404 Not Found
        FE->>User: 顯示錯誤訊息
    end

    Note over User,FS: 4. 登出流程
    User->>FE: 點擊登出按鈕
    FE->>FE: 清除 localStorage 中的 Token
    FE->>User: 導向登入頁面
```

### 主要功能

1. **身份驗證**
   - JWT Token 驗證機制
   - 使用者登入/登出功能
   - 預設管理員帳號：admin

2. **檔案上傳**
   - 透過 FORM POST 上傳檔案
   - 檔案儲存於後端暫存資料夾
   - 自動產生唯一檔案名稱

3. **檔案管理**
   - 查看已上傳檔案清單
   - 顯示檔案資訊（名稱、大小、上傳時間）
   - 檔案下載功能

## 專案結構

```
FileUploadProject/
├── backend/                    # .NET Core Web API
│   ├── Controllers/
│   │   ├── AuthController.cs  # 身份驗證控制器
│   │   └── FilesController.cs # 檔案管理控制器
│   ├── FileUploadAPI.csproj   # 專案檔
│   ├── Program.cs             # 應用程式進入點
│   ├── appsettings.json       # 設定檔
│   └── README.md              # Backend 說明文件
│
└── frontend/                   # Angular 應用程式
    ├── src/
    │   └── app/
    │       ├── components/    # UI 元件
    │       ├── services/      # 服務層
    │       ├── guards/        # 路由守衛
    │       ├── interceptors/  # HTTP 攔截器
    │       └── models/        # 資料模型
    ├── angular.json           # Angular 設定
    ├── package.json           # npm 相依套件
    └── README.md              # Frontend 說明文件
```

## 容器化部署（Docker / Amazon ECR / EC2）

### 前置需求

- Docker（本機 build 用）
- AWS CLI（已設定好具備 ECR push 權限的 credentials）

### 一鍵 Build & Push 到 ECR

```bash
chmod +x build.sh
./build.sh
```

`build.sh` 會依序執行：
1. ECR 登入（`aws ecr get-login-password`）
2. Build backend image → `814636797925.dkr.ecr.ap-northeast-1.amazonaws.com/hdre/fileupload-backend:latest`
3. Build frontend image → `814636797925.dkr.ecr.ap-northeast-1.amazonaws.com/hdre/fileupload-frontend:latest`
4. Push 兩個 image 到 ECR

### 在 EC2 (Amazon Linux 2023) 上部署

1. 在 EC2 上安裝 Docker 與 Docker Compose：

```bash
sudo dnf install -y docker
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
# 重新登入後安裝 compose plugin
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
```

2. 設定 AWS credentials 並登入 ECR：

```bash
aws configure
aws ecr get-login-password --region ap-northeast-1 | \
  docker login --username AWS --password-stdin 814636797925.dkr.ecr.ap-northeast-1.amazonaws.com
```

3. 將 `docker-compose.yaml` 複製到 EC2，設定 EC2 Public IP 後啟動：

```bash
# 設定你的 EC2 Public IP
export EC2_PUBLIC_IP=<your-ec2-public-ip>

docker compose pull
docker compose up -d
```

4. 開啟瀏覽器訪問 `http://<your-ec2-public-ip>`

### 環境變數說明

| 變數 | 說明 | 預設值 |
|------|------|--------|
| `EC2_PUBLIC_IP` | EC2 的 Public IP 或 Domain | `localhost` |
| `API_BASE_URL` | Frontend 呼叫 Backend 的 URL | `http://localhost:5000` |

> 注意：EC2 Security Group 需開放 port 80（frontend）與 5000（backend API）。

### 專案 Dockerfile 說明

- `backend/Dockerfile`：.NET 10 multi-stage build，最終 image 使用 `aspnet:10.0` runtime
- `frontend/Dockerfile`：Node 20 multi-stage build Angular，最終 image 使用 `nginx:alpine` 提供靜態檔案服務
- `frontend/docker-entrypoint.sh`：容器啟動時動態注入 `API_BASE_URL` 環境變數至 `env.js`

---

## 快速開始

### 前置需求

- **Backend**: .NET SDK 8.0 或更高版本
- **Frontend**: Node.js 18 或更高版本

### 安裝 .NET SDK（如果尚未安裝）

macOS:
```bash
brew install dotnet-sdk
```

或從官網下載：https://dotnet.microsoft.com/download

### 啟動 Backend API

```bash
cd backend
dotnet restore
dotnet run
```

Backend API 將在 `http://localhost:5000` 啟動。

### 啟動 Frontend

開啟新的終端視窗：

```bash
cd frontend
npm install
npm start
```

Frontend 將在 `http://localhost:4200` 啟動。

### 開始使用

1. 開啟瀏覽器訪問 `http://localhost:4200`
2. 使用預設帳號登入：
   - 帳號：`admin`
   - 密碼：`admin123`
3. 開始上傳和管理檔案

## 技術架構

### Backend (.NET Core)

- **框架**: ASP.NET Core 8.0 Web API
- **身份驗證**: JWT Bearer Authentication
- **套件**:
  - Microsoft.AspNetCore.Authentication.JwtBearer
  - System.IdentityModel.Tokens.Jwt

### Frontend (Angular)

- **框架**: Angular 18
- **語言**: TypeScript
- **狀態管理**: RxJS
- **HTTP 通訊**: HttpClient with Interceptors
- **路由**: Angular Router with Guards

## API 端點

### 身份驗證

- `POST /api/auth/login` - 使用者登入

### 檔案管理（需要 JWT Token）

- `POST /api/files/upload` - 上傳檔案
- `GET /api/files/list` - 取得檔案清單
- `GET /api/files/download/{fileName}` - 下載檔案

詳細 API 文件請參考 `backend/README.md`。

## 設定說明

### Backend 設定

編輯 `backend/appsettings.json`：

```json
{
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyForJWTTokenGeneration123456",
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

### Frontend 設定

如需修改 API 位址，請編輯：
- `frontend/src/app/services/auth.service.ts`
- `frontend/src/app/services/file.service.ts`

## 開發指南

### Backend 開發

```bash
cd backend

# 執行應用程式
dotnet run

# 監看模式（自動重載）
dotnet watch run

# 建置專案
dotnet build
```

### Frontend 開發

```bash
cd frontend

# 啟動開發伺服器
ng serve

# 建置正式版本
ng build

# 執行測試
ng test

# 程式碼檢查
ng lint
```

## 安全性考量

1. **JWT Secret Key**: 在正式環境中請使用更安全的密鑰
2. **密碼儲存**: 建議使用資料庫並加密儲存密碼
3. **HTTPS**: 正式環境應使用 HTTPS 通訊
4. **CORS**: 根據需求調整 CORS 政策
5. **檔案驗證**: 建議加入檔案類型和大小限制
6. **Token 過期**: 考慮實作 Token 刷新機制

## 疑難排解

### Backend 無法啟動

- 確認已安裝 .NET SDK 8.0
- 檢查連接埠 5000/5001 是否被佔用
- 查看終端錯誤訊息

### Frontend 無法連接 Backend

- 確認 Backend API 正在執行
- 檢查 CORS 設定
- 查看瀏覽器開發者工具的 Console

### 檔案上傳失敗

- 確認已登入並取得有效 Token
- 檢查檔案大小限制
- 確認 uploads 資料夾權限

## 未來改進建議

1. 加入檔案刪除功能
2. 實作檔案類型和大小限制
3. 加入使用者註冊功能
4. 使用資料庫儲存檔案資訊
5. 實作檔案預覽功能
6. 加入分頁和搜尋功能
7. 實作 Token 刷新機制
8. 加入檔案上傳進度顯示

## 授權

此專案僅供學習和開發使用。

## 聯絡資訊

如有問題或建議，歡迎提出 Issue。
