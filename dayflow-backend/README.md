# DayFlow HRMS Backend

Role-based authentication system for DayFlow HRMS with separate HR and Employee portals.

## Features

- ✅ JWT-based authentication
- ✅ Role-based authorization (HR / EMPLOYEE)
- ✅ Password hashing with bcrypt
- ✅ Auto-generated employee IDs
- ✅ First login password change enforcement
- ✅ Protected routes for HR and Employee

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dayflow_hrms
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

3. Start MongoDB

4. Run the server:
```bash
npm run dev   # Development with nodemon
npm start     # Production
```

## API Endpoints

### Authentication Routes (`/api/auth`)

- `POST /login` - Universal login
- `POST /hr-login` - HR-specific login (validates HR in userId)
- `POST /employee-login` - Employee-specific login
- `POST /change-password` - Change password (required on first login)
- `GET /me` - Get current user info

### HR Routes (`/api/hr`) - HR Only
- `POST /create-employee` - Create new employee
- `GET /employees` - Get all employees
- `GET /employees/:id` - Get single employee details

### Attendance Routes (`/api/attendance`)
- `POST /check-in` - Employee check-in (Private/Employee)
- `POST /check-out` - Employee check-out (Private/Employee)
- `GET /my-attendance` - Get current user attendance history (Private/Employee)
- `GET /all` - Get all organizational attendance (Private/HR)

### Leave Routes (`/api/leave`)
- `POST /apply` - Apply for leave (Private/Employee)
- `GET /my-leaves` - Get current user leave history (Private/Employee)
- `GET /all` - Get all organizational leave requests (Private/HR)
- `PUT /:id/status` - Approve or reject leave request (Private/HR)

### Payroll Routes (`/api/payroll`)
- `POST /generate` - Generate payroll for an employee (Private/HR)
- `GET /all` - Get all organizational payrolls (Private/HR)
- `GET /my-slips` - Get current user payslip history (Private/Employee)
- `GET /user/:userId` - Get payroll details for a specific employee (Private/HR)

### Profile Routes (`/api/profile`)
- `GET /me` - Get full profile details (Private)
- `PUT /me` - Update profile and user details (Private)
- `GET /user/:userId` - Get profile for a specific employee (Private/HR)

## User ID Formats

### HR User ID
- Must contain "HR"
- Example: `HR_1023_DAYFLOW`

### Employee User ID (Auto-generated)
- Format: EM_E + Serial number (3 digits)
- Example: `EM_E001`, `EM_E002`, `EM_E003`

## Default Password Format

For new employees: `em@2026`
- All employees get the same default password
- Must be changed on first login

## Authentication Flow

1. **HR Login**: 
   - HR logs in with predefined userId containing "HR"
   - Server validates HR in userId
   - Assigns role = HR
   - Redirects to HR dashboard

2. **Employee Creation**:
   - HR creates employee
   - System generates userId and default password
   - Employee status = FIRST_LOGIN_PENDING

3. **Employee First Login**:
   - Employee logs in with generated credentials
   - Forced to change password
   - Status updates to ACTIVE
   - Redirects to employee dashboard

## Security Features

- Server-side role verification
- JWT tokens with role embedded
- Password hashing with bcrypt
- Protected routes with middleware
- Role-based authorization
- First login password change enforcement
