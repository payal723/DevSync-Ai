// components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { GitBranch, MessageSquare, ChevronRight, TrendingUp, Users, Clock, Database } from 'lucide-react';
import { CardSkeleton } from './LoadingSpinner';

export default function Dashboard({ insights, knowledgeCards, loading }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Project Overview</h2>
        <p className="text-gray-400">Real-time insights from your development workflow</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all hover:scale-105 cursor-pointer"
          >
            <p className="text-gray-400 text-sm mb-2">{insight.label}</p>
            <div className="flex items-end justify-between">
              <h3 className="text-3xl font-bold">{insight.value}</h3>
              <span className="text-green-400 text-sm font-semibold">{insight.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Recent Knowledge Cards</h3>
          <button className="text-purple-400 hover:text-purple-300 text-sm font-semibold flex items-center gap-1 transition-colors">
            View All <ChevronRight size={16} />
          </button>
        </div>
        <div className="space-y-4">
          {loading ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, idx) => (
              <CardSkeleton key={idx} />
            ))
          ) : knowledgeCards.length > 0 ? (
            knowledgeCards.slice(0, 5).map((card, idx) => (
              <div
                key={card._id || card.id}
                className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-purple-500/40 transition-all cursor-pointer hover-lift"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {card.type === 'commit' ? (
                      <GitBranch size={16} className="text-blue-400" />
                    ) : card.type === 'slack' ? (
                      <MessageSquare size={16} className="text-green-400" />
                    ) : (
                      <Database size={16} className="text-purple-400" />
                    )}
                    <h4 className="font-semibold">{card.title}</h4>
                  </div>
                  <span className="text-xs text-gray-400">{card.date}</span>
                </div>
                <p className="text-sm text-gray-400 mb-3 line-clamp-2">{card.summary}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2 flex-wrap">
                    {card.tags?.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {card.tags?.length > 3 && (
                      <span className="text-xs text-gray-500">+{card.tags.length - 3} more</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">by {card.author}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Database size={64} className="text-gray-400 mx-auto mb-6" />
              <h3 className="text-xl font-bold mb-4">No Knowledge Cards Yet</h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                Start building your knowledge base by uploading project files or asking AI questions.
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
                  Ask AI
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Activity Chart - Only show if there's data */}
      {knowledgeCards.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20">
            <h3 className="text-xl font-bold mb-4">Content Types</h3>
            <div className="space-y-3">
              {[
                { type: 'commit', label: 'Commits', count: knowledgeCards.filter(c => c.type === 'commit').length },
                { type: 'slack', label: 'Discussions', count: knowledgeCards.filter(c => c.type === 'slack').length },
                { type: 'doc', label: 'Documents', count: knowledgeCards.filter(c => c.type === 'doc').length },
                { type: 'email', label: 'Emails', count: knowledgeCards.filter(c => c.type === 'email').length }
              ].filter(item => item.count > 0).map((item, idx) => (
                <div key={item.type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="text-gray-400">{item.count}</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                      style={{ width: `${(item.count / knowledgeCards.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20">
            <h3 className="text-xl font-bold mb-4">Top Authors</h3>
            <div className="space-y-3">
              {Object.entries(
                knowledgeCards.reduce((acc, card) => {
                  acc[card.author] = (acc[card.author] || 0) + 1;
                  return acc;
                }, {})
              )
                .sort(([, a], [, b]) => b - a)
                .slice(0, 5)
                .map(([author, count], idx) => {
                  const colors = [
                    'from-blue-500 to-purple-500',
                    'from-green-500 to-teal-500',
                    'from-orange-500 to-red-500',
                    'from-pink-500 to-rose-500',
                    'from-indigo-500 to-blue-500'
                  ];
                  return (
                    <div key={author} className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${colors[idx]} flex items-center justify-center font-semibold text-sm`}>
                        {author.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{author}</p>
                        <p className="text-xs text-gray-400">{count} contributions</p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}