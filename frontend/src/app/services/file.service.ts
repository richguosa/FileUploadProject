import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { FileInfo, PresignedUploadResponse, PresignedDownloadResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class FileService {
  private apiUrl = 'http://localhost:5000/api/files';

  constructor(private http: HttpClient) {}

  /**
   * Step 1: 向 backend 取得 presigned upload URL
   */
  getPresignedUploadUrl(fileName: string, contentType: string): Observable<PresignedUploadResponse> {
    return this.http.post<PresignedUploadResponse>(`${this.apiUrl}/presigned-upload-url`, {
      fileName,
      contentType
    });
  }

  /**
   * Step 2: 直接上傳檔案到 S3 intake bucket
   * 使用 fetch 避免 Angular HttpClient 附加額外 headers 導致簽章不符
   */
  uploadToS3(uploadUrl: string, file: File): Observable<any> {
    return new Observable(observer => {
      fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type || 'application/octet-stream'
        },
        body: file
      })
      .then(response => {
        if (response.ok) {
          observer.next({ status: 'ok' });
          observer.complete();
        } else {
          response.text().then(text => {
            observer.error({ status: response.status, message: text });
          });
        }
      })
      .catch(err => observer.error(err));
    });
  }

  /**
   * Step 3: 通知 backend 將檔案資訊寫入 DB
   */
  registerFile(fileName: string, s3Key: string, fileSize: number, contentType: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, {
      fileName,
      s3Key,
      fileSize,
      contentType
    });
  }

  /**
   * 完整上傳流程：取得 presigned URL → 上傳 S3 → 註冊到 DB
   */
  uploadFile(file: File): Observable<any> {
    const contentType = file.type || 'application/octet-stream';
    let s3Key = '';

    return this.getPresignedUploadUrl(file.name, contentType).pipe(
      switchMap(res => {
        s3Key = res.s3Key;
        return this.uploadToS3(res.uploadUrl, file);
      }),
      switchMap(() => {
        return this.registerFile(file.name, s3Key, file.size, contentType);
      })
    );
  }

  getFileList(): Observable<FileInfo[]> {
    return this.http.get<FileInfo[]>(`${this.apiUrl}/list`);
  }

  /**
   * 取得 presigned download URL
   */
  getPresignedDownloadUrl(s3Key: string): Observable<PresignedDownloadResponse> {
    return this.http.get<PresignedDownloadResponse>(
      `${this.apiUrl}/presigned-download-url/${encodeURIComponent(s3Key)}`
    );
  }
}
