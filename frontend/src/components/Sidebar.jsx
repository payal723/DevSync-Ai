// components/Sidebar.jsx
import React from 'react';
import { TrendingUp, Bot, FileText, Upload, History } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, sidebarOpen }) {
  const menuItems = [
    { id: 'dashboard', icon: TrendingUp, label: 'Dashboard' },
    { id: 'chat', icon: Bot, label: 'AI Assistant' },
    { id: 'knowledge', icon: FileText, label: 'Knowledge Base' },
    { id: 'upload', icon: Upload, label: 'Upload Data' },
    { id: 'history', icon: History, label: 'Activity History' }
  ];

  return (
    <aside 
      className={`${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 fixed lg:sticky top-16 lg:top-0 left-0 w-64 h-[calc(100vh-4rem)] lg:h-screen bg-black/40 backdrop-blur-md border-r border-purple-500/20 p-6 transition-transform duration-300 z-30`}
    >
      <nav className="space-y-2">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === item.id
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/50'
                : 'hover:bg-white/5'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-8 p-4 bg-white/5 rounded-xl border border-purple-500/20">
        <h3 className="text-sm font-semibold mb-2">Quick Stats</h3>
        <div className="space-y-2 text-xs text-gray-400">
          <div className="flex justify-between">
            <span>Active Projects</span>
            <span className="text-white font-semibold">3</span>
          </div>
          <div className="flex justify-between">
            <span>Total Queries</span>
            <span className="text-white font-semibold">247</span>
          </div>
          <div className="flex justify-between">
            <span>Success Rate</span>
            <span className="text-green-400 font-semibold">98%</span>
          </div>
        </div>
      </div>
    </aside>
  );
}