
import { Employee, LeaveRequest, AttendanceRecord, User } from './types';

export const MOCK_USER_EMPLOYEE: User = {
  id: 'EMP001',
  name: 'Sarah Jenkins',
  email: 's.jenkins@dayflow.com',
  role: 'EMPLOYEE',
  avatar: 'https://picsum.photos/seed/sarah/200',
  jobTitle: 'Senior Product Designer'
};

export const MOCK_USER_ADMIN: User = {
  id: 'ADM001',
  name: 'Robert Miller',
  email: 'r.miller@dayflow.com',
  role: 'ADMIN',
  avatar: 'https://picsum.photos/seed/robert/200',
  jobTitle: 'HR Director'
};

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'EMP001', name: 'Sarah Jenkins', role: 'Product Designer', department: 'Design', email: 's.jenkins@dayflow.com', status: 'Active', avatar: 'https://picsum.photos/seed/sarah/200', joinDate: '2022-03-15' },
  { id: 'EMP002', name: 'James Wilson', role: 'Frontend Developer', department: 'Engineering', email: 'j.wilson@dayflow.com', status: 'Active', avatar: 'https://picsum.photos/seed/james/200', joinDate: '2021-11-02' },
  { id: 'EMP003', name: 'Emily Chen', role: 'Marketing Lead', department: 'Marketing', email: 'e.chen@dayflow.com', status: 'Active', avatar: 'https://picsum.photos/seed/emily/200', joinDate: '2023-01-20' },
  { id: 'EMP004', name: 'Michael Ross', role: 'QA Engineer', department: 'Engineering', email: 'm.ross@dayflow.com', status: 'Inactive', avatar: 'https://picsum.photos/seed/michael/200', joinDate: '2020-05-12' },
  { id: 'EMP005', name: 'Linda Carter', role: 'Accountant', department: 'Finance', email: 'l.carter@dayflow.com', status: 'Active', avatar: 'https://picsum.photos/seed/linda/200', joinDate: '2019-08-30' },
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'LV001', employeeId: 'EMP001', employeeName: 'Sarah Jenkins', type: 'Annual', startDate: '2024-06-10', endDate: '2024-06-15', status: 'Approved', reason: 'Family vacation' },
  { id: 'LV002', employeeId: 'EMP002', employeeName: 'James Wilson', type: 'Sick', startDate: '2024-05-20', endDate: '2024-05-21', status: 'Approved', reason: 'Fever' },
  { id: 'LV003', employeeId: 'EMP003', employeeName: 'Emily Chen', type: 'Annual', startDate: '2024-07-01', endDate: '2024-07-05', status: 'Pending', reason: 'Personal time' },
  { id: 'LV004', employeeId: 'EMP005', employeeName: 'Linda Carter', type: 'Unpaid', startDate: '2024-05-25', endDate: '2024-05-26', status: 'Rejected', reason: 'Urgent task coverage required' },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: 'AT001', date: '2024-05-20', checkIn: '08:55 AM', checkOut: '05:45 PM', status: 'Present' },
  { id: 'AT002', date: '2024-05-21', checkIn: '09:02 AM', checkOut: '06:15 PM', status: 'Present' },
  { id: 'AT003', date: '2024-05-22', checkIn: '08:45 AM', checkOut: '05:30 PM', status: 'Present' },
  { id: 'AT004', date: '2024-05-23', checkIn: '09:15 AM', checkOut: '06:00 PM', status: 'Present' },
  { id: 'AT005', date: '2024-05-24', checkIn: '08:58 AM', checkOut: '05:05 PM', status: 'Present' },
];

export const ATTENDANCE_CHART_DATA = [
  { name: 'Mon', hours: 8.5 },
  { name: 'Tue', hours: 9.2 },
  { name: 'Wed', hours: 7.8 },
  { name: 'Thu', hours: 8.0 },
  { name: 'Fri', hours: 8.2 },
  { name: 'Sat', hours: 0 },
  { name: 'Sun', hours: 0 },
];
