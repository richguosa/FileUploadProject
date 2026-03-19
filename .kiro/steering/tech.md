# Technology Stack

## Backend

- **Framework**: ASP.NET Core 8.0 Web API (targeting .NET 10.0)
- **Language**: C# with nullable reference types enabled
- **Authentication**: JWT Bearer tokens
- **Key Packages**:
  - Microsoft.AspNetCore.Authentication.JwtBearer (v8.0.0)
  - System.IdentityModel.Tokens.Jwt (v8.0.0)

## Frontend

- **Framework**: Angular 18.2
- **Language**: TypeScript 5.5
- **Build Tool**: Angular CLI with Vite
- **Key Dependencies**:
  - RxJS 7.8 for reactive programming
  - Angular Router for navigation
  - HttpClient with interceptors for API communication

## Infrastructure (Optional)

- **AWS GuardDuty**: S3 malware protection
- **AWS CloudFormation**: Infrastructure as code
- **AWS Lambda**: Python 3.12 (ARM64) for post-scan file operations
- **AWS SQS**: Message queuing for reliable file processing
- **AWS EventBridge**: Event-driven automation

## Common Commands

### Backend

```bash
# Navigate to backend
cd backend

# Restore dependencies
dotnet restore

# Run development server (with auto-reload)
dotnet watch run

# Run without watch
dotnet run

# Build project
dotnet build

# Clean build artifacts
dotnet clean
```

Backend runs on `http://localhost:5000` and `https://localhost:5001`

### Frontend

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
# or
ng serve

# Build for production
npm run build
# or
ng build

# Run tests
npm test
# or
ng test

# Lint code
ng lint

# Watch mode build
npm run watch
```

Frontend runs on `http://localhost:4200`

### AWS Infrastructure (Optional)

```bash
# Deploy CloudFormation stack
cd aws-guardduty-malware-protection/cfn
aws cloudformation create-stack \
  --stack-name guardduty-malware-protection \
  --template-body file://template.yaml \
  --capabilities CAPABILITY_IAM

# Update stack
aws cloudformation update-stack \
  --stack-name guardduty-malware-protection \
  --template-body file://template.yaml \
  --capabilities CAPABILITY_IAM
```

## Development Workflow

1. Start backend first: `cd backend && dotnet watch run`
2. Start frontend in new terminal: `cd frontend && npm start`
3. Access application at `http://localhost:4200`
4. Backend API available at `http://localhost:5000`

## Configuration Files

- **Backend**: `backend/appsettings.json` - JWT settings, admin credentials, file storage path
- **Frontend**: `frontend/angular.json` - Angular build configuration
- **Frontend**: `frontend/package.json` - npm dependencies and scripts
- **AWS**: `aws-guardduty-malware-protection/cfn/template.yaml` - CloudFormation template
