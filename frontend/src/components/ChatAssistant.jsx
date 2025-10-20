// components/ChatAssistant.jsx - Backend Connected
import React, { useState } from 'react';
import { Bot } from 'lucide-react';
import apiService from '../services/api';

export default function ChatAssistant({ addNotification }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuery = async () => {
    if (!query.trim()) return;

    const userMessage = { type: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setQuery('');

    try {
      // Call backend API
      const data = await apiService.sendChatQuery(query);

      const aiMessage = {
        type: 'ai',
        content: data.response,
        relevantCards: data.relevant_cards
      };
      setMessages(prev => [...prev, aiMessage]);

      // Show success notification if relevant cards found
      if (data.relevant_cards && data.relevant_cards.length > 0 && addNotification) {
        addNotification({
          type: 'success',
          title: 'Query Processed',
          message: `Found ${data.relevant_cards.length} relevant knowledge cards`,
          duration: 3000
        });
      }
    } catch (error) {
      const errorMessage = {
        type: 'ai',
        content: '❌ Sorry, there was an error processing your request. Please make sure the backend server is running on http://localhost:8000'
      };
      setMessages(prev => [...prev, errorMessage]);

      // Show error notification
      if (addNotification) {
        addNotification({
          type: 'error',
          title: 'Query Failed',
          message: 'Unable to process your request. Please check your connection.',
          duration: 5000
        });
      }

      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  const suggestedQuestions = [
    'Why was the login module refactored?',
    'What database changes were made?',
    'Explain the rate limiting implementation',
    'Show me recent security updates'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">AI Assistant</h2>
        <p className="text-gray-400">Ask anything about your project's history and decisions</p>
      </div>

      <div
        className="bg-white/5 backdrop-blur-md rounded-2xl border border-purple-500/20 overflow-hidden flex flex-col"
        style={{ height: 'calc(100vh - 280px)' }}
      >
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4">
                <Bot size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Start a Conversation</h3>
              <p className="text-gray-400 max-w-md mb-6">
                Ask me about past decisions, code changes, or team discussions. I have access to your entire project memory.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestedQuestions.map(q => (
                  <button
                    key={q}
                    onClick={() => setQuery(q)}
                    className="bg-white/5 hover:bg-white/10 border border-purple-500/20 rounded-xl px-4 py-3 text-sm text-left transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.type === 'ai' && (
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Bot size={18} />
                  </div>
                )}
                <div className={`max-w-2xl rounded-2xl p-4 ${msg.type === 'user'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                  : 'bg-white/10 border border-white/10'
                  }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                  {msg.relevantCards && msg.relevantCards.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <p className="text-xs text-gray-400 mb-2">Related knowledge cards:</p>
                      {msg.relevantCards.map((card, i) => (
                        <div key={i} className="text-xs bg-white/5 rounded p-2 mb-1">
                          <p className="font-semibold">{card.title}</p>
                          <p className="text-gray-400">{card.summary.substring(0, 100)}...</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {msg.type === 'user' && (
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0 font-semibold text-sm">
                    JD
                  </div>
                )}
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Bot size={18} />
              </div>
              <div className="bg-white/10 border border-white/10 rounded-2xl p-4">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about your project..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors"
            />
            <button
              onClick={handleQuery}
              disabled={isLoading || !query.trim()}
              className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}