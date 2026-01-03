
import React, { useState } from 'react';
import { MENU_ITEMS, ICONS } from '../constants';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (id: string) => void;
  roleToggle: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, activeTab, setActiveTab, roleToggle }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F5F6F8]">
      {/* Sidebar */}
      <aside 
        className={`bg-[#2E2E2E] text-white transition-all duration-300 ease-in-out flex flex-col fixed inset-y-0 z-50 ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}
      >
        <div className="p-6 flex items-center justify-between border-b border-gray-700 h-16">
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#FF7A00] rounded-md flex items-center justify-center font-bold text-xl">D</div>
              <span className="font-bold text-xl tracking-tight">Dayflow</span>
            </div>
          )}
          {isSidebarCollapsed && (
            <div className="w-8 h-8 bg-[#FF7A00] rounded-md flex items-center justify-center font-bold text-xl mx-auto">D</div>
          )}
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            if (item.adminOnly && user.role !== 'ADMIN') return null;
            
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 p-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-[#FF7A00] text-white shadow-lg' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
                title={isSidebarCollapsed ? item.label : ''}
              >
                {item.icon}
                {!isSidebarCollapsed && <span className="font-medium whitespace-nowrap">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-700 space-y-2">
          <button 
             onClick={roleToggle}
             className="w-full flex items-center gap-4 p-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
             <ICONS.Briefcase size={20} />
             {!isSidebarCollapsed && <span className="text-xs font-semibold uppercase">Toggle Admin/Emp</span>}
          </button>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 p-3 rounded-lg text-gray-400 hover:bg-red-900/50 hover:text-red-400 transition-colors"
          >
            <ICONS.LogOut size={20} />
            {!isSidebarCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main 
        className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}
      >
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
               className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
             >
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
               </svg>
             </button>
             <div className="relative group hidden md:block">
               <ICONS.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
               <input 
                 type="text" 
                 placeholder="Search employees..." 
                 className="bg-gray-50 border border-gray-200 rounded-full py-2 pl-10 pr-4 w-64 focus:outline-none focus:ring-2 focus:ring-[#FF7A00] focus:border-transparent transition-all text-sm"
               />
             </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 hover:bg-gray-100 rounded-full text-gray-500">
              <ICONS.Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="flex items-center gap-3 border-l pl-6 border-gray-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{user.name}</p>
                <p className="text-xs text-gray-500 font-medium">{user.jobTitle}</p>
              </div>
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-10 h-10 rounded-full border-2 border-gray-100 shadow-sm object-cover"
              />
              <ICONS.ChevronDown size={14} className="text-gray-400 cursor-pointer" />
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="p-8 animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
