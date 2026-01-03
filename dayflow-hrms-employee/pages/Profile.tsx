
import React, { useState, useEffect } from 'react';
import { User, Briefcase, Wallet, FileText, History, Mail, Phone, MapPin, Edit3, Camera, Download, Key } from 'lucide-react';
import authService from '../services/authService';

interface ProfileProps {
  onAction: (msg: string) => void;
  onUpdate?: () => void;
}

import apiService from '../services/apiService';

export const Profile: React.FC<ProfileProps> = ({ onAction, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('Personal Details');
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<any>({});
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [salaryData, setSalaryData] = useState<any>(null);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);

  const tabs = [
    { name: 'Personal Details', icon: User },
    { name: 'Job Details', icon: Briefcase },
    { name: 'Salary Details', icon: Wallet },
    { name: 'Documents', icon: FileText },
    { name: 'Attendance History', icon: History },
    { name: 'Security', icon: Key },
  ];

  useEffect(() => {
    fetchProfile();
    fetchSalary();
    fetchAttendance();
  }, []);

  const fetchSalary = async () => {
    try {
      const data = await apiService.getPayslips();
      if (data.success && data.payrolls && data.payrolls.length > 0) {
        setSalaryData(data.payrolls[0]);
      }
    } catch (error) {
      console.error('Error fetching payslips:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const data = await apiService.getAttendance();
      if (data.success) {
        setAttendanceData(data.attendance.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      const data = await apiService.getProfile();
      if (data.success) {
        setProfile(data.profile);
        const user = data.profile.userId || {};
        setFormData({
          bio: data.profile.bio || '',
          skills: data.profile.skills?.join(', ') || '',
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
          emergencyContact: data.profile.emergencyContact || { name: '', relationship: '', phone: '' }
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const updatedData = {
        ...formData,
        skills: formData.skills ? formData.skills.split(',').map((s: string) => s.trim()).filter((s: string) => s !== '') : []
      };

      const response = await apiService.updateProfile(updatedData);
      if (response.success) {
        setProfile(response.profile);
        setIsEditing(false);
        onAction('Profile updated successfully');
        if (onUpdate) onUpdate();
      }
    } catch (error: any) {
      onAction(error.message || 'Failed to update profile');
    }
  };

  if (loading) return <div className="p-12 text-center text-gray-500">Loading profile...</div>;
  if (!profile) return <div className="p-12 text-center text-red-500">Failed to load profile.</div>;

  const user = profile.userId || {}; // Populated user details

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Card - User Intro */}
        <div className="md:w-1/3 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="relative inline-block mb-4">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-orange-100 shadow-inner">
                <img src={`https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=FF7A00&color=fff&size=200`} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <button className="absolute bottom-0 right-0 bg-[#FF7A00] text-white p-2 rounded-full border-4 border-white shadow-lg hover:scale-110 transition-transform">
                <Camera size={18} />
              </button>
            </div>
            <h2 className="text-2xl font-bold text-[#2E2E2E]">{user.firstName} {user.lastName}</h2>
            <p className="text-orange-500 font-medium mb-6">Employee</p>

            <div className="space-y-4 text-left border-t border-gray-50 pt-6">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                  <Mail size={16} />
                </div>
                {user.email}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                  <Phone size={16} />
                </div>
                {user.phone || 'N/A'}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                  <MapPin size={16} />
                </div>
                {user.address || 'N/A'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800">Skills</h3>
              {isEditing && <span className="text-xs text-gray-400">(Comma separated)</span>}
            </div>
            {isEditing ? (
              <textarea
                className="w-full p-2 border rounded text-sm"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.skills && profile.skills.map((skill: string) => (
                  <span key={skill} className="px-3 py-1 bg-gray-50 text-gray-600 text-xs font-semibold rounded-full border border-gray-100">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800">Bio</h3>
            </div>
            {isEditing ? (
              <textarea
                className="w-full p-2 border rounded text-sm"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            ) : (
              <p className="text-sm text-gray-600 italic">"{profile.bio || 'No bio added.'}"</p>
            )}
          </div>
        </div>

        {/* Right Card - Tabbed Content */}
        <div className="flex-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
            {/* Tabs Header */}
            <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar bg-gray-50/30">
              {tabs.map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={`px-6 py-4 flex items-center gap-2 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${activeTab === tab.name
                    ? 'border-[#FF7A00] text-[#FF7A00] bg-white'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                    }`}
                >
                  <tab.icon size={18} />
                  {tab.name}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-8 flex-1">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-[#2E2E2E]">{activeTab}</h3>
                {activeTab === 'Personal Details' && (
                  <button
                    onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${isEditing
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : 'bg-orange-50 text-orange-500 hover:bg-orange-100'
                      }`}
                  >
                    {isEditing ? <CheckCircle2 size={18} /> : <Edit3 size={18} />}
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </button>
                )}
              </div>

              {activeTab === 'Personal Details' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">First Name</label>
                    <input
                      disabled={!isEditing}
                      value={isEditing ? formData.firstName : user.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border border-gray-200 outline-none transition-all ${!isEditing ? 'bg-gray-50 opacity-75' : 'bg-white focus:ring-2 focus:ring-orange-500'}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Last Name</label>
                    <input
                      disabled={!isEditing}
                      value={isEditing ? formData.lastName : user.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border border-gray-200 outline-none transition-all ${!isEditing ? 'bg-gray-50 opacity-75' : 'bg-white focus:ring-2 focus:ring-orange-500'}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email Address</label>
                    <input
                      disabled={!isEditing}
                      value={isEditing ? formData.email : user.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border border-gray-200 outline-none transition-all ${!isEditing ? 'bg-gray-50 opacity-75' : 'bg-white focus:ring-2 focus:ring-orange-500'}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Phone Number</label>
                    <input
                      disabled={!isEditing}
                      value={isEditing ? formData.phone : (user.phone || '')}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`w-full px-4 py-3 rounded-xl border border-gray-200 outline-none transition-all ${!isEditing ? 'bg-gray-50 opacity-75' : 'bg-white focus:ring-2 focus:ring-orange-500'}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nationality</label>
                    <input disabled value="Indian" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 opacity-75 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Emergency Contact</label>
                    <input
                      disabled={!isEditing}
                      placeholder="Name (Phone)"
                      value={isEditing ? `${formData.emergencyContact?.name || ''} (${formData.emergencyContact?.phone || ''})` : (profile.emergencyContact?.name ? `${profile.emergencyContact.name} (${profile.emergencyContact.phone})` : 'N/A')}
                      onChange={(e) => {
                        const val = e.target.value;
                        const match = val.match(/(.*)\((.*)\)/);
                        if (match) {
                          setFormData({ ...formData, emergencyContact: { ...formData.emergencyContact, name: match[1].trim(), phone: match[2].trim() } });
                        } else {
                          setFormData({ ...formData, emergencyContact: { ...formData.emergencyContact, name: val } });
                        }
                      }}
                      className={`w-full px-4 py-3 rounded-xl border border-gray-200 outline-none transition-all ${!isEditing ? 'bg-gray-50 opacity-75' : 'bg-white focus:ring-2 focus:ring-orange-500'}`}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Home Address</label>
                    <textarea
                      disabled={!isEditing}
                      value={isEditing ? formData.address : (user.address || '')}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      rows={3}
                      className={`w-full px-4 py-3 rounded-xl border border-gray-200 outline-none transition-all resize-none ${!isEditing ? 'bg-gray-50 opacity-75' : 'bg-white focus:ring-2 focus:ring-orange-500'}`}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'Job Details' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Employee ID</label>
                    <p className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-700">{profile.userId?.userId || 'N/A'}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Department</label>
                    <p className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-700">Engineering</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status</label>
                    <span className="inline-flex items-center px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">{user.status}</span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Joining Year</label>
                    <p className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-700">{user.yearOfJoining}</p>
                  </div>
                </div>
              )}

              {activeTab === 'Salary Details' && (
                <div className="space-y-6">
                  {salaryData ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-6 bg-orange-50 rounded-2xl border border-orange-100">
                        <p className="text-xs font-bold text-orange-400 uppercase mb-1">Monthly Gross</p>
                        <p className="text-3xl font-bold text-orange-600">₹{salaryData.basicSalary + (salaryData.allowances || 0)}</p>
                      </div>
                      <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100">
                        <p className="text-xs font-bold text-blue-400 uppercase mb-1">Net Payable</p>
                        <p className="text-3xl font-bold text-blue-600">₹{salaryData.netSalary}</p>
                      </div>
                      <div className="space-y-4 md:col-span-2">
                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                          <span className="font-medium text-gray-600">Basic Salary</span>
                          <span className="font-bold text-gray-800">₹{salaryData.basicSalary}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                          <span className="font-medium text-gray-600">Total Allowances</span>
                          <span className="font-bold text-gray-800">₹{salaryData.allowances || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                          <span className="font-medium text-gray-600">Total Deductions</span>
                          <span className="font-bold text-red-600">-₹{salaryData.deductions || 0}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-10 text-gray-400">No salary information available.</div>
                  )}
                </div>
              )}

              {activeTab === 'Attendance History' && (
                <div className="space-y-4">
                  {attendanceData.length > 0 ? (
                    attendanceData.map((att, i) => (
                      <div key={i} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-4">
                          <div className={`w-2 h-2 rounded-full ${att.status === 'PRESENT' ? 'bg-green-500' : (att.status === 'ABSENT' ? 'bg-red-500' : 'bg-yellow-500')}`}></div>
                          <div>
                            <p className="font-bold text-gray-800">{new Date(att.date).toLocaleDateString()}</p>
                            <p className="text-xs text-gray-400">{att.status}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-600">{att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</p>
                          <p className="text-[10px] text-gray-400">Check-in</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-gray-400">No attendance history found.</div>
                  )}
                </div>
              )}

              {activeTab === 'Documents' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['Offer Letter', 'Appointment Letter', 'Degree Certificate', 'Experience Letter'].map((doc) => (
                    <div key={doc} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between group hover:border-orange-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-500">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-gray-700 text-sm">{doc}</p>
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">PDF • 2.4 MB</p>
                        </div>
                      </div>
                      <button className="text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Download size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Security' && (
                <div className="max-w-md space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Current Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                  <button
                    onClick={async () => {
                      if (!passwordData.currentPassword || !passwordData.newPassword) {
                        onAction('Please fill all password fields');
                        return;
                      }
                      if (passwordData.newPassword !== passwordData.confirmPassword) {
                        onAction('Passwords do not match');
                        return;
                      }
                      try {
                        const response = await authService.changePassword(passwordData.currentPassword, passwordData.newPassword);
                        if (response.success) {
                          onAction('Password changed successfully');
                          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                        }
                      } catch (error: any) {
                        onAction(error.message || 'Failed to change password');
                      }
                    }}
                    className="w-full py-3.5 bg-[#FF7A00] text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 hover:bg-[#FF8A10] transition-all transform hover:-translate-y-0.5"
                  >
                    Update Password
                  </button>
                </div>
              )}

              {activeTab !== 'Personal Details' && activeTab !== 'Job Details' && activeTab !== 'Salary Details' && activeTab !== 'Attendance History' && activeTab !== 'Documents' && activeTab !== 'Security' && (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <div className="bg-gray-50 p-6 rounded-full mb-4">
                    <FileText size={48} />
                  </div>
                  <p className="text-lg font-medium">Coming Soon</p>
                  <p className="text-sm">We are preparing your {activeTab} information.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Internal icon for edit button consistency
const CheckCircle2 = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
