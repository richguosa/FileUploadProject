import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FileService } from '../../services/file.service';
import { FileInfo } from '../../models/auth.model';

@Component({
  selector: 'app-file-manager',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './file-manager.component.html',
  styleUrls: ['./file-manager.component.css']
})
export class FileManagerComponent implements OnInit {
  files: FileInfo[] = [];
  selectedFile: File | null = null;
  uploadMessage = '';
  username = '';

  constructor(
    private authService: AuthService,
    private fileService: FileService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.username = this.authService.getUsername() || '';
    this.loadFiles();
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    this.uploadMessage = '';
  }

  onUpload(): void {
    if (!this.selectedFile) {
      this.uploadMessage = '請選擇檔案';
      return;
    }

    this.fileService.uploadFile(this.selectedFile).subscribe({
      next: (response) => {
        this.uploadMessage = response.message;
        this.selectedFile = null;
        this.loadFiles();
        
        const fileInput = document.getElementById('fileInput') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      },
      error: (error) => {
        this.uploadMessage = error.error?.message || '上傳失敗';
      }
    });
  }

  loadFiles(): void {
    this.fileService.getFileList().subscribe({
      next: (files) => {
        this.files = files;
      },
      error: (error) => {
        console.error('載入檔案清單失敗', error);
      }
    });
  }

  downloadFile(fileName: string): void {
    this.fileService.downloadFile(fileName).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        } else {
          this.uploadMessage = '下載失敗：' + (error.error?.message || '檔案不存在');
        }
      }
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
