export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
}

export interface FileInfo {
  id: number;
  name: string;
  s3Key: string;
  size: number;
  contentType: string;
  uploadDate: string;
}

export interface PresignedUploadResponse {
  uploadUrl: string;
  s3Key: string;
}

export interface PresignedDownloadResponse {
  downloadUrl: string;
}
