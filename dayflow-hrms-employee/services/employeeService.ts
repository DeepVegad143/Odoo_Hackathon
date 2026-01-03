// Employee Service for DayFlow Employee Frontend
import authService from './authService';

const API_BASE_URL = 'http://localhost:5000/api';

class EmployeeService {
  // Get Employee Profile
  async getProfile(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/employee/profile`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch profile');
    }

    return data;
  }

  // Update Employee Profile
  async updateProfile(profileData: {
    email?: string;
  }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/employee/profile`, {
      method: 'PUT',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(profileData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update profile');
    }

    return data;
  }
}

export default new EmployeeService();
