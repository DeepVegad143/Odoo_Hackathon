import React, { useState, useEffect } from 'react';
import authService from './services/authService';
import hrService from './services/hrService';
import EmployeeManagement from './pages/EmployeeManagement';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import Layout from './components/Layout';
import { MOCK_USER_ADMIN, MOCK_EMPLOYEES, MOCK_LEAVE_REQUESTS, MOCK_ATTENDANCE } from './mockData';
import { ICONS, COLORS } from './constants';
import { UserRole } from './types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    // First, check if we have token and user data in URL hash (from login redirect)
    const hash = window.location.hash.substring(1);
    if (hash) {
      try {
        const params = new URLSearchParams(hash);
        const token = params.get('token');
        const user = params.get('user');

        if (token && user && token !== 'null' && user !== 'null') {
          console.log('Received auth data from URL, saving to localStorage...');
          localStorage.setItem('dayflow_token', token);
          localStorage.setItem('dayflow_user', user);
          // Clear the hash from URL
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch (error) {
        console.error('Error parsing URL hash:', error);
      }
    }

    checkAuth();
  }, []);

  const checkAuth = async () => {
    console.log('HR Portal - Checking authentication...');
    const token = localStorage.getItem('dayflow_token');
    const user = authService.getUser();

    console.log('Token exists:', !!token);
    console.log('User exists:', !!user);
    console.log('User data:', user);

    if (!token || !user) {
      console.log('No token or user found, redirecting to login...');
      window.location.href = 'http://localhost:3000';
      return;
    }

    // Verify user role is HR
    if (user.role !== 'HR') {
      console.log('User is not HR, access denied');
      alert('Access denied. This portal is for HR users only.');
      authService.logout();
      window.location.href = 'http://localhost:3000';
      return;
    }

    console.log('Authentication passed, setting user...');
    // Set user from localStorage first to avoid redirect
    setUser(user);
    setIsAuthenticated(true);
    setLoading(false);

    // Then verify with backend in background
    try {
      const response = await authService.getCurrentUser();
      if (response.success && response.user.role === 'HR') {
        setUser(response.user);
        console.log('Backend verification successful');
      } else {
        console.log('Backend verification failed, logging out...');
        authService.logout();
        window.location.href = 'http://localhost:3000';
      }
    } catch (error) {
      console.error('Auth verification error:', error);
      // Don't immediately redirect on error, user might still be valid
    }
  };

  const handleLogout = () => {
    authService.logout();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF7A00]"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF7A00] mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'employees':
        return <EmployeeManagement />;
      case 'attendance':
        return <AttendanceModule />;
      case 'leave':
        return <LeaveManagement userRole="ADMIN" />;
      case 'payroll':
        return <PayrollModule userRole="ADMIN" />;
      case 'profile':
        return <Profile onAction={(msg) => setNotification(msg)} />;
      case 'reports':
        return <Reports />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-96 text-gray-400">
            <ICONS.Clock size={48} className="mb-4 opacity-20" />
            <p className="text-xl font-medium">Coming Soon</p>
            <p className="text-sm">The {activeTab} module is under development.</p>
          </div>
        );
    }
  };

  return (
    <Layout
      user={user}
      onLogout={handleLogout}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      {renderContent()}
      {notification && (
        <div className="fixed bottom-6 right-6 bg-[#2E2E2E] text-white px-6 py-4 rounded-2xl shadow-2xl z-[100] animate-in fade-in slide-in-from-bottom-4 duration-300 font-bold flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
          {notification}
        </div>
      )}
    </Layout>
  );
};

// --- Sub-Components ---

