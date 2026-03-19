# Product Overview

FileUpload is a full-stack file upload and management system with JWT authentication. The system allows users to securely upload files, view file lists, and download files through a web interface.

## Core Features

- JWT-based authentication with token management
- File upload with automatic timestamped naming
- File listing with metadata (name, size, upload date)
- Secure file download
- Optional AWS GuardDuty malware protection integration for S3 buckets

## Architecture

Frontend-backend separation with Angular SPA communicating with .NET Core Web API. Files are stored in the backend's local filesystem (uploads folder) with optional AWS S3 integration for malware scanning.

## Default Credentials

- Username: `admin`
- Password: `admin123`

## Security Model

- JWT tokens stored in browser localStorage
- Token expiration: 60 minutes (configurable)
- CORS restricted to localhost:4200 in development
- All file operations require valid JWT token
