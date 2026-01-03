
import React, { useState } from 'react';
import Layout from './components/Layout';
import { MOCK_USER_EMPLOYEE, MOCK_USER_ADMIN, MOCK_EMPLOYEES, MOCK_LEAVE_REQUESTS, MOCK_ATTENDANCE } from './mockData';
import { ICONS, COLORS } from './constants';
import { UserRole } from './types';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [user, setUser] = useState(MOCK_USER_ADMIN);
  const [activeTab, setActiveTab] = useState('dashboard');

  const toggleRole = () => {
    if (user.role === 'ADMIN') {
      setUser(MOCK_USER_EMPLOYEE);
      setActiveTab('dashboard');
    } else {
      setUser(MOCK_USER_ADMIN);
      setActiveTab('dashboard');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 bg-[#FF7A00] rounded-xl flex items-center justify-center font-bold text-2xl text-white mb-3">D</div>
            <h1 className="text-2xl font-bold text-[#2E2E2E]">Welcome Back</h1>
            <p className="text-gray-500 text-sm">Log in to your Dayflow account</p>
          </div>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" placeholder="name@company.com" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#FF7A00] focus:border-transparent outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#FF7A00] focus:border-transparent outline-none transition-all" />
            </div>
            <button 
              type="button"
              onClick={() => setIsLoggedIn(true)}
              className="w-full bg-[#FF7A00] hover:bg-[#E66E00] text-white font-semibold py-3 rounded-lg transition-colors shadow-lg shadow-orange-200"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return user.role === 'ADMIN' ? <AdminDashboard /> : <EmployeeDashboard />;
      case 'employees':
        return <EmployeeList />;
      case 'attendance':
        return <AttendanceModule />;
      case 'leave':
        return <LeaveManagement userRole={user.role} />;
      case 'payroll':
        return <PayrollModule userRole={user.role} />;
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
      onLogout={() => setIsLoggedIn(false)} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      roleToggle={toggleRole}
    >
      {renderContent()}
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

const AdminDashboard = () => (
  <div className="space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Total Employees" value="524" icon={<ICONS.Users size={24} />} color="bg-blue-500" trend="+12" />
      <StatCard title="Present Today" value="482" icon={<ICONS.CheckCircle2 size={24} />} color="bg-green-500" trend="+5" />
      <StatCard title="Leave Requests" value="18" icon={<ICONS.FileText size={24} />} color="bg-orange-500" />
      <StatCard title="Open Positions" value="6" icon={<ICONS.Briefcase size={24} />} color="bg-purple-500" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Recent Employee Activity</h3>
          <button className="text-[#FF7A00] text-sm font-semibold hover:underline">View All</button>
        </div>
        <div className="divide-y divide-gray-50">
          {MOCK_EMPLOYEES.slice(0, 4).map(emp => (
            <div key={emp.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
              <img src={emp.avatar} alt="" className="w-10 h-10 rounded-full border" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{emp.name}</p>
                <p className="text-xs text-gray-500">{emp.role} • {emp.department}</p>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${emp.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {emp.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-bold text-gray-800">Pending Approvals</h3>
        </div>
        <div className="p-4 space-y-4">
          {MOCK_LEAVE_REQUESTS.filter(r => r.status === 'Pending').map(req => (
            <div key={req.id} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <img src={`https://picsum.photos/seed/${req.employeeId}/40`} className="w-8 h-8 rounded-full" alt="" />
                <div>
                  <p className="text-sm font-bold">{req.employeeName}</p>
                  <p className="text-xs text-gray-500">{req.type} Leave</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 italic mb-3 line-clamp-1">"{req.reason}"</p>
              <div className="flex gap-2">
                <button className="flex-1 bg-green-500 text-white text-xs font-bold py-2 rounded hover:bg-green-600 transition-colors">Approve</button>
                <button className="flex-1 bg-white border border-gray-200 text-gray-500 text-xs font-bold py-2 rounded hover:bg-gray-50 transition-colors">Reject</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const EmployeeDashboard = () => (
  <div className="space-y-8">
    <div className="bg-gradient-to-r from-[#FF7A00] to-[#FF9D42] p-8 rounded-2xl shadow-lg text-white flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold">Good Morning, Sarah!</h2>
        <p className="opacity-90">You have checked in at 08:45 AM today. Have a productive day!</p>
        <div className="flex gap-4 pt-4">
          <button className="bg-white text-[#FF7A00] px-6 py-2 rounded-lg font-bold text-sm shadow-md hover:bg-gray-50 transition-all">Apply for Leave</button>
          <button className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-lg font-bold text-sm transition-all">View Payslip</button>
        </div>
      </div>
      <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/20 text-center w-full md:w-auto min-w-[200px]">
        <p className="text-xs uppercase font-bold tracking-wider mb-1 opacity-80">Working Hours</p>
        <p className="text-4xl font-black">08:12</p>
        <p className="text-xs mt-1">Daily Target: 09:00</p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
        <p className="text-sm text-gray-500 font-medium mb-1">Leave Balance</p>
        <p className="text-3xl font-bold text-gray-800">14 Days</p>
        <p className="text-xs text-gray-400 mt-2">Available for 2024</p>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
        <p className="text-sm text-gray-500 font-medium mb-1">Avg. Check-in</p>
        <p className="text-3xl font-bold text-gray-800">08:52 AM</p>
        <p className="text-xs text-green-500 mt-2">Top 10% Punctual</p>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
        <p className="text-sm text-gray-500 font-medium mb-1">Projects Active</p>
        <p className="text-3xl font-bold text-gray-800">03</p>
        <p className="text-xs text-gray-400 mt-2">Dayflow Mobile & CMS</p>
      </div>
    </div>
  </div>
);

const EmployeeList = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
      <h3 className="font-bold text-gray-800">Company Directory</h3>
      <div className="flex gap-3">
        <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
          <ICONS.Filter size={16} /> Filter
        </button>
        <button className="flex items-center gap-2 bg-[#FF7A00] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#E66E00] transition-colors shadow-sm">
          <ICONS.Plus size={16} /> Add Employee
        </button>
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider">
            <th className="px-6 py-4">Employee</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Department</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Join Date</th>
            <th className="px-6 py-4">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {MOCK_EMPLOYEES.map(emp => (
            <tr key={emp.id} className="hover:bg-gray-50 transition-colors group">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <img src={emp.avatar} alt="" className="w-10 h-10 rounded-full border border-gray-100" />
                  <div>
                    <p className="text-sm font-bold text-gray-800">{emp.name}</p>
                    <p className="text-xs text-gray-500">{emp.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{emp.role}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{emp.department}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${emp.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {emp.status}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-500">{emp.joinDate}</td>
              <td className="px-6 py-4">
                <button className="text-gray-400 hover:text-[#FF7A00]"><ICONS.MoreVertical size={18} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const AttendanceModule = () => {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  
  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${isCheckedIn ? 'border-green-500 bg-green-50 text-green-500' : 'border-gray-200 bg-gray-50 text-gray-300'}`}>
            <ICONS.Clock size={40} className={isCheckedIn ? 'animate-pulse' : ''} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{isCheckedIn ? 'Checked In' : 'Not Checked In'}</h2>
            <p className="text-gray-500">Current Time: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
        <button 
          onClick={() => setIsCheckedIn(!isCheckedIn)}
          className={`px-12 py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${isCheckedIn ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-200' : 'bg-[#FF7A00] hover:bg-[#E66E00] text-white shadow-orange-200'}`}
        >
          {isCheckedIn ? 'Check Out' : 'Check In'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-bold text-gray-800">Attendance Log - May 2024</h3>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">In Time</th>
              <th className="px-6 py-4">Out Time</th>
              <th className="px-6 py-4">Total Hours</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {MOCK_ATTENDANCE.map(row => (
              <tr key={row.id}>
                <td className="px-6 py-4 font-medium">{row.date}</td>
                <td className="px-6 py-4">{row.checkIn}</td>
                <td className="px-6 py-4">{row.checkOut}</td>
                <td className="px-6 py-4">8h 45m</td>
                <td className="px-6 py-4">
                   <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-[10px] font-bold uppercase">Present</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LeaveManagement = ({ userRole }: { userRole: UserRole }) => (
  <div className="space-y-8">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold text-gray-800">Leave Management</h2>
      {userRole === 'EMPLOYEE' && (
        <button className="bg-[#FF7A00] text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-[#E66E00] transition-all">New Request</button>
      )}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
       <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
          <p className="text-blue-600 text-sm font-bold uppercase mb-1">Annual</p>
          <p className="text-3xl font-black text-blue-900">12</p>
          <p className="text-xs text-blue-700 mt-1">Days Remaining</p>
       </div>
       <div className="bg-green-50 p-6 rounded-xl border border-green-100">
          <p className="text-green-600 text-sm font-bold uppercase mb-1">Sick</p>
          <p className="text-3xl font-black text-green-900">05</p>
          <p className="text-xs text-green-700 mt-1">Days Remaining</p>
       </div>
       <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
          <p className="text-orange-600 text-sm font-bold uppercase mb-1">Comp-Off</p>
          <p className="text-3xl font-black text-orange-900">02</p>
          <p className="text-xs text-orange-700 mt-1">Days Remaining</p>
       </div>
       <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
          <p className="text-purple-600 text-sm font-bold uppercase mb-1">Total Taken</p>
          <p className="text-3xl font-black text-purple-900">04</p>
          <p className="text-xs text-purple-700 mt-1">In 2024</p>
       </div>
    </div>

    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50/30">
        <h3 className="font-bold text-gray-800">{userRole === 'ADMIN' ? 'All Employee Requests' : 'My Leave History'}</h3>
      </div>
      <table className="w-full text-left">
        <thead className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">
          <tr>
            <th className="px-6 py-4">Employee</th>
            <th className="px-6 py-4">Type</th>
            <th className="px-6 py-4">Duration</th>
            <th className="px-6 py-4">Reason</th>
            <th className="px-6 py-4">Status</th>
            {userRole === 'ADMIN' && <th className="px-6 py-4 text-right">Action</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm">
          {MOCK_LEAVE_REQUESTS.map(req => (
            <tr key={req.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 font-semibold">{req.employeeName}</td>
              <td className="px-6 py-4">{req.type}</td>
              <td className="px-6 py-4 text-gray-500">{req.startDate} to {req.endDate}</td>
              <td className="px-6 py-4 max-w-xs truncate text-gray-400">{req.reason}</td>
              <td className="px-6 py-4">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                  req.status === 'Approved' ? 'bg-green-100 text-green-600' : 
                  req.status === 'Pending' ? 'bg-yellow-100 text-yellow-600' : 
                  'bg-red-100 text-red-600'
                }`}>
                  {req.status}
                </span>
              </td>
              {userRole === 'ADMIN' && (
                <td className="px-6 py-4 text-right">
                  {req.status === 'Pending' ? (
                    <div className="flex gap-2 justify-end">
                      <button className="p-1 text-green-600 hover:bg-green-50 rounded"><ICONS.CheckCircle2 size={20} /></button>
                      <button className="p-1 text-red-600 hover:bg-red-50 rounded"><ICONS.XCircle size={20} /></button>
                    </div>
                  ) : (
                    <button className="text-gray-300 hover:text-gray-500 transition-colors"><ICONS.MoreVertical size={18} /></button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const PayrollModule = ({ userRole }: { userRole: UserRole }) => (
  <div className="space-y-8">
    <div className="flex justify-between items-center">
       <h2 className="text-2xl font-bold text-gray-800">Payroll Management</h2>
       <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
          <ICONS.Download size={16} /> Export All
       </button>
    </div>

    {userRole === 'EMPLOYEE' ? (
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
             <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-xl mb-6">Salary Breakdown (May 2024)</h3>
                <div className="space-y-4">
                   <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Basic Salary</span>
                      <span className="font-bold">$4,500.00</span>
                   </div>
                   <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">HRA (Housing)</span>
                      <span className="font-bold">$1,200.00</span>
                   </div>
                   <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Allowances</span>
                      <span className="font-bold">$850.00</span>
                   </div>
                   <div className="flex justify-between p-4 bg-red-50 rounded-lg">
                      <span className="text-red-600 font-medium">Tax Deductions (15%)</span>
                      <span className="font-bold text-red-600">-$982.50</span>
                   </div>
                   <div className="border-t-2 border-dashed pt-4 flex justify-between">
                      <span className="text-xl font-bold">Net Payable</span>
                      <span className="text-2xl font-black text-[#FF7A00]">$5,567.50</span>
                   </div>
                </div>
             </div>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
             <h3 className="font-bold text-lg mb-6">Recent Payslips</h3>
             <div className="space-y-4">
                {['April', 'March', 'February'].map(month => (
                   <div key={month} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:border-[#FF7A00] transition-colors cursor-pointer group">
                      <div className="flex items-center gap-3">
                         <div className="p-2 bg-gray-100 rounded group-hover:bg-orange-100 transition-colors">
                            <ICONS.FileText size={20} className="text-gray-500 group-hover:text-[#FF7A00]" />
                         </div>
                         <p className="font-semibold text-gray-700">{month} 2024</p>
                      </div>
                      <ICONS.Download size={18} className="text-gray-400" />
                   </div>
                ))}
             </div>
          </div>
       </div>
    ) : (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Payroll Cycle: May 2024</h3>
          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Ready to Process</span>
        </div>
        <div className="p-12 text-center space-y-4">
           <div className="w-16 h-16 bg-orange-100 text-[#FF7A00] rounded-full flex items-center justify-center mx-auto mb-4">
              <ICONS.Banknote size={32} />
           </div>
           <h4 className="text-xl font-bold">Process Monthly Payroll</h4>
           <p className="text-gray-500 max-w-sm mx-auto">Generate salary slips, calculate tax deductions, and initiate transfers for all 524 employees.</p>
           <button className="bg-[#FF7A00] text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-200 hover:bg-[#E66E00] transition-all">Start Batch Process</button>
        </div>
      </div>
    )}
  </div>
);

export default App;
