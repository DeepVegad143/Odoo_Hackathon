import React, { useState, useEffect } from 'react';
import hrService from '../services/hrService';
import authService from '../services/authService';
import { ICONS } from '../constants';

interface Employee {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: string;
  status: string;
  yearOfJoining?: number;
  createdAt?: string;
}

const EmployeeManagement: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    yearOfJoining: new Date().getFullYear()
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newEmployeeDetails, setNewEmployeeDetails] = useState<any>(null);

  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [empPayrolls, setEmpPayrolls] = useState<any[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await hrService.getEmployees();
      if (response.success) {
        setEmployees(response.employees);
      }
    } catch (error: any) {
      setError(error.message || 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (userId: string) => {
    try {
      setLoadingProfile(true);
      setError('');
      setSelectedProfile(null);
      setEmpPayrolls([]);

      const [profileRes, payrollRes] = await Promise.all([
        hrService.getEmployeeProfile(userId),
        hrService.getEmployeePayrolls(userId)
      ]);

      if (profileRes.success) {
        setSelectedProfile(profileRes.profile);
      }
      if (payrollRes.success) {
        setEmpPayrolls(payrollRes.payrolls);
      }
    } catch (error: any) {
      alert(error.message || 'Failed to fetch employee details');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);

    try {
      const response = await hrService.createEmployee({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email || undefined,
        yearOfJoining: formData.yearOfJoining
      });

      if (response.success) {
        setSuccess('Employee created successfully!');
        setNewEmployeeDetails(response.employee);
        setFormData({ firstName: '', lastName: '', email: '', yearOfJoining: new Date().getFullYear() });
        fetchEmployees();
      }
    } catch (error: any) {
      setError(error.message || 'Failed to create employee');
    } finally {
      setCreating(false);
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setSelectedProfile(null);
    setNewEmployeeDetails(null);
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Employee Management</h1>
          <p className="text-gray-600">Manage your organization's employees</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
        >
          <ICONS.Plus size={20} />
          Add Employee
        </button>
      </div>

      {/* Employee List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">User ID</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Year</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">
                  No employees found. Click "Add Employee" to create one.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-gray-800">{emp.userId}</td>
                  <td className="py-3 px-4 text-gray-800">{emp.firstName} {emp.lastName}</td>
                  <td className="py-3 px-4 text-gray-600">{emp.email || '-'}</td>
                  <td className="py-3 px-4 text-gray-600">{emp.yearOfJoining || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${emp.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      emp.status === 'FIRST_LOGIN_PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleViewDetails(emp.userId)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      {loadingProfile && selectedProfile?.userId?.userId === emp.userId ? '...' : 'View Details'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Profile Detail Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center rounded-t-2xl z-10">
              <h2 className="text-2xl font-bold text-[#2E2E2E]">Employee Profile</h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ICONS.X size={24} className="text-gray-400" />
              </button>
            </div>

            <div className="p-8">
              {/* Header Info */}
              <div className="flex flex-col md:flex-row gap-8 items-start mb-10">
                <img
                  src={`https://ui-avatars.com/api/?name=${selectedProfile.userId.firstName}+${selectedProfile.userId.lastName}&background=FF7A00&color=fff&size=200`}
                  className="w-32 h-32 rounded-3xl object-cover shadow-lg border-4 border-white"
                  alt="Profile"
                />
                <div className="flex-1">
                  <h3 className="text-3xl font-black text-[#2E2E2E] mb-2">{selectedProfile.userId.firstName} {selectedProfile.userId.lastName}</h3>
                  <p className="text-[#FF7A00] font-bold text-lg mb-4">{selectedProfile.userId.role} • {selectedProfile.userId.userId}</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedProfile.skills?.map((skill: string, i: number) => (
                      <span key={i} className="px-4 py-1.5 bg-gray-50 text-[#555] text-xs font-bold rounded-full border border-gray-100">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Bio</h4>
                    <p className="text-[#555] leading-relaxed font-medium">
                      {selectedProfile.bio || 'No biography available.'}
                    </p>
                  </section>

                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Contact Information</h4>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-50 text-orange-500 rounded-lg"><ICONS.Mail size={16} /></div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">Email</p>
                          <p className="font-bold text-[#2E2E2E]">{selectedProfile.userId.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 text-blue-500 rounded-lg"><ICONS.Briefcase size={16} /></div>
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">Join Date</p>
                          <p className="font-bold text-[#2E2E2E]">{selectedProfile.userId.yearOfJoining}</p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Education</h4>
                    <div className="space-y-4">
                      {selectedProfile.education?.map((edu: any, i: number) => (
                        <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <p className="font-bold text-[#2E2E2E] text-sm">{edu.degree}</p>
                          <p className="text-xs text-[#777] font-medium">{edu.institution} • {edu.year}</p>
                        </div>
                      ))}
                      {(!selectedProfile.education || selectedProfile.education.length === 0) && <p className="text-gray-400 text-sm">No education details.</p>}
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Emergency Contact</h4>
                    {selectedProfile.emergencyContact ? (
                      <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                        <p className="font-bold text-red-900 text-sm">{selectedProfile.emergencyContact.name}</p>
                        <p className="text-xs text-red-700 font-medium">{selectedProfile.emergencyContact.relationship} • {selectedProfile.emergencyContact.phone}</p>
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">No emergency contact provided.</p>
                    )}
                  </section>

                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Recent Payrolls</h4>
                    <div className="space-y-3">
                      {empPayrolls.length > 0 ? empPayrolls.slice(0, 3).map((pay, i) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-100">
                          <div>
                            <p className="text-xs font-bold text-gray-700">{pay.month} {pay.year}</p>
                            <p className="text-[10px] text-green-600 font-bold uppercase">{pay.status}</p>
                          </div>
                          <p className="font-black text-[#2E2E2E]">₹{pay.netSalary}</p>
                        </div>
                      )) : (
                        <p className="text-gray-400 text-sm">No payroll records found.</p>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Employee Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Create New Employee</h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <ICONS.XCircle size={24} />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {success && !newEmployeeDetails && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
                {success}
              </div>
            )}

            {newEmployeeDetails ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                    <ICONS.CheckCircle size={20} />
                    Employee Created Successfully!
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>User ID:</strong> {newEmployeeDetails.userId}</p>
                    <p><strong>Name:</strong> {newEmployeeDetails.firstName} {newEmployeeDetails.lastName}</p>
                    <p><strong>Email:</strong> {newEmployeeDetails.email || 'Not provided'}</p>
                    <p><strong>Default Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{newEmployeeDetails.defaultPassword}</span></p>
                  </div>
                  <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                    <strong>Important:</strong> Save the password. Employee must change it on first login.
                  </div>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateEmployee} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter first name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter last name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="employee@company.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Year of Joining</label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2100}
                    value={formData.yearOfJoining}
                    onChange={(e) => setFormData({ ...formData, yearOfJoining: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    disabled={creating}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creating ? 'Creating...' : 'Create Employee'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
