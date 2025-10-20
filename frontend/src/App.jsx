// App.jsx - With Authentication
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatAssistant from './components/ChatAssistant';
import KnowledgeBase from './components/KnowledgeBase';
import UploadData from './components/UploadData';
import ActivityHistory from './components/ActivityHistory';
import Login from './components/Login';
import { NotificationProvider, useNotification } from './components/NotificationSystem';
import ConnectionStatus from './components/ConnectionStatus';
import apiService from './services/api';
import './App.css';

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [knowledgeCards, setKnowledgeCards] = useState([]);
  const [insights, setInsights] = useState([
    { label: 'Most Active Module', value: 'Loading...', trend: '+0%' },
    { label: 'Knowledge Cards', value: '0', trend: '+0' },
    { label: 'Team Members', value: '8', trend: '+2' },
    { label: 'Avg Response Time', value: '1.2s', trend: '-0.3s' }
  ]);
  const [loading, setLoading] = useState(false);
  const { addNotification } = useNotification();

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Fetch knowledge cards from backend
  const fetchKnowledgeCards = async () => {
    try {
      setLoading(true);
      const cards = await apiService.getKnowledgeCards();
      setKnowledgeCards(cards);

      // Update insights
      setInsights(prev => [
        prev[0],
        { label: 'Knowledge Cards', value: cards.length.toString(), trend: '+' + cards.length },
        prev[2],
        prev[3]
      ]);
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on login
  useEffect(() => {
    if (isAuthenticated) {
      fetchKnowledgeCards();
    }
  }, [isAuthenticated]);

  // Refresh data when switching tabs
  useEffect(() => {
    if (isAuthenticated && (activeTab === 'knowledge' || activeTab === 'dashboard')) {
      fetchKnowledgeCards();
    }
  }, [activeTab, isAuthenticated]);

  // Handle login
  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    setActiveTab('dashboard');
  };

  // If not authenticated, show login
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard insights={insights} knowledgeCards={knowledgeCards} loading={loading} />;
      case 'chat':
        return <ChatAssistant addNotification={addNotification} />;
      case 'knowledge':
        return <KnowledgeBase knowledgeCards={knowledgeCards} loading={loading} refreshData={fetchKnowledgeCards} />;
      case 'upload':
        return <UploadData refreshData={fetchKnowledgeCards} addNotification={addNotification} />;
      case 'history':
        return <ActivityHistory />;
      default:
        return <Dashboard insights={insights} knowledgeCards={knowledgeCards} loading={loading} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <ConnectionStatus />
      <Header
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sidebarOpen={sidebarOpen}
        />

        <main className="flex-1 p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}