// components/KnowledgeBase.jsx
import React, { useState } from 'react';
import { Search, GitBranch, MessageSquare } from 'lucide-react';

export default function KnowledgeBase({ knowledgeCards }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredCards = knowledgeCards.filter(card => {
    const matchesSearch = card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesFilter = selectedFilter === 'all' || card.type === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold mb-2">Knowledge Base</h2>
          <p className="text-gray-400">Browse all captured project knowledge</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search knowledge..."
              className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 w-64 focus:outline-none focus:border-purple-500/50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'All' },
          { id: 'commit', label: 'Commits' },
          { id: 'slack', label: 'Discussions' }
        ].map(filter => (
          <button
            key={filter.id}
            onClick={() => setSelectedFilter(filter.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${selectedFilter === filter.id
                ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                : 'bg-white/5 hover:bg-white/10'
              }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Knowledge Cards */}
      <div className="grid gap-4">
        {filteredCards.length > 0 ? (
          filteredCards.map(card => (
            <div
              key={card.id}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {card.type === 'commit' ? (
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <GitBranch size={20} className="text-blue-400" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <MessageSquare size={20} className="text-green-400" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-lg">{card.title}</h4>
                    <p className="text-sm text-gray-400">{card.author} • {card.date}</p>
                  </div>
                </div>
              </div>
              <p className="text-gray-300 mb-4">{card.summary}</p>
              <div className="flex gap-2 flex-wrap">
                {card.tags.map(tag => (
                  <span
                    key={tag}
                    className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))
        ) : knowledgeCards.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <GitBranch size={40} className="text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold mb-4">No Knowledge Cards Yet</h3>
            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              Your knowledge base is empty. Upload files like commit histories, Slack exports,
              or documentation to start building your team's knowledge repository.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.location.href = '/upload'}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-medium hover:shadow-lg transition-all"
              >
                Upload Your First File
              </button>
              <button
                onClick={() => window.location.href = '/chat'}
                className="px-8 py-4 bg-white/10 rounded-lg font-medium hover:bg-white/20 transition-all"
              >
                Ask AI to Generate Cards
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">No Results Found</h3>
            <p className="text-gray-400">Try adjusting your search or filter</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
          <p className="text-gray-400 text-sm mb-1">Total Cards</p>
          <p className="text-2xl font-bold">{knowledgeCards.length}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
          <p className="text-gray-400 text-sm mb-1">Commits</p>
          <p className="text-2xl font-bold">{knowledgeCards.filter(c => c.type === 'commit').length}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
          <p className="text-gray-400 text-sm mb-1">Discussions</p>
          <p className="text-2xl font-bold">{knowledgeCards.filter(c => c.type === 'slack').length}</p>
        </div>
      </div>
    </div>
  );
}