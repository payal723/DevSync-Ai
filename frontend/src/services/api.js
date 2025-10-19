// src/services/api.js
const API_BASE_URL = 'http://localhost:8000/api';

class APIService {
  // Knowledge Card APIs
  async getKnowledgeCards(filters = {}) {
    try {
      const { type, search, skip = 0, limit = 100 } = filters;
      const params = new URLSearchParams();
      
      if (type && type !== 'all') params.append('type_filter', type);
      if (search) params.append('search', search);
      params.append('skip', skip);
      params.append('limit', limit);

      const response = await fetch(`${API_BASE_URL}/knowledge/cards?${params}`);
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    } catch (error) {
      console.error('Error fetching knowledge cards:', error);
      return [];
    }
  }

  async sendChatQuery(query) {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      if (!response.ok) throw new Error('Failed to send query');
      return response.json();
    } catch (error) {
      console.error('Error sending chat query:', error);
      throw error;
    }
  }

  async uploadFile(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/upload/file`, {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  async getActivities(filters = {}) {
    try {
      const { type, limit = 50, skip = 0 } = filters;
      const params = new URLSearchParams();
      
      if (type && type !== 'all') params.append('type_filter', type);
      params.append('limit', limit);
      params.append('skip', skip);

      const response = await fetch(`${API_BASE_URL}/activity/?${params}`);
      if (!response.ok) throw new Error('Failed to fetch activities');
      return response.json();
    } catch (error) {
      console.error('Error fetching activities:', error);
      return [];
    }
  }

  async getActivityStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/activity/stats`);
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    } catch (error) {
      console.error('Error fetching stats:', error);
      return { total: 0, queries: 0, uploads: 0, generated: 0, this_week: 0 };
    }
  }
}

const apiService = new APIService();
export default apiService;