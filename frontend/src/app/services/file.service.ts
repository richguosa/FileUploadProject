import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FileInfo } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class FileService {
  private apiUrl = `${(window as any).__env?.apiBaseUrl ?? 'http://localhost:5000'}/api/files`;

  constructor(private http: HttpClient) {}

  uploadFile(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/upload`, formData);
  }

  getFileList(): Observable<FileInfo[]> {
    return this.http.get<FileInfo[]>(`${this.apiUrl}/list`);
  }

  downloadFile(fileName: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${fileName}`, {
      responseType: 'blob'
    });
  }
}
