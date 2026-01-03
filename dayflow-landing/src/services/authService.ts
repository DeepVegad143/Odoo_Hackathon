// Authentication Service for Landing Page
const API_BASE_URL = 'http://localhost:5000/api';

class AuthService {
  // Universal Login
  async login(userId: string, password: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    if (data.success && data.token) {
      // Save to localStorage and verify it's actually saved
      localStorage.setItem('dayflow_token', data.token);
      localStorage.setItem('dayflow_user', JSON.stringify(data.user));
      
      // Force localStorage to flush by reading back
      const verifyToken = localStorage.getItem('dayflow_token');
      const verifyUser = localStorage.getItem('dayflow_user');
      
      console.log('Token saved and verified:', !!verifyToken);
      console.log('User saved and verified:', !!verifyUser);
    }

    return data;
  }

  // Redirect based on role
  redirectByRole(role: string): void {
    const token = localStorage.getItem('dayflow_token');
    const user = localStorage.getItem('dayflow_user');
    
    // Longer delay to ensure localStorage is written
    setTimeout(() => {
      if (role === 'HR') {
        // Pass token and user via URL hash to transfer between origins
        window.location.href = `http://localhost:5174#token=${encodeURIComponent(token || '')}&user=${encodeURIComponent(user || '')}`;
      } else if (role === 'EMPLOYEE') {
        // Pass token and user via URL hash to transfer between origins
        window.location.href = `http://localhost:5173#token=${encodeURIComponent(token || '')}&user=${encodeURIComponent(user || '')}`;
      }
    }, 500);
  }
}

export default new AuthService();
