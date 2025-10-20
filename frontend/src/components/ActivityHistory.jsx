// components/ActivityHistory.jsx - Backend Connected
import React, { useState, useEffect } from 'react';
import { Clock, MessageSquare, Upload, Sparkles, Filter } from 'lucide-react';
import apiService from '../services/api';

export default function ActivityHistory() {
  const [filterType, setFilterType] = useState('all');
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    queries: 0,
    uploads: 0,
    generated: 0,
    this_week: 0
  });
  const [loading, setLoading] = useState(false);

  // Fetch activities from backend
  const fetchActivities = async () => {
    try {
      setLoading(true);
      const data = await apiService.getActivities({ type: filterType });
      setActivities(data);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const data = await apiService.getActivityStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Set default stats if fetch fails
      setStats({
        total: 0,
        queries: 0,
        uploads: 0,
        generated: 0,
        this_week: 0
      });
    }
  };

  useEffect(() => {
    fetchActivities();
    fetchStats();
  }, [filterType]);

  const getColorClasses = (type) => {
    const colors = {
      query: 'bg-blue-500/20 text-blue-400',
      upload: 'bg-green-500/20 text-green-400',
      generated: 'bg-purple-500/20 text-purple-400'
    };
    return colors[type] || colors.query;
  };

  const getIcon = (type) => {
    const icons = {
      query: MessageSquare,
      upload: Upload,
      generated: Sparkles
    };
    return icons[type] || MessageSquare;
  };

  const filteredActivities = activities;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold mb-2">Activity History</h2>
          <p className="text-gray-400">Track all AI queries and knowledge generation</p>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 items-center">
          <Filter size={20} className="text-gray-400" />
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'query', label: 'Queries' },
              { id: 'upload', label: 'Uploads' },
              { id: 'generated', label: 'Generated' }
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setFilterType(filter.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filterType === filter.id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                  : 'bg-white/5 hover:bg-white/10'
                  }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20">
        {loading ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading activities...</p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="text-center py-12">
            <Clock size={64} className="text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-bold mb-4">No Activities Yet</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Your activity history will appear here as you interact with DevSync AI.
              Try uploading files, asking questions, or generating knowledge cards.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.href = '/upload'}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-medium hover:shadow-lg transition-all"
              >
                Upload Files
              </button>
              <button
                onClick={() => window.location.href = '/chat'}
                className="px-6 py-3 bg-white/10 rounded-lg font-medium hover:bg-white/20 transition-all"
              >
                Start Chat
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredActivities.map((item, idx) => {
              const Icon = getIcon(item.type);
              return (
                <div
                  key={item._id || idx}
                  className="flex items-start gap-4 bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all group"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getColorClasses(item.type)}`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold">{item.action}</p>
                      <span className="text-xs text-gray-500">by {item.user}</span>
                    </div>
                    <p className="text-sm text-gray-400">{item.detail}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className="text-xs text-gray-500">{item.time}</span>
                    <div className="w-2 h-2 rounded-full bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare size={20} className="text-blue-400" />
            <p className="text-gray-400 text-sm">Total Queries</p>
          </div>
          <p className="text-2xl font-bold">{stats.queries}</p>
        </div>

        <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Upload size={20} className="text-green-400" />
            <p className="text-gray-400 text-sm">Files Uploaded</p>
          </div>
          <p className="text-2xl font-bold">{stats.uploads}</p>
        </div>

        <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={20} className="text-purple-400" />
            <p className="text-gray-400 text-sm">Cards Generated</p>
          </div>
          <p className="text-2xl font-bold">{stats.generated}</p>
        </div>

        <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={20} className="text-yellow-400" />
            <p className="text-gray-400 text-sm">This Week</p>
          </div>
          <p className="text-2xl font-bold">{stats.this_week}</p>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20">
        <h3 className="text-xl font-bold mb-6">Activity Overview</h3>
        <div className="flex items-end justify-between gap-2 h-48">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
            const height = Math.random() * 100 + 20;
            return (
              <div key={day} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-white/5 rounded-t-lg relative overflow-hidden group cursor-pointer hover:bg-white/10 transition-all" style={{ height: `${height}%` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-500 to-pink-500 opacity-70 group-hover:opacity-100 transition-opacity"></div>
                  <div className="absolute top-2 left-0 right-0 text-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    {Math.floor(height / 10)}
                  </div>
                </div>
                <span className="text-xs text-gray-400">{day}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}