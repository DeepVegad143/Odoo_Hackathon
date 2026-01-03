
import React, { useState, useEffect } from 'react';
import { Info, CheckCircle, Clock, XCircle, ChevronDown, MoreVertical } from 'lucide-react';
import apiService from '../services/apiService';

interface LeaveProps {
  onAction: (msg: string, type?: 'success' | 'error' | 'warning') => void;
}

export const LeaveManagement: React.FC<LeaveProps> = ({ onAction }) => {
  const [activeTab, setActiveTab] = useState<'apply' | 'history'>('apply');
  const [loading, setLoading] = useState(false);
  const [leaveHistory, setLeaveHistory] = useState<any[]>([]);
  const [leaveStats, setLeaveStats] = useState({
    paid: { total: 20, used: 0 },
    sick: { total: 6, used: 0 },
    unpaid: { total: 0, used: 0 }
  });

  const [formData, setFormData] = useState({
    type: 'Paid Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const data = await apiService.getLeaves();
      if (data.success) {
        setLeaveHistory(data.leaves);
        calculateStats(data.leaves);
      }
    } catch (error) {
      console.error('Error fetching leaves:', error);
      onAction('Failed to load leave history', 'error');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (leaves: any[]) => {
    const paidUsed = leaves.filter(l => l.type === 'Paid Leave' && l.status === 'Approved').length; // Logic simplification: counting approved requests as 1 day for now or we need duration
    const sickUsed = leaves.filter(l => l.type === 'Sick Leave' && l.status === 'Approved').length;
    // Real duration calc would require date diffs. For visual, simple count is okay for MVP iteration.

    setLeaveStats({
      paid: { total: 20, used: paidUsed },
      sick: { total: 6, used: sickUsed },
      unpaid: { total: 0, used: leaves.filter(l => l.type === 'Unpaid Leave').length }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.reason) {
      onAction('Please fill all required fields', 'warning');
      return;
    }

    try {
      const response = await apiService.applyLeave(formData);
      if (response.success) {
        onAction('Leave application submitted successfully', 'success');
        setFormData({ type: 'Paid Leave', startDate: '', endDate: '', reason: '' }); // Reset
        fetchLeaves();
        setActiveTab('history');
      }
    } catch (error: any) {
      onAction(error.message || 'Failed to apply for leave', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Balances */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Paid Leave', total: leaveStats.paid.total, used: leaveStats.paid.used, color: 'text-orange-500 bg-orange-50' },
          { label: 'Sick Leave', total: leaveStats.sick.total, used: leaveStats.sick.used, color: 'text-blue-500 bg-blue-50' },
          { label: 'Unpaid Leave', total: 'No Limit', used: leaveStats.unpaid.used, color: 'text-purple-500 bg-purple-50' }
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.color}`}>
                {item.label}
              </span>
              <Info size={16} className="text-gray-300" />
            </div>
            <div className="flex items-baseline gap-2">
              <h4 className="text-3xl font-bold text-[#2E2E2E]">
                {typeof item.total === 'number' ? item.total - item.used : '∞'}
              </h4>
              <span className="text-gray-400 font-medium text-sm">Days Left</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 font-medium">Used: {item.used} / {item.total}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[500px]">
        <div className="flex border-b border-gray-100 bg-gray-50/30">
          <button
            onClick={() => setActiveTab('apply')}
            className={`px-8 py-4 font-bold text-sm transition-all border-b-2 ${activeTab === 'apply' ? 'border-orange-500 text-orange-500 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          >
            Apply for Leave
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-8 py-4 font-bold text-sm transition-all border-b-2 ${activeTab === 'history' ? 'border-orange-500 text-orange-500 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          >
            My Leave History
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'apply' ? (
            <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Leave Type</label>
                  <div className="relative">
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 appearance-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                    >
                      <option value="Paid Leave">Paid Leave</option>
                      <option value="Sick Leave">Sick Leave</option>
                      <option value="Unpaid Leave">Unpaid Leave</option>
                      <option value="Emergency Leave">Emergency Leave</option>
                    </select>
                    <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Duration</label>
                  <div className="flex gap-2">
                    <button type="button" className="flex-1 py-3 px-2 rounded-xl bg-orange-500 text-white font-bold text-sm">Full Day</button>
                    <button type="button" className="flex-1 py-3 px-2 rounded-xl border border-gray-200 text-gray-500 font-bold text-sm">Half Day</button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Start Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">End Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Reason for Leave</label>
                <textarea
                  rows={4}
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Tell us why you are taking a leave..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all resize-none"
                />
              </div>

              <div className="flex items-center gap-4 pt-4">
                <button
                  type="submit"
                  className="px-8 py-3.5 bg-[#FF7A00] text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 hover:bg-[#FF8A10] transition-all transform hover:-translate-y-0.5"
                >
                  Submit Application
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ type: 'Paid Leave', startDate: '', endDate: '', reason: '' })}
                  className="px-8 py-3.5 bg-gray-50 text-gray-500 font-bold rounded-xl hover:bg-gray-100 transition-all"
                >
                  Clear Form
                </button>
              </div>
            </form>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Leave Type</th>
                    <th className="pb-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Dates</th>
                    <th className="pb-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Status</th>
                    <th className="pb-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {leaveHistory.map((item, i) => (
                    <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="py-5 px-4">
                        <p className="font-bold text-sm text-[#333333]">{item.type}</p>
                        <p className="text-xs text-gray-400 italic">"{item.reason}"</p>
                      </td>
                      <td className="py-5 px-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                          <span>{new Date(item.startDate).toLocaleDateString()}</span>
                          <span className="text-gray-300">→</span>
                          <span>{new Date(item.endDate).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="py-5 px-4">
                        <div className="flex justify-center flex-col items-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${item.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                              item.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                                'bg-red-100 text-red-700'
                            }`}>
                            {item.status === 'APPROVED' ? <CheckCircle size={12} /> :
                              item.status === 'PENDING' ? <Clock size={12} /> :
                                <XCircle size={12} />}
                            {item.status}
                          </span>
                          {item.adminComments && (
                            <span className="text-[10px] text-gray-400 mt-1 italic max-w-[150px] truncate" title={item.adminComments}>
                              Note: {item.adminComments}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-5 px-4 text-right">
                        <button className="p-2 text-gray-400 hover:text-orange-500 rounded-lg transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {leaveHistory.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-400">No leave history found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
