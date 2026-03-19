-- FileUploadDB Schema
-- 用於 MSSQL Server 2022

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'FileUploadDB')
BEGIN
    CREATE DATABASE FileUploadDB;
END
GO

USE FileUploadDB;
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Files')
BEGIN
    CREATE TABLE Files (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        FileName    NVARCHAR(500)   NOT NULL,
        S3Key       NVARCHAR(1000)  NOT NULL,
        FileSize    BIGINT          NOT NULL DEFAULT 0,
        ContentType NVARCHAR(200)   NOT NULL DEFAULT 'application/octet-stream',
        UploadedAt  DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        
        INDEX IX_Files_UploadedAt (UploadedAt DESC)
    );
END
GO
