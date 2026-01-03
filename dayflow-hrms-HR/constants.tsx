
import React from 'react';
import {
  LayoutDashboard,
  UserCircle,
  CalendarCheck,
  Palmtree,
  Banknote,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Clock,
  Briefcase,
  FileText,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Plus,
  Download,
  Filter,
  Calendar,
  AlertCircle,
  X,
  Mail
} from 'lucide-react';

export const COLORS = {
  primary: '#FF7A00',
  secondary: '#2E2E2E',
  background: '#F5F6F8',
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
  text: '#333333',
  lightGray: '#E9ECEF'
};

export const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, adminOnly: false },
  { id: 'profile', label: 'My Profile', icon: <UserCircle size={20} />, adminOnly: false },
  { id: 'attendance', label: 'Attendance', icon: <CalendarCheck size={20} />, adminOnly: false },
  { id: 'leave', label: 'Leave Management', icon: <Palmtree size={20} />, adminOnly: false },
  { id: 'payroll', label: 'Payroll', icon: <Banknote size={20} />, adminOnly: false },
  { id: 'employees', label: 'Employees', icon: <Users size={20} />, adminOnly: true },
  { id: 'reports', label: 'Reports', icon: <BarChart3 size={20} />, adminOnly: false },
  { id: 'settings', label: 'Settings', icon: <Settings size={20} />, adminOnly: false },
];

export const ICONS = {
  Search,
  Bell,
  ChevronDown,
  Clock,
  Briefcase,
  FileText,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Plus,
  Download,
  Filter,
  LogOut,
  // Fix: Added missing Users and Banknote icons used in App.tsx
  Users,
  Banknote,
  Calendar,
  AlertCircle,
  X,
  CheckCircle: CheckCircle2,
  Mail,
  BarChart: BarChart3
};
