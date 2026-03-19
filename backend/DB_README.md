# FileUploadDB - 資料庫設定指南

## 快速啟動

### 1. 啟動 MSSQL Server (Docker)

```bash
cd backend
docker compose up -d
```

容器啟動後，MSSQL Server 會在 `localhost:1433` 上運行。

### 2. 執行 Schema

等待約 10 秒讓 MSSQL 完全啟動後，執行：

```bash
docker exec -i fileupload-mssql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P 'YourStrong!Passw0rd' \
  -C -i /dev/stdin < schema.sql
```

或使用任何 SQL 客戶端工具連線後手動執行 `schema.sql`。

### 3. 連線資訊

| 項目       | 值                        |
|-----------|--------------------------|
| Host      | localhost                |
| Port      | 1433                     |
| Database  | FileUploadDB             |
| Username  | sa                       |
| Password  | YourStrong!Passw0rd      |

連線字串（已設定在 `appsettings.json`）：

```
Server=localhost,1433;Database=FileUploadDB;User Id=sa;Password=YourStrong!Passw0rd;TrustServerCertificate=true
```

## Schema 說明

### Files 資料表

| 欄位         | 型別            | 說明                          |
|-------------|----------------|------------------------------|
| Id          | INT (PK)       | 自動遞增主鍵                   |
| FileName    | NVARCHAR(500)  | 原始檔案名稱                   |
| S3Key       | NVARCHAR(1000) | S3 物件鍵值（含時間戳前綴）      |
| FileSize    | BIGINT         | 檔案大小（bytes）              |
| ContentType | NVARCHAR(200)  | MIME 類型                     |
| UploadedAt  | DATETIME2      | 上傳時間（UTC）                |

## 常用操作

```bash
# 停止資料庫
docker compose down

# 停止並刪除資料（重置）
docker compose down -v

# 查看日誌
docker logs fileupload-mssql
```