const StatCard = ({ title, value, icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      {trend && <p className={`text-xs mt-2 font-medium ${trend.includes('+') ? 'text-green-500' : 'text-red-500'}`}>{trend} from last month</p>}
    </div>
    <div className={`p-4 rounded-xl ${color} text-white`}>
      {icon}
    </div>
  </div>
);


const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    employees: 0,
    pendingLeaves: 0,
    presentToday: 0,
    onLeaveToday: 0
  });
  const [recentLeaves, setRecentLeaves] = useState<any[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [empData, leaveData, attData] = await Promise.all([
        hrService.getEmployees(),
        hrService.getAllLeaves(),
        hrService.getAllAttendance()
      ]);

      const emps = empData.success ? empData.employees : [];
      const leaves = leaveData.success ? leaveData.leaves : [];
      const attendance = attData.success ? attData.attendance : [];

      setEmployees(emps);

      // Calculate stats using local date strings for robustness
      const todayStr = new Date().toLocaleDateString('en-CA');

      const attendanceToday = attendance.filter((a: any) => {
        const aDate = new Date(a.date).toLocaleDateString('en-CA');
        return aDate === todayStr;
      });

      const presentCount = attendanceToday.filter((a: any) => a.status === 'PRESENT').length;
      const lateCount = attendanceToday.filter((a: any) => a.status === 'LATE').length;

      // On Leave today
      const onLeaveCount = leaves.filter((l: any) => {
        const start = new Date(l.startDate).toLocaleDateString('en-CA');
        const end = new Date(l.endDate).toLocaleDateString('en-CA');
        return l.status === 'APPROVED' && todayStr >= start && todayStr <= end;
      }).length;

      setStats({
        employees: emps.length,
        pendingLeaves: leaves.filter((l: any) => l.status === 'PENDING').length,
        presentToday: presentCount + lateCount, // Both are "present"
        onLeaveToday: onLeaveCount
      });

      setRecentLeaves(leaves.filter((l: any) => l.status === 'PENDING').slice(0, 3));
      setTodayAttendance(attendanceToday.slice(0, 5));

      // Calculate Chart Data (Past 7 Days Attendance)
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString('en-CA');
      }).reverse();

      const trend = last7Days.map(date => {
        const count = attendance.filter((a: any) => {
          const aDate = new Date(a.date).toLocaleDateString('en-CA');
          return aDate === date && (a.status === 'PRESENT' || a.status === 'LATE');
        }).length;
        return {
          name: new Date(date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
          present: count
        };
      });
      setChartData(trend);

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmpName = (userData: any) => {
    if (typeof userData === 'object' && userData !== null) {
      if (userData.firstName) return `${userData.firstName} ${userData.lastName}`;
      if (userData.userId) return userData.userId;
    }
    const emp = employees.find(e => e.userId === userData);
    return emp ? `${emp.firstName} ${emp.lastName}` : userData;
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading dashboard data...</div>;

  return (
    <div className="space-y-6 p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">HR Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's your organization overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={stats.employees} icon={<ICONS.Users size={24} />} color="bg-blue-500" />
        <StatCard title="Pending Leaves" value={stats.pendingLeaves} icon={<ICONS.Calendar size={24} />} color="bg-orange-500" />
        <StatCard title="Present Today" value={stats.presentToday} icon={<ICONS.CheckCircle size={24} />} color="bg-green-500" />
        <StatCard title="On Leave" value={stats.onLeaveToday} icon={<ICONS.Clock size={24} />} color="bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <ICONS.AlertCircle size={20} className="text-orange-500" />
            Pending Leave Requests
          </h3>
          <div className="space-y-3">
            {recentLeaves.length === 0 ? <p className="text-sm text-gray-500">No pending requests.</p> : recentLeaves.map((leave, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center font-semibold text-orange-600 text-sm">
                    {getEmpName(leave.userId).split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{getEmpName(leave.userId)}</p>
                    <p className="text-xs text-gray-500">{leave.type} • {new Date(leave.startDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded">Pending</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <ICONS.Clock size={20} className="text-blue-500" />
            Today's Attendance
          </h3>
          <div className="space-y-2">
            {todayAttendance.length === 0 ? <p className="text-sm text-gray-500">No attendance yet today.</p> : todayAttendance.map((att, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${att.status === 'PRESENT' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <p className="text-sm font-medium text-gray-800">{getEmpName(att.userId)}</p>
                </div>
                <p className="text-xs text-gray-500">{att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Chart Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ICONS.BarChart size={20} className="text-[#FF7A00]" />
            Organization Attendance Trend
          </span>
          <span className="text-xs text-gray-500 font-normal">Last 7 Working Days</span>
        </h3>
        <div className="h-64 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ea3ae', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ea3ae', fontSize: 12 }} dx={-10} />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
              />
              <Bar dataKey="present" fill="#FF7A00" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// Removed EmployeeList component as it is replaced by EmployeeManagement page

const AttendanceModule: React.FC = () => {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [attData, empData] = await Promise.all([
        hrService.getAllAttendance(),
        hrService.getEmployees()
      ]);
      if (attData.success) setAttendance(attData.attendance);
      if (empData.success) setEmployees(empData.employees);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmpName = (userData: any) => {
    if (typeof userData === 'object' && userData !== null) {
      if (userData.firstName) return `${userData.firstName} ${userData.lastName}`;
      if (userData.userId) return userData.userId;
    }
    const emp = employees.find(e => e.userId === userData);
    return emp ? `${emp.firstName} ${emp.lastName}` : userData;
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading attendance records...</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Attendance Overview</h2>
      <div className="bg-white rounded-xl shadow-sm p-6 overflow-x-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard title="Present Today" value={attendance.filter(a => new Date(a.date).toLocaleDateString('en-CA') === new Date().toLocaleDateString('en-CA') && a.status === 'PRESENT').length} icon={<ICONS.CheckCircle size={20} />} color="bg-green-500" />
          <StatCard title="Late Today" value={attendance.filter(a => new Date(a.date).toLocaleDateString('en-CA') === new Date().toLocaleDateString('en-CA') && a.status === 'LATE').length} icon={<ICONS.Clock size={20} />} color="bg-yellow-500" />
          <StatCard title="Absent Today" value={employees.length - attendance.filter(a => new Date(a.date).toLocaleDateString('en-CA') === new Date().toLocaleDateString('en-CA')).length} icon={<ICONS.X size={20} />} color="bg-red-500" />
        </div>
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Check-In</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Check-Out</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((att, idx) => (
              <tr key={idx} className="border-b border-gray-100">
                <td className="py-3 px-4 font-medium text-gray-800">{getEmpName(att.userId)}</td>
                <td className="py-3 px-4 text-gray-600">{new Date(att.date).toLocaleDateString()}</td>
                <td className="py-3 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${att.status === 'PRESENT' ? 'bg-green-100 text-green-700' :
                    att.status === 'LATE' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                    {att.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-600">{att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                <td className="py-3 px-4 text-gray-600">{att.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LeaveManagement: React.FC<{ userRole: UserRole }> = ({ userRole }) => {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leaveData, empData] = await Promise.all([
        hrService.getAllLeaves(),
        hrService.getEmployees()
      ]);
      if (leaveData.success) setLeaves(leaveData.leaves);
      if (empData.success) setEmployees(empData.employees);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmpName = (userData: any) => {
    if (typeof userData === 'object' && userData !== null) {
      if (userData.firstName) return `${userData.firstName} ${userData.lastName}`;
      if (userData.userId) return userData.userId;
    }
    const emp = employees.find(e => e.userId === userData);
    return emp ? `${emp.firstName} ${emp.lastName}` : userData;
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    // Simple prompt for comments for now
    const comment = prompt(`Enter comments for ${status.toLowerCase()}:`);
    if (comment === null) return;

    try {
      const response = await hrService.updateLeaveStatus(id, status, comment);
      if (response.success) {
        alert(`Leave request ${status.toLowerCase()} successfully`);
        fetchData();
      }
    } catch (error: any) {
      alert(error.message || 'Failed to update status');
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading leave requests...</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Leave Management</h2>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Duration</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Reason</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr><td colSpan={6} className="py-6 text-center text-gray-500">No leave requests found.</td></tr>
            ) : leaves.map((leave, idx) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 font-medium text-gray-800">{getEmpName(leave.userId)}</td>
                <td className="py-3 px-4 text-gray-600">{leave.type}</td>
                <td className="py-3 px-4 text-gray-600">
                  <div className="flex flex-col">
                    <span>{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                      {Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1} Days
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-600 truncate max-w-xs" title={leave.reason}>{leave.reason}</td>
                <td className="py-3 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${leave.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                    leave.status === 'PENDING' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                    {leave.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  {leave.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStatusUpdate(leave._id, 'APPROVED')}
                        className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200" title="Approve">
                        <ICONS.CheckCircle size={16} />
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(leave._id, 'REJECTED')}
                        className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200" title="Reject">
                        <ICONS.X size={16} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PayrollModule: React.FC<{ userRole: UserRole }> = ({ userRole }) => {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [payData, empData] = await Promise.all([
        hrService.getAllPayrolls(),
        hrService.getEmployees()
      ]);
      if (payData.success) setPayrolls(payData.payrolls);
      if (empData.success) setEmployees(empData.employees);
    } catch (error) {
      console.error('Error fetching payrolls:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmpName = (userData: any) => {
    if (typeof userData === 'object' && userData !== null) {
      if (userData.firstName) return `${userData.firstName} ${userData.lastName}`;
      if (userData.userId) return userData.userId;
    }
    const emp = employees.find(e => e.userId === userData);
    return emp ? `${emp.firstName} ${emp.lastName}` : userData;
  };

  const handleGeneratePayroll = async () => {
    const month = prompt("Enter Month (e.g., June):", "June");
    const year = prompt("Enter Year (e.g., 2024):", "2024");

    if (!month || !year) return;

    try {
      setGenerating(true);
      const empData = await hrService.getEmployees();
      if (!empData.success) throw new Error("Failed to fetch employees");

      let count = 0;
      for (const emp of empData.employees) {
        if (emp.status !== 'ACTIVE') continue;

        const basicSalary = 50000; // Realistic base for Indian market
        const allowances = 15000;
        const deductions = 5000;
        const netSalary = basicSalary + allowances - deductions;

        await hrService.generatePayroll({
          userId: emp.userId,
          month,
          year: parseInt(year),
          basicSalary,
          allowances,
          deductions,
          netSalary,
          status: 'PAID'
        });
        count++;
      }

      alert(`Payroll generated successfully for ${count} employees.`);
      fetchData();

    } catch (error: any) {
      alert(error.message || 'Failed to generate payroll');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading payroll records...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Payroll Management</h2>
          <p className="text-sm text-gray-500">Manage employee salaries and payslips</p>
        </div>
        <button
          onClick={handleGeneratePayroll}
          disabled={generating}
          className="bg-[#FF7A00] hover:bg-[#FF8A10] text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {generating ? <ICONS.Clock size={20} className="animate-spin" /> : <ICONS.Plus size={20} />}
          {generating ? 'Processing...' : 'Run Payroll'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Month/Year</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Basic</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Allowances</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Deductions</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Net Salary</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.length === 0 ? (
              <tr><td colSpan={7} className="py-6 text-center text-gray-500">No generated payrolls found.</td></tr>
            ) : payrolls.map((pay, idx) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 font-medium text-gray-800">{getEmpName(pay.userId)}</td>
                <td className="py-3 px-4 text-gray-600">{pay.month} {pay.year}</td>
                <td className="py-3 px-4 text-gray-600">₹{pay.basicSalary}</td>
                <td className="py-3 px-4 text-gray-600">₹{pay.allowances}</td>
                <td className="py-3 px-4 text-red-500">-₹{pay.deductions}</td>
                <td className="py-3 px-4 font-bold text-green-600">₹{pay.netSalary}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-medium">{pay.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default App;
