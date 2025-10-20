// src/services/api.js - Enhanced API Service with Authentication
const API_BASE_URL = 'http://localhost:8000/api';

class APIService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth headers
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  // Handle API responses
  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return response.json();
  }

  // Test backend connection
  async testConnection() {
    try {
      const response = await fetch(`${this.baseURL.replace('/api', '')}/health`);
      return response.ok;
    } catch (error) {
      console.error('Backend connection test failed:', error);
      return false;
    }
  }

  // Authentication APIs
  async login(email, password) {
    const response = await fetch(`${this.baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return this.handleResponse(response);
  }

  async register(name, email, password) {
    const response = await fetch(`${this.baseURL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return this.handleResponse(response);
  }

  async verifyToken() {
    const response = await fetch(`${this.baseURL}/auth/verify`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Knowledge Card APIs
  async getKnowledgeCards(filters = {}) {
    try {
      const { type, search, skip = 0, limit = 100 } = filters;
      const params = new URLSearchParams();

      if (type && type !== 'all') params.append('type_filter', type);
      if (search) params.append('search', search);
      params.append('skip', skip);
      params.append('limit', limit);

      const response = await fetch(`${this.baseURL}/knowledge/cards?${params}`, {
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching knowledge cards:', error);
      return [];
    }
  }

  async createKnowledgeCard(cardData) {
    const response = await fetch(`${this.baseURL}/knowledge/cards`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(cardData)
    });
    return this.handleResponse(response);
  }

  async getKnowledgeStats() {
    try {
      const response = await fetch(`${this.baseURL}/knowledge/stats`, {
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching knowledge stats:', error);
      return { total: 0, commits: 0, discussions: 0, docs: 0 };
    }
  }

  // Chat APIs
  async sendChatQuery(query) {
    const response = await fetch(`${this.baseURL}/chat/query`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ query })
    });
    return this.handleResponse(response);
  }

  async getChatHistory(limit = 50) {
    try {
      const response = await fetch(`${this.baseURL}/chat/history?limit=${limit}`, {
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching chat history:', error);
      return [];
    }
  }

  async clearChatHistory() {
    const response = await fetch(`${this.baseURL}/chat/history`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Upload APIs
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseURL}/upload/file`, {
      method: 'POST',
      headers,
      body: formData
    });
    return this.handleResponse(response);
  }

  async uploadMultipleFiles(files) {
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseURL}/upload/files`, {
      method: 'POST',
      headers,
      body: formData
    });
    return this.handleResponse(response);
  }

  // Activity APIs
  async getActivities(filters = {}) {
    try {
      const { type, limit = 50, skip = 0 } = filters;
      const params = new URLSearchParams();

      if (type && type !== 'all') params.append('type_filter', type);
      params.append('limit', limit);
      params.append('skip', skip);

      const response = await fetch(`${this.baseURL}/activity/?${params}`, {
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching activities:', error);
      return [];
    }
  }

  async getActivityStats() {
    try {
      const response = await fetch(`${this.baseURL}/activity/stats`, {
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching activity stats:', error);
      return { total: 0, queries: 0, uploads: 0, generated: 0, this_week: 0 };
    }
  }

  async getWeeklyActivity() {
    try {
      const response = await fetch(`${this.baseURL}/activity/weekly`, {
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching weekly activity:', error);
      return [];
    }
  }
}

const apiService = new APIService();
export default apiService;