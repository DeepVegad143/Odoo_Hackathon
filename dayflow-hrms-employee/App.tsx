
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { Attendance } from './pages/Attendance';
import { LeaveManagement } from './pages/LeaveManagement';
import { Payroll } from './pages/Payroll';
import { Documents } from './pages/Documents';
import { Toaster } from './components/Toaster';
import authService from './services/authService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [toasts, setToasts] = useState<{ id: number; message: string; type: 'success' | 'error' | 'warning' }[]>([]);

  useEffect(() => {
    // First, check if we have token and user data in URL hash (from login redirect)
    const hash = window.location.hash.substring(1);
    if (hash) {
      try {
        const params = new URLSearchParams(hash);
        const token = params.get('token');
        const user = params.get('user');

        if (token && user && token !== 'null' && user !== 'null') {
          console.log('Received auth data from URL, saving to localStorage...');
          localStorage.setItem('dayflow_token', token);
          localStorage.setItem('dayflow_user', user);
          // Clear the hash from URL
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch (error) {
        console.error('Error parsing URL hash:', error);
      }
    }

    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('dayflow_token');
    const user = authService.getUser();

    if (!token || !user) {
      window.location.href = 'http://localhost:3000';
      return;
    }

    if (user.role !== 'EMPLOYEE') {
      alert('Access denied. This portal is for Employee users only.');
      authService.logout();
      window.location.href = 'http://localhost:3000';
      return;
    }

    try {
      const response = await authService.getCurrentUser();
      if (response.success && response.user.role === 'EMPLOYEE') {
        setIsAuthenticated(true);
        setUser(response.user);
        if (response.user.status === 'FIRST_LOGIN_PENDING') {
          addToast('Please change your password', 'warning');
          setActiveTab('My Profile');
        }
      } else {
        authService.logout();
        window.location.href = 'http://localhost:3000';
      }
    } catch (error) {
      authService.logout();
      window.location.href = 'http://localhost:3000';
    } finally {
      setLoading(false);
    }
  };

  const addToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      );
    }

    switch (activeTab) {
      case 'Dashboard': return <Dashboard onAction={addToast} setActiveTab={setActiveTab} />;
      case 'My Profile': return <Profile onAction={addToast} onUpdate={checkAuth} />;
      case 'Attendance': return <Attendance onAction={addToast} />;
      case 'Leave Management': return <LeaveManagement onAction={addToast} />;
      case 'Payroll': return <Payroll />;
      case 'Documents': return <Documents onAction={addToast} />;
      default: return <Dashboard onAction={addToast} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#F5F6F8] overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} user={user} />

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {renderContent()}
        </main>
      </div>

      <Toaster toasts={toasts} />
    </div>
  );
};

export default App;
