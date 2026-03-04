export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
}

export interface FileInfo {
  name: string;
  size: number;
  uploadDate: string;
}
