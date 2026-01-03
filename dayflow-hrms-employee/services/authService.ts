// Authentication Service for DayFlow Frontends
const API_BASE_URL = 'http://localhost:5000/api';

class AuthService {
  // Store token
  setToken(token: string): void {
    localStorage.setItem('dayflow_token', token);
  }

  // Get token
  getToken(): string | null {
    return localStorage.getItem('dayflow_token');
  }

  // Remove token
  removeToken(): void {
    localStorage.removeItem('dayflow_token');
    localStorage.removeItem('dayflow_user');
  }

  // Store user data
  setUser(user: any): void {
    localStorage.setItem('dayflow_user', JSON.stringify(user));
  }

  // Get user data
  getUser(): any | null {
    const user = localStorage.getItem('dayflow_user');
    return user ? JSON.parse(user) : null;
  }

  // Check if authenticated
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Get auth headers
  getAuthHeaders(): HeadersInit {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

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
      this.setToken(data.token);
      this.setUser(data.user);
    }

    return data;
  }

  // HR Login
  async hrLogin(userId: string, password: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/auth/hr-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'HR login failed');
    }

    if (data.success && data.token) {
      this.setToken(data.token);
      this.setUser(data.user);
    }

    return data;
  }

  // Employee Login
  async employeeLogin(userId: string, password: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/auth/employee-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Employee login failed');
    }

    if (data.success && data.token) {
      this.setToken(data.token);
      this.setUser(data.user);
    }

    return data;
  }

  // Change Password
  async changePassword(currentPassword: string, newPassword: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ currentPassword, newPassword })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Password change failed');
    }

    if (data.success && data.token) {
      this.setToken(data.token);
      this.setUser(data.user);
    }

    return data;
  }

  // Get Current User
  async getCurrentUser(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get user');
    }

    return data;
  }

  // Logout
  logout(): void {
    this.removeToken();
    window.location.href = 'http://localhost:3000';
  }

  // Check role
  getUserRole(): string | null {
    const user = this.getUser();
    return user?.role || null;
  }

  // Check if HR
  isHR(): boolean {
    return this.getUserRole() === 'HR';
  }

  // Check if Employee
  isEmployee(): boolean {
    return this.getUserRole() === 'EMPLOYEE';
  }

  // Check if password change required
  requiresPasswordChange(): boolean {
    const user = this.getUser();
    return user?.status === 'FIRST_LOGIN_PENDING';
  }

  // Redirect based on role
  redirectByRole(): void {
    const user = this.getUser();
    
    if (!user) {
      window.location.href = '/';
      return;
    }

    if (user.role === 'HR') {
      window.location.href = 'http://localhost:5174'; // HR Dashboard port
    } else if (user.role === 'EMPLOYEE') {
      window.location.href = 'http://localhost:5173'; // Employee Dashboard port
    }
  }
}

export default new AuthService();
