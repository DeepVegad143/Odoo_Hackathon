// HR Service for DayFlow HR Frontend
import authService from './authService';

const API_BASE_URL = 'http://localhost:5000/api';

class HRService {
  // Create Employee
  async createEmployee(employeeData: {
    firstName: string;
    lastName: string;
    email?: string;
    yearOfJoining: number;
  }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/hr/create-employee`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(employeeData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create employee');
    }

    return data;
  }

  // Get All Employees
  async getEmployees(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/hr/employees`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch employees');
    }

    return data;
  }

  // Get Single Employee
  async getEmployee(id: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${id}`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch employee');
    }

    return data;
  }

  // Update Employee
  async updateEmployee(id: string, employeeData: {
    firstName?: string;
    lastName?: string;
    email?: string;
    status?: string;
  }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${id}`, {
      method: 'PUT',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(employeeData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update employee');
    }

    return data;
  }

  // Delete Employee (Deactivate)
  async deleteEmployee(id: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/hr/employees/${id}`, {
      method: 'DELETE',
      headers: authService.getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete employee');
    }

    return data;
  }

  // Attendance
  async getAllAttendance(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/attendance/all`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });
    const data = await response.json();
    return data;
  }

  // Leave
  async getAllLeaves(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/leave/all`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });
    const data = await response.json();
    return data;
  }

  async updateLeaveStatus(id: string, status: string, adminComments: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/leave/${id}/status`, {
      method: 'PUT',
      headers: {
        ...authService.getAuthHeaders() as Record<string, string>,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status, adminComments })
    });
    const data = await response.json();
    return data;
  }

  // Payroll
  async generatePayroll(payrollData: any): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/payroll/generate`, {
      method: 'POST',
      headers: {
        ...authService.getAuthHeaders() as Record<string, string>,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payrollData)
    });
    const data = await response.json();
    return data;
  }

  async getAllPayrolls(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/payroll/all`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });
    const data = await response.json();
    return data;
  }

  async getEmployeePayrolls(userId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/payroll/user/${userId}`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });
    const data = await response.json();
    return data;
  }

  // Profile (HR restricted)
  async getEmployeeProfile(userId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/profile/user/${userId}`, {
      method: 'GET',
      headers: authService.getAuthHeaders()
    });
    const data = await response.json();
    return data;
  }
}

export default new HRService();
