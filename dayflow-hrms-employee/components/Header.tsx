
import React, { useState } from 'react';
import { Search, Bell, User, ChevronDown, Key, LogOut } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: any;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, user }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <header className="bg-white h-16 border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-[#2E2E2E] hidden md:block">{activeTab}</h1>
        <div className="relative ml-4 md:ml-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search records..."
            className="bg-[#F5F6F8] pl-10 pr-4 py-2 rounded-lg text-sm w-48 md:w-64 focus:outline-none focus:ring-2 focus:ring-orange-500/20 border border-transparent focus:border-orange-500 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-gray-500 hover:text-orange-500 transition-colors">
          <Bell size={22} />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">2</span>
        </button>

        <div className="h-8 w-[1px] bg-gray-200"></div>

        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-100 group-hover:border-orange-500 transition-all shadow-sm">
              <img src={`https://ui-avatars.com/api/?name=${user?.firstName || 'User'}+${user?.lastName || ''}&background=FF7A00&color=fff`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-[#2E2E2E]">{user?.firstName} {user?.lastName}</p>
              <p className="text-[11px] text-gray-500 uppercase font-medium tracking-wider">{user?.role === 'HR' ? 'Administrator' : 'Employee'}</p>
            </div>
            <ChevronDown size={16} className={`text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2">
              <button
                onClick={() => { setActiveTab('My Profile'); setIsUserMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#333333] hover:bg-orange-50 hover:text-[#FF7A00] transition-colors"
              >
                <User size={18} /> View Profile
              </button>
              <button
                onClick={() => { setActiveTab('My Profile'); setIsUserMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#333333] hover:bg-orange-50 hover:text-[#FF7A00] transition-colors"
              >
                <Key size={18} /> Change Password
              </button>
              <div className="h-[1px] bg-gray-100 my-1 mx-2"></div>
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                <LogOut size={18} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
