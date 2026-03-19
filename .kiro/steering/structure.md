# Project Structure

## Root Layout

```
FileUploadProject/
├── backend/                           # .NET Core Web API
├── frontend/                          # Angular application
├── aws-guardduty-malware-protection/  # AWS infrastructure (optional)
└── README.md                          # Project documentation
```

## Backend Structure

```
backend/
├── Controllers/
│   ├── AuthController.cs      # JWT authentication endpoints
│   └── FilesController.cs     # File upload/download/list endpoints
├── uploads/                   # File storage directory (auto-created)
├── Program.cs                 # Application entry point and configuration
├── appsettings.json          # Configuration (JWT, admin user, file storage)
├── FileUploadAPI.csproj      # Project file
└── README.md                 # Backend documentation
```

### Backend Conventions

- Controllers use attribute routing: `[Route("api/[controller]")]`
- Authentication required on file operations: `[Authorize]`
- CORS policy named "AllowAngular" restricts to localhost:4200
- Files saved with timestamp prefix: `{yyyyMMddHHmmss}_{originalFileName}`
- Upload directory created automatically on startup

## Frontend Structure

```
frontend/
├── src/
│   └── app/
│       ├── components/        # UI components (login, file-list, upload)
│       ├── services/          # API services (auth, file)
│       ├── guards/            # Route guards (auth guard)
│       ├── interceptors/      # HTTP interceptors (auth token injection)
│       ├── models/            # TypeScript interfaces/models
│       ├── app.component.*    # Root component
│       ├── app.config.ts      # Application configuration
│       └── app.routes.ts      # Route definitions
├── angular.json               # Angular CLI configuration
├── package.json              # npm dependencies
└── README.md                 # Frontend documentation
```

### Frontend Conventions

- Standalone components (Angular 18+ pattern)
- Services use dependency injection
- Auth guard protects file management routes
- HTTP interceptor adds JWT token to all requests
- Token stored in localStorage with key pattern
- RxJS observables for async operations

## AWS Infrastructure Structure (Optional)

```
aws-guardduty-malware-protection/
└── cfn/
    └── template.yaml          # CloudFormation template
```

### AWS Resources Created

- S3 buckets (source and destination)
- KMS keys for encryption
- IAM roles and policies
- Lambda function for file copying
- SQS queues (main and DLQ)
- EventBridge rules
- GuardDuty malware protection plan
- CloudWatch dashboard

## API Endpoints

### Authentication (Public)
- `POST /api/auth/login` - User login

### File Management (Protected)
- `POST /api/files/upload` - Upload file
- `GET /api/files/list` - List all files
- `GET /api/files/download/{fileName}` - Download specific file

## Configuration Locations

- **JWT Settings**: `backend/appsettings.json` → JwtSettings section
- **Admin Credentials**: `backend/appsettings.json` → AdminUser section
- **File Storage Path**: `backend/appsettings.json` → FileStorage section
- **API URLs**: `frontend/src/app/services/*.service.ts` (hardcoded to localhost:5000)
- **CORS Origins**: `backend/Program.cs` → AddCors configuration

## Build Artifacts (Ignored)

- `backend/bin/` - .NET build output
- `backend/obj/` - .NET intermediate files
- `frontend/.angular/` - Angular cache
- `frontend/dist/` - Angular build output
- `frontend/node_modules/` - npm packages

## File Naming Conventions

- **Backend**: PascalCase for classes, methods, properties
- **Frontend**: camelCase for variables/functions, PascalCase for classes/components
- **Files**: kebab-case for Angular files (e.g., `auth.service.ts`)
- **Uploaded files**: Timestamped format `yyyyMMddHHmmss_originalname.ext`
