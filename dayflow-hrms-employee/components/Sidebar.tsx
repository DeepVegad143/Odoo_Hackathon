
import React from 'react';
import { 
  LayoutDashboard, 
  UserCircle, 
  Clock, 
  CalendarDays, 
  CreditCard, 
  FileText, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isCollapsed, setIsCollapsed }) => {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'My Profile', icon: UserCircle },
    { name: 'Attendance', icon: Clock },
    { name: 'Leave Management', icon: CalendarDays },
    { name: 'Payroll', icon: CreditCard },
    { name: 'Documents', icon: FileText },
    { name: 'Settings', icon: Settings },
  ];

  return (
    <div className={`bg-[#2E2E2E] text-white transition-all duration-300 flex flex-col ${isCollapsed ? 'w-20' : 'w-64'} relative h-full shrink-0`}>
      {/* Brand Logo */}
      <div className="p-6 flex items-center gap-3 overflow-hidden whitespace-nowrap">
        <div className="bg-[#FF7A00] p-2 rounded-lg shrink-0">
          <Zap size={24} fill="white" stroke="white" />
        </div>
        {!isCollapsed && <span className="text-xl font-bold tracking-tight">Dayflow</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.name}
            onClick={() => setActiveTab(item.name)}
            className={`w-full flex items-center gap-4 p-3 rounded-lg transition-colors group ${
              activeTab === item.name 
                ? 'bg-[#FF7A00] text-white' 
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <item.icon size={20} className={`${activeTab === item.name ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
            {!isCollapsed && <span className="font-medium">{item.name}</span>}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-700">
        <button className="w-full flex items-center gap-4 p-3 rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-colors">
          <LogOut size={20} />
          {!isCollapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>

      {/* Toggle Button */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-[#FF7A00] text-white rounded-full p-1 shadow-lg border-2 border-white hover:scale-110 transition-transform"
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
};
