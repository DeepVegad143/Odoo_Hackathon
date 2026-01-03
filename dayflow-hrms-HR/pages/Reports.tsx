
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { ICONS } from '../constants';
import hrService from '../services/hrService';

const Reports: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>({
        attendanceTrend: [],
        leaveDistribution: [],
        employeeGrowth: []
    });

    const COLORS = ['#FF7A00', '#2E2E2E', '#28A745', '#FFC107', '#DC3545', '#17A2B8'];

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        try {
            setLoading(true);
            const [empData, leaveData, attData, payData] = await Promise.all([
                hrService.getEmployees(),
                hrService.getAllLeaves(),
                hrService.getAllAttendance(),
                hrService.getAllPayrolls()
            ]);

            const emps = empData.success ? empData.employees : [];
            const leaves = leaveData.success ? leaveData.leaves : [];
            const attendance = attData.success ? attData.attendance : [];
            const payrolls = payData.success ? payData.payrolls : [];

            // 1. Employee Growth (by year)
            const growthMap: any = {};
            emps.forEach((e: any) => {
                const year = e.yearOfJoining || 'Unknown';
                growthMap[year] = (growthMap[year] || 0) + 1;
            });
            const employeeGrowth = Object.keys(growthMap).map(year => ({ name: year, value: growthMap[year] }));

            // 2. Leave Distribution
            const leaveMap: any = {};
            leaves.forEach((l: any) => {
                leaveMap[l.type] = (leaveMap[l.type] || 0) + 1;
            });
            const leaveDistribution = Object.keys(leaveMap).map(type => ({ name: type, value: leaveMap[type] }));

            // 3. Attendance Trend (last 7 days)
            const trendMap: any = {};
            const last7Days = [...Array(7)].map((_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                return d.toISOString().split('T')[0];
            }).reverse();

            last7Days.forEach(date => {
                trendMap[date] = attendance.filter((a: any) => a.date.split('T')[0] === date && a.status === 'PRESENT').length;
            });
            const attendanceTrend = last7Days.map(date => ({
                name: new Date(date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
                present: trendMap[date]
            }));

            // 4. Payroll Summary (Monthly Net Salary)
            const payrollMap: any = {};
            payrolls.forEach((p: any) => {
                const key = `${p.month} ${p.year}`;
                payrollMap[key] = (payrollMap[key] || 0) + p.netSalary;
            });
            const payrollSummary = Object.keys(payrollMap).map(key => ({ name: key, total: payrollMap[key] }));

            setData({
                attendanceTrend,
                leaveDistribution,
                employeeGrowth,
                payrollSummary
            });

        } catch (error) {
            console.error('Error fetching report data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-12 text-center text-gray-500 font-medium">Generating reports...</div>;

    return (
        <div className="p-6 space-y-8">
            <div>
                <h1 className="text-3xl font-black text-[#2E2E2E] mb-2 tracking-tight">Organization Reports</h1>
                <p className="text-gray-500 font-medium">Detailed insights into your workforce performance</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Attendance Trend */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-[#2E2E2E] uppercase tracking-widest flex items-center gap-2">
                            <ICONS.Clock className="text-blue-500" size={20} />
                            Attendance Trend (Last 7 Days)
                        </h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.attendanceTrend}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 10 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 10 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                                    itemStyle={{ fontWeight: 'bold', color: '#FF7A00' }}
                                />
                                <Line type="monotone" dataKey="present" stroke="#FF7A00" strokeWidth={4} dot={{ r: 6, fill: '#FF7A00', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Leave Distribution */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-[#2E2E2E] uppercase tracking-widest flex items-center gap-2">
                            <ICONS.Calendar className="text-orange-500" size={20} />
                            Leave Distribution
                        </h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.leaveDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.leaveDistribution.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4 mt-4">
                        {data.leaveDistribution.map((entry: any, index: number) => (
                            <div key={index} className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{entry.name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Employee Growth */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-[#2E2E2E] uppercase tracking-widest flex items-center gap-2">
                            <ICONS.Users className="text-purple-500" size={20} />
                            Hiring Growth (By Year)
                        </h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.employeeGrowth}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 10 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 10 }} />
                                <Tooltip
                                    cursor={{ fill: '#F5F6F8' }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="value" fill="#2E2E2E" radius={[8, 8, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Payroll Summary */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-[#2E2E2E] uppercase tracking-widest flex items-center gap-2">
                            <ICONS.Banknote className="text-green-500" size={20} />
                            Payroll Expenditure (By Month)
                        </h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.payrollSummary}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 10 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 10 }} />
                                <Tooltip
                                    cursor={{ fill: '#F5F6F8' }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                                    formatter={(value) => [`₹${value}`, 'Total Payout']}
                                />
                                <Bar dataKey="total" fill="#FF7A00" radius={[8, 8, 0, 0]} barSize={60} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
