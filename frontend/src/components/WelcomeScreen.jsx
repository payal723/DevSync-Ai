// components/WelcomeScreen.jsx
import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, Upload, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';

export default function WelcomeScreen({ onGetStarted }) {
    const [currentFeature, setCurrentFeature] = useState(0);

    const features = [
        {
            icon: Brain,
            title: 'AI-Powered Insights',
            description: 'Get intelligent answers about your project history and team decisions',
            color: 'from-purple-500 to-pink-500'
        },
        {
            icon: Upload,
            title: 'Smart Data Processing',
            description: 'Upload commits, discussions, and docs to build your knowledge base',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            icon: MessageSquare,
            title: 'Interactive Chat',
            description: 'Ask questions and get contextual responses from your team memory',
            color: 'from-green-500 to-teal-500'
        },
        {
            icon: TrendingUp,
            title: 'Team Analytics',
            description: 'Track productivity, contributions, and project health metrics',
            color: 'from-orange-500 to-red-500'
        }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentFeature((prev) => (prev + 1) % features.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
            <div className="max-w-4xl w-full text-center">
                {/* Logo and Title */}
                <div className="mb-12">
                    <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-6 float">
                        <Sparkles size={48} className="text-white" />
                    </div>
                    <h1 className="text-6xl font-bold gradient-text mb-4">
                        DevSync AI
                    </h1>
                    <p className="text-xl text-gray-300 mb-8">
                        Your Intelligent Team Memory Assistant
                    </p>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        Transform your development workflow with AI-powered insights. Capture, organize, and query your team's knowledge like never before.
                    </p>
                </div>

                {/* Features Showcase */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {features.map((feature, idx) => {
                        const Icon = feature.icon;
                        const isActive = idx === currentFeature;

                        return (
                            <div
                                key={idx}
                                className={`
                  bg-white/5 backdrop-blur-md rounded-2xl p-6 border transition-all duration-500
                  ${isActive
                                        ? 'border-purple-500/50 scale-105 pulse-glow'
                                        : 'border-purple-500/20 hover:border-purple-500/40'
                                    }
                `}
                            >
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 mx-auto`}>
                                    <Icon size={24} className="text-white" />
                                </div>
                                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                                <p className="text-gray-400 text-sm">{feature.description}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-white/5 backdrop-blur-md rounded-xl p-6 border border-purple-500/20">
                        <div className="text-3xl font-bold text-purple-400 mb-2">10x</div>
                        <div className="text-gray-300">Faster Knowledge Discovery</div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-md rounded-xl p-6 border border-purple-500/20">
                        <div className="text-3xl font-bold text-green-400 mb-2">95%</div>
                        <div className="text-gray-300">Context Accuracy</div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-md rounded-xl p-6 border border-purple-500/20">
                        <div className="text-3xl font-bold text-blue-400 mb-2">24/7</div>
                        <div className="text-gray-300">Team Memory Access</div>
                    </div>
                </div>

                {/* CTA */}
                <div className="space-y-4">
                    <button
                        onClick={onGetStarted}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 px-8 py-4 rounded-xl font-semibold text-lg flex items-center gap-2 mx-auto transition-all hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50"
                    >
                        Get Started <ArrowRight size={20} />
                    </button>
                    <p className="text-gray-500 text-sm">
                        No setup required • Start in seconds • Free demo available
                    </p>
                </div>

                {/* Demo Hint */}
                <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg max-w-md mx-auto">
                    <p className="text-blue-300 text-sm font-semibold mb-1">Try the Demo</p>
                    <p className="text-gray-400 text-xs">
                        Use demo@devsync.ai / demo123 to explore with sample data
                    </p>
                </div>
            </div>
        </div>
    );
}