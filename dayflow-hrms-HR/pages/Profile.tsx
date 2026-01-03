
import React, { useState, useEffect } from 'react';
import { User, Briefcase, Mail, Phone, MapPin, Edit3, Camera, Key } from 'lucide-react';
import authService from '../services/authService';
import hrService from '../services/hrService';

interface ProfileProps {
    onAction?: (msg: string) => void;
}

const Profile: React.FC<ProfileProps> = ({ onAction }) => {
    const [activeTab, setActiveTab] = useState('Personal Details');
    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState<any>({});
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

    const tabs = [
        { name: 'Personal Details', icon: User },
        { name: 'Security', icon: Key },
    ];

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            // HR uses identical profile structure
            const response = await fetch('http://localhost:5000/api/profile/me', {
                headers: authService.getAuthHeaders()
            });
            const data = await response.json();

            if (data.success) {
                setProfile(data.profile);
                const user = data.profile.userId || {};
                setFormData({
                    bio: data.profile.bio || '',
                    firstName: user.firstName || '',
                    lastName: user.lastName || '',
                    email: user.email || '',
                    phone: user.phone || '',
                    address: user.address || '',
                });
            }
        } catch (error) {
            console.error('Error fetching HR profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/profile/me', {
                method: 'PUT',
                headers: {
                    ...authService.getAuthHeaders() as Record<string, string>,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            if (data.success) {
                setProfile(data.profile);
                setIsEditing(false);
                if (onAction) onAction('Profile updated successfully');
            }
        } catch (error: any) {
            if (onAction) onAction('Failed to update profile');
        }
    };

    if (loading) return <div className="p-12 text-center text-gray-500 font-medium">Fetching profile details...</div>;
    if (!profile) return <div className="p-12 text-center text-red-500 font-medium">Failed to load profile.</div>;

    const user = profile.userId || {};

    return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Column */}
                <div className="lg:w-1/3 space-y-6">
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-orange-400 to-orange-600"></div>
                        <div className="relative z-10">
                            <div className="relative inline-block mb-6 mt-4">
                                <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-white">
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=FF7A00&color=fff&size=200`}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <button className="absolute bottom-[-10px] right-[-10px] bg-[#2E2E2E] text-white p-3 rounded-2xl border-4 border-white shadow-lg hover:scale-110 transition-transform">
                                    <Camera size={20} />
                                </button>
                            </div>
                            <h2 className="text-3xl font-black text-[#2E2E2E] mb-1">{user.firstName} {user.lastName}</h2>
                            <p className="text-orange-500 font-black uppercase tracking-widest text-sm mb-8">HR Administrator • {user.userId}</p>

                            <div className="space-y-4 text-left border-t border-gray-50 pt-8">
                                <div className="flex items-center gap-4 group">
                                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all">
                                        <Mail size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</p>
                                        <p className="text-sm font-bold text-gray-700">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 group">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                                        <Phone size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</p>
                                        <p className="text-sm font-bold text-gray-700">{user.phone || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                        <h3 className="font-black text-[#2E2E2E] uppercase tracking-widest text-xs mb-6">About Me</h3>
                        {isEditing ? (
                            <textarea
                                className="w-full p-4 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500 outline-none transition-all h-32"
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                placeholder="Tell us about yourself..."
                            />
                        ) : (
                            <p className="text-sm text-gray-600 leading-relaxed font-medium italic">"{profile.bio || 'Your bio is currently empty.'}"</p>
                        )}
                    </div>
                </div>

                {/* Right Column */}
                <div className="flex-1">
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
                        {/* Tabs */}
                        <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar bg-gray-50/50 p-2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.name}
                                    onClick={() => setActiveTab(tab.name)}
                                    className={`px-8 py-4 flex items-center gap-3 font-black text-xs uppercase tracking-[0.15em] transition-all rounded-2xl ${activeTab === tab.name
                                        ? 'bg-white text-[#FF7A00] shadow-sm'
                                        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100/50'
                                        }`}
                                >
                                    <tab.icon size={18} />
                                    {tab.name}
                                </button>
                            ))}
                        </div>

                        {/* Tab Body */}
                        <div className="p-8 flex-1">
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-2xl font-black text-[#2E2E2E]">{activeTab}</h3>
                                {activeTab === 'Personal Details' && (
                                    <button
                                        onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all transform hover:scale-105 active:scale-95 ${isEditing
                                            ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                                            : 'bg-orange-50 text-orange-500 hover:bg-orange-100'
                                            }`}
                                    >
                                        {isEditing ? <CheckCircle size={20} /> : <Edit3 size={20} />}
                                        {isEditing ? 'Save Changes' : 'Edit Information'}
                                    </button>
                                )}
                            </div>

                            {activeTab === 'Personal Details' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">First Name</label>
                                        <input
                                            disabled={!isEditing}
                                            value={formData.firstName}
                                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                            className={`w-full px-5 py-4 rounded-2xl border border-gray-100 outline-none transition-all font-bold text-[#2E2E2E] ${!isEditing ? 'bg-gray-50 text-gray-400' : 'bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500'}`}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Last Name</label>
                                        <input
                                            disabled={!isEditing}
                                            value={formData.lastName}
                                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                            className={`w-full px-5 py-4 rounded-2xl border border-gray-100 outline-none transition-all font-bold text-[#2E2E2E] ${!isEditing ? 'bg-gray-50 text-gray-400' : 'bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500'}`}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
                                        <input
                                            disabled={!isEditing}
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className={`w-full px-5 py-4 rounded-2xl border border-gray-100 outline-none transition-all font-bold text-[#2E2E2E] ${!isEditing ? 'bg-gray-50 text-gray-400' : 'bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500'}`}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Phone Number</label>
                                        <input
                                            disabled={!isEditing}
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className={`w-full px-5 py-4 rounded-2xl border border-gray-100 outline-none transition-all font-bold text-[#2E2E2E] ${!isEditing ? 'bg-gray-50 text-gray-400' : 'bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500'}`}
                                        />
                                    </div>
                                    <div className="md:col-span-2 space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Work Address</label>
                                        <textarea
                                            disabled={!isEditing}
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            rows={3}
                                            className={`w-full px-5 py-4 rounded-2xl border border-gray-100 outline-none transition-all resize-none font-bold text-[#2E2E2E] ${!isEditing ? 'bg-gray-50 text-gray-400' : 'bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500'}`}
                                        />
                                    </div>
                                </div>
                            )}

                            {activeTab === 'Security' && (
                                <div className="max-w-md space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Current Password</label>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                            className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">New Password</label>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                            className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Confirm New Password</label>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                            className="w-full px-5 py-4 rounded-2xl border border-gray-100 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all"
                                        />
                                    </div>
                                    <button
                                        onClick={async () => {
                                            if (!passwordData.currentPassword || !passwordData.newPassword) {
                                                if (onAction) onAction('Please fill all password fields');
                                                return;
                                            }
                                            if (passwordData.newPassword !== passwordData.confirmPassword) {
                                                if (onAction) onAction('Passwords do not match');
                                                return;
                                            }
                                            try {
                                                const response = await authService.changePassword(passwordData.currentPassword, passwordData.newPassword);
                                                if (response.success) {
                                                    if (onAction) onAction('Password changed successfully');
                                                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                                                }
                                            } catch (error: any) {
                                                if (onAction) onAction(error.message || 'Failed to change password');
                                            }
                                        }}
                                        className="w-full py-5 bg-[#FF7A00] text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-orange-500/20 hover:bg-[#FF8A10] transition-all transform hover:-translate-y-1 active:translate-y-0 mt-4"
                                    >
                                        Update Password
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CheckCircle = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);

export default Profile;
