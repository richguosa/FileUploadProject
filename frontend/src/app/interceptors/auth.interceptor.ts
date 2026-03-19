import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 不對 S3 presigned URL 請求加 JWT token
  if (req.url.includes('.amazonaws.com') || req.url.includes('.s3.')) {
    return next(req);
  }

  const token = localStorage.getItem('jwt_token');

  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(cloned);
  }

  return next(req);
};
