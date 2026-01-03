
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell
} from 'recharts';
import {
  ArrowRight,
  Clock,
  Calendar,
  CheckCircle2,
  Clock3,
  CalendarRange,
  FileCheck,
  Zap,
  PlayCircle,
  PauseCircle
} from 'lucide-react';
import apiService from '../services/apiService';

interface DashboardProps {
  onAction: (msg: string, type?: 'success' | 'error') => void;
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onAction, setActiveTab }) => {
  const [isCheckedIn, setIsCheckedIn] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [profile, setProfile] = React.useState<any>(null);
  const [attendance, setAttendance] = React.useState<any[]>([]);
  const [leaves, setLeaves] = React.useState<any[]>([]);
  const [latestPayslip, setLatestPayslip] = React.useState<any>(null);

  React.useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [profData, attData, leaveData, payrollData] = await Promise.all([
        apiService.getProfile(),
        apiService.getAttendance(),
        apiService.getLeaves(),
        apiService.getPayslips()
      ]);

      if (profData.success) setProfile(profData.profile);
      if (attData.success) {
        setAttendance(attData.attendance);
        const today = new Date().toISOString().split('T')[0];
        const todayAtt = attData.attendance.find((a: any) => a.date.split('T')[0] === today);
        setIsCheckedIn(!!(todayAtt && todayAtt.checkIn && !todayAtt.checkOut));
      }
      if (leaveData.success) setLeaves(leaveData.leaves);
      if (payrollData.success && payrollData.payrolls?.length > 0) {
        setLatestPayslip(payrollData.payrolls[0]);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = async () => {
    try {
      if (!isCheckedIn) {
        await apiService.checkIn();
        setIsCheckedIn(true);
        onAction('Checked in successfully', 'success');
      } else {
        await apiService.checkOut();
        setIsCheckedIn(false);
        onAction('Checked out successfully', 'success');
      }
      fetchDashboardData();
    } catch (error: any) {
      onAction(error.message || 'Operation failed', 'error');
    }
  };

  // Format attendance for Chart
  const chartData = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });

    return last7Days.map(date => {
      const dayStr = days[date.getDay()];
      const att = attendance.find(a => a.date.split('T')[0] === date.toISOString().split('T')[0]);
      return {
        day: dayStr,
        hours: att ? att.workHours || 0 : 0,
        status: att ? att.status : 'Absent'
      };
    });
  }, [attendance]);

  if (loading) return <div className="p-20 text-center text-gray-400 animate-pulse">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <section className="bg-gradient-to-r from-[#FF7A00] to-[#FF9D40] rounded-2xl p-8 text-white relative overflow-hidden shadow-lg shadow-orange-500/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">Good Morning, {profile?.userId?.firstName || 'User'}!</h2>
            <p className="text-orange-100 text-lg">{profile?.userId?.role} • {profile?.userId?.email}</p>
            <div className="flex items-center gap-2 mt-4 text-sm font-medium opacity-90">
              <Calendar size={16} />
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <button
            onClick={toggleCheck}
            className={`px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 transition-all shadow-xl hover:scale-105 active:scale-95 ${isCheckedIn ? 'bg-[#2E2E2E] text-white' : 'bg-white text-[#FF7A00]'
              }`}
          >
            {isCheckedIn ? <PauseCircle /> : <PlayCircle />}
            {isCheckedIn ? 'Check-Out' : 'Check-In Now'}
          </button>
        </div>
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
      </section>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Apply Leave', icon: CalendarRange, color: 'bg-blue-50 text-blue-600', tab: 'Leave Management' },
          { label: 'View Attendance', icon: Clock3, color: 'bg-purple-50 text-purple-600', tab: 'Attendance' },
          { label: 'View Payslip', icon: FileCheck, color: 'bg-green-50 text-green-600', tab: 'Payroll' },
          { label: 'Policy Update', icon: Zap, color: 'bg-amber-50 text-amber-600', tab: 'Dashboard' }
        ].map((item, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(item.tab)}
            className="group bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4 text-left"
          >
            <div className={`p-3 rounded-lg ${item.color} group-hover:scale-110 transition-transform`}>
              <item.icon size={24} />
            </div>
            <span className="font-semibold text-[#333333]">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Attendance', value: `${Math.round((attendance.filter(a => a.status === 'PRESENT').length / 22) * 100)}%`, sub: `${attendance.filter(a => a.status === 'PRESENT').length}/22 days`, color: 'border-l-4 border-green-500' },
          { label: 'Pending Leaves', value: `${leaves.filter(l => l.status === 'PENDING').length} Requests`, sub: 'Awaiting HR approval', color: 'border-l-4 border-orange-500' },
          { label: 'Approved Leaves', value: `${leaves.filter(l => l.status === 'APPROVED').length} Requests`, sub: 'This month', color: 'border-l-4 border-blue-500' },
          { label: 'Working Hours', value: `${attendance.reduce((acc, curr) => acc + (curr.workHours || 0), 0).toFixed(1)}h`, sub: 'Total logged', color: 'border-l-4 border-purple-500' }
        ].map((stat, i) => (
          <div key={i} className={`bg-white p-6 rounded-xl border border-gray-100 shadow-sm ${stat.color}`}>
            <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
            <h4 className="text-2xl font-bold text-[#2E2E2E]">{stat.value}</h4>
            <p className="text-xs text-gray-400 mt-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Charts and Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#2E2E2E] text-lg">Weekly Attendance</h3>
            <button className="text-sm text-orange-500 font-semibold flex items-center gap-1 hover:underline">
              View History <ArrowRight size={14} />
            </button>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: '#F5F6F8' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.status === 'PRESENT' ? '#FF7A00' : entry.status === 'HALF_DAY' ? '#FFC107' : entry.status === 'ABSENT' ? '#DC3545' : '#E5E7EB'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-[#2E2E2E] text-lg mb-6">Recent Leave Requests</h3>
            <div className="space-y-4">
              {leaves.slice(0, 3).map((leave, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="font-semibold text-sm text-[#333333]">{leave.type}</p>
                    <p className="text-xs text-gray-500">{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${leave.status === 'APPROVED' ? 'text-green-600 bg-green-50' :
                    leave.status === 'PENDING' ? 'text-amber-600 bg-amber-50' :
                      'text-red-600 bg-red-50'
                    }`}>
                    {leave.status}
                  </span>
                </div>
              ))}
              {leaves.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No recent requests.</p>}
            </div>
            <button
              onClick={() => setActiveTab('Leave Management')}
              className="w-full mt-6 py-3 bg-[#F5F6F8] text-[#2E2E2E] font-bold rounded-xl hover:bg-orange-500 hover:text-white transition-all text-sm"
            >
              Apply New Leave
            </button>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-[#2E2E2E] text-lg">Salary Details</h3>
              <button
                onClick={() => setActiveTab('Payroll')}
                className="text-xs text-orange-500 font-bold hover:underline"
              >
                View History
              </button>
            </div>
            {latestPayslip ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
                    <p className="text-[10px] font-bold text-orange-400 uppercase mb-1">Monthly Gross</p>
                    <p className="text-xl font-bold text-orange-600">₹{latestPayslip.basicSalary + (latestPayslip.allowances || 0)}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Net Payable</p>
                    <p className="text-xl font-bold text-blue-600">₹{latestPayslip.netSalary}</p>
                  </div>
                </div>
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-xs">
                    <span className="font-medium text-gray-500">Basic Salary</span>
                    <span className="font-bold text-gray-800">₹{latestPayslip.basicSalary}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-xs">
                    <span className="font-medium text-gray-500">Total Allowances</span>
                    <span className="font-bold text-gray-800">₹{latestPayslip.allowances || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-xs">
                    <span className="font-medium text-gray-500">Total Deductions</span>
                    <span className="font-bold text-red-600">-₹{latestPayslip.deductions || 0}</span>
                  </div>
                </div>
                <div className="pt-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase ${latestPayslip.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    Status: {latestPayslip.status}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-10 italic">No salary records found.</p>
            )}
          </div>
        </div>
      </div>

      {/* Activity and Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-[#2E2E2E] text-lg mb-6">HR Announcements</h3>
          <div className="space-y-6">
            {[
              { title: 'New Remote Work Policy', date: '2 days ago', body: 'The company has updated its remote work policy effective from July 1st...' },
              { title: 'Summer Hackathon 2024', date: '1 week ago', body: 'Get ready for our annual innovation challenge! Teams of 3-5...' }
            ].map((ann, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-sm text-gray-800 group-hover:text-orange-600 transition-colors">{ann.title}</h4>
                  <span className="text-[10px] text-gray-400 font-medium">{ann.date}</span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2">{ann.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-[#2E2E2E] text-lg mb-6">Activity Timeline</h3>
          <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
            {attendance.slice(0, 3).map((act, i) => (
              <div key={i} className="flex gap-4 relative">
                <div className="w-6 h-6 rounded-full bg-white border-4 border-orange-500 shrink-0 z-10"></div>
                <div>
                  <p className="text-sm font-medium text-[#333333]">
                    {act.status === 'PRESENT' ? `Checked in at ${new Date(act.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : `Status: ${act.status}`}
                  </p>
                  <p className="text-xs text-gray-400">{new Date(act.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {attendance.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No recent activity.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
