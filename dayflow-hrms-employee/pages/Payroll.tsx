
import React, { useState, useEffect } from 'react';
import { Download, TrendingUp, CreditCard, PieChart, ChevronRight } from 'lucide-react';
import apiService from '../services/apiService';

export const Payroll: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [payslips, setPayslips] = useState<any[]>([]);
  const [currentPayslip, setCurrentPayslip] = useState<any>(null);

  useEffect(() => {
    fetchPayslips();
  }, []);

  const fetchPayslips = async () => {
    try {
      setLoading(true);
      const data = await apiService.getPayslips();
      if (data.success && data.payrolls) {
        setPayslips(data.payrolls);
        // Set current payslip to the most recent one (assuming sorted or first in list)
        if (data.payrolls.length > 0) {
          setCurrentPayslip(data.payrolls[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching payslips:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Salary Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-[#2E2E2E]">Salary Summary</h3>
            {currentPayslip && (
              <span className="px-4 py-1.5 bg-orange-50 text-orange-500 rounded-full text-xs font-bold uppercase tracking-wider">
                {currentPayslip.month} {currentPayslip.year}
              </span>
            )}
          </div>
          {currentPayslip ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-orange-50 rounded-2xl border border-orange-100">
                  <p className="text-xs font-bold text-orange-400 uppercase mb-1">Monthly Gross</p>
                  <p className="text-3xl font-bold text-orange-600">₹{currentPayslip.basicSalary + (currentPayslip.allowances || 0)}</p>
                </div>
                <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100">
                  <p className="text-xs font-bold text-blue-400 uppercase mb-1">Net Payable</p>
                  <p className="text-3xl font-bold text-blue-600">₹{currentPayslip.netSalary}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-50 pt-6">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">Basic Salary</p>
                  <p className="font-bold text-gray-800">₹{currentPayslip.basicSalary}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">Allowances</p>
                  <p className="font-bold text-gray-800">₹{currentPayslip.allowances || 0}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">Deductions</p>
                  <p className="font-bold text-red-600">-₹{currentPayslip.deductions || 0}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-gray-400">No payslip available for current selection.</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h4 className="font-bold text-[#2E2E2E] mb-6 flex items-center justify-between">
            Deductions Breakdown
            <PieChart size={18} className="text-gray-400" />
          </h4>
          {currentPayslip ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-gray-600">
                  <span>Total Deductions</span>
                  <span>₹{currentPayslip.deductions || 0}</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full">
                  <div className="h-full rounded-full bg-red-500" style={{ width: '100%' }}></div>
                </div>
              </div>
              <div className="pt-6 border-t border-gray-50">
                <button className="w-full py-3 bg-orange-50 text-[#FF7A00] font-bold rounded-xl hover:bg-orange-100 transition-colors flex items-center justify-center gap-2">
                  <Download size={18} /> Download Payslip
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No data available.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h4 className="font-bold text-[#2E2E2E] mb-6 flex items-center justify-between">
            Earnings Breakdown
            <TrendingUp size={18} className="text-gray-400" />
          </h4>
          {currentPayslip ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-gray-600">
                  <span>Basic Salary</span>
                  <span>₹{currentPayslip.basicSalary}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-gray-600">
                  <span>Allowances</span>
                  <span>₹{currentPayslip.allowances || 0}</span>
                </div>
                <div className="h-px bg-gray-100 my-2"></div>
                <div className="flex justify-between text-sm font-bold text-gray-800">
                  <span>Gross Earnings</span>
                  <span>₹{currentPayslip.basicSalary + (currentPayslip.allowances || 0)}</span>
                </div>
              </div>
              <div className="mt-8 pt-4 border-t border-gray-50">
                <div className="bg-orange-50 p-4 rounded-xl">
                  <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-1">Annual CTC</p>
                  <p className="text-2xl font-bold text-orange-600">₹{(currentPayslip.basicSalary + (currentPayslip.allowances || 0)) * 12}</p>
                </div>
              </div>
            </div>
          ) : (<p className="text-gray-400 text-sm">No data available.</p>)}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h4 className="font-bold text-[#2E2E2E]">Payment History</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Period</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gross Amount</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Deductions</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Net Payable</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payslips.map((slip, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="py-5 px-6 font-bold text-sm text-[#333333]">{slip.month} {slip.year}</td>
                    <td className="py-5 px-6 text-sm text-gray-600">₹{slip.basicSalary + (slip.allowances || 0)}</td>
                    <td className="py-5 px-6 text-sm text-red-500">₹{slip.deductions || 0}</td>
                    <td className="py-5 px-6 text-sm font-bold text-gray-800">₹{slip.netSalary}</td>

                    <td className="py-5 px-6">
                      <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase rounded flex items-center gap-1 w-fit">
                        <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                        {slip.status}
                      </span>
                    </td>
                    <td className="py-5 px-6 text-right">
                      <button className="p-2 text-gray-400 hover:text-orange-500 transition-colors">
                        <Download size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {payslips.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">No payment records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
