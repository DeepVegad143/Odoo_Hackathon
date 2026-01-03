# 🚀 DayFlow HRMS - Comprehensive Human Resource Management System

DayFlow is a dual-portal, full-stack HRMS solution designed to streamline organizational workflows, employee engagement, and administrative control. It features a modern, responsive architecture with dedicated environments for HR Administrators and Employees.

---

## 🏗️ System Architecture

- **`dayflow-landing`**: The central gateway. Handles unified login and intelligent role-based redirection.
- **`dayflow-hrms-HR`**: The Administrative Hub. Full control over employees, payroll, attendance, and organizational reporting.
- **`dayflow-hrms-employee`**: The Employee Self-Service Portal. Personal dashboard for attendance tracking, leave management, and payslip access.
- **`dayflow-backend`**: Secure Node.js/Express API with MongoDB, providing centralized data management and JWT authentication.

---

## 🌟 Key Features

### 👔 HR Administration Portal
- **Dashboard Overview**: Real-time stats for headcount, pending leaves, and active presence.
- **Live Attendance Trend**: Visualized bar charts tracking organization-wide presence over the last 7 days.
- **Employee Management**: Full CRUD operations with detailed profile views and integrated payroll history.
- **Leave Control**: Centralized approval/rejection system with automatic duration calculations.
- **Payroll Engine**: One-click payroll generation for active employees with automated salary breakdowns.
- **Advanced Reports**: 
    - Hiring Growth Trends
    - Attendance Distribution
    - Leave Type Analytics (Sick, Casual, Paid)
    - Monthly Expenditure Reports
- **Admin Profile**: Secure profile management with password change functionality.

### 👥 Employee Self-Service Portal
- **Dynamic Dashboard**: "At-a-glance" view of latest payslips, upcoming leaves, and weekly attendance.
- **Attendance Self-Tracking**: Single-click Check-In/Check-Out with live timer and history.
- **Leave Management**: Apply for leaves and track approval status in real-time.
- **Salary Portal**: Comprehensive payslip history with detailed "Net Pay" vs "Gross Pay" breakdowns.
- **Personal Profile**: Update bio, social links, and skills while maintaining secure primary data.
- **Security First**: Mandatory first-login password change for all HR-created accounts.

---

## �️ Quick Start

### 1. Database Setup
```powershell
# Start MongoDB
mongod
```

### 2. Initialization
```powershell
cd dayflow-backend
npm install
node seed.js           # Seeds primary HR admin
node seedDashboardData.js # Seeds demo data (Attendance, Leaves, Payroll)
```

### 3. Launch All Services (Recommended)
```powershell
.\start-all.ps1
```

---

## 🔐 Credentials & Access

| Role | User ID Example | Default Password | URL |
| :--- | :--- | :--- | :--- |
| **HR Admin** | `HR_1023_DAYFLOW` | `admin123` | [localhost:5174](http://localhost:5174) |
| **Employee** | `EMP_IND_XXXX` | `em@2026` | [localhost:5173](http://localhost:5173) |

> [!IMPORTANT]
> All new employees **must** change their default password upon first login to activate their account.

---

## � Manual Start

| Service | Directory | Command |
| :--- | :--- | :--- |
| **Landing** | `dayflow-landing` | `npm run dev` |
| **Backend** | `dayflow-backend` | `npm run dev` |
| **HR Portal** | `dayflow-hrms-HR` | `npm run dev` |
| **Emp Portal** | `dayflow-hrms-employee` | `npm run dev` |

---

## 🛠️ Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js, Mongoose
- **Charts**: Recharts (for dynamic organization reporting)
- **Auth**: JWT (JSON Web Tokens) with Role-Based Access Control (RBAC)

---
© 2026 DayFlow HRMS. Designed for modern organizational excellence.
