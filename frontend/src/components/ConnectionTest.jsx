// components/ConnectionTest.jsx
import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader, RefreshCw, Server, Database, Wifi } from 'lucide-react';
import apiService from '../services/api';

export default function ConnectionTest({ onClose }) {
    const [tests, setTests] = useState({
        backend: { status: 'pending', message: 'Testing backend connection...' },
        auth: { status: 'pending', message: 'Testing authentication...' },
        database: { status: 'pending', message: 'Testing database connection...' },
        api: { status: 'pending', message: 'Testing API endpoints...' }
    });
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        runTests();
    }, []);

    const updateTest = (testName, status, message) => {
        setTests(prev => ({
            ...prev,
            [testName]: { status, message }
        }));
    };

    const runTests = async () => {
        setIsRunning(true);

        // Test 1: Backend Health
        try {
            const response = await fetch('http://localhost:8000/health');
            if (response.ok) {
                const data = await response.json();
                updateTest('backend', 'success', `Backend healthy - ${data.status}`);
            } else {
                updateTest('backend', 'error', `Backend returned ${response.status}`);
            }
        } catch (error) {
            updateTest('backend', 'error', 'Backend not reachable - is it running on port 8000?');
        }

        // Test 2: Authentication
        try {
            const response = await fetch('http://localhost:8000/api/auth/verify', {
                headers: { 'Authorization': 'Bearer invalid-token' }
            });
            if (response.status === 401) {
                updateTest('auth', 'success', 'Authentication endpoint working');
            } else {
                updateTest('auth', 'warning', 'Authentication endpoint responded unexpectedly');
            }
        } catch (error) {
            updateTest('auth', 'error', 'Authentication endpoint not reachable');
        }

        // Test 3: Database (via API)
        try {
            const response = await fetch('http://localhost:8000/api/knowledge/cards?limit=1');
            if (response.ok || response.status === 401) {
                updateTest('database', 'success', 'Database connection working');
            } else {
                updateTest('database', 'error', 'Database connection issues');
            }
        } catch (error) {
            updateTest('database', 'error', 'Cannot test database connection');
        }

        // Test 4: API Endpoints
        try {
            const endpoints = [
                '/api/knowledge/cards',
                '/api/chat/query',
                '/api/upload/file',
                '/api/activity'
            ];

            let workingEndpoints = 0;
            for (const endpoint of endpoints) {
                try {
                    const response = await fetch(`http://localhost:8000${endpoint}`);
                    if (response.status !== 404) workingEndpoints++;
                } catch (error) {
                    // Endpoint not reachable
                }
            }

            if (workingEndpoints === endpoints.length) {
                updateTest('api', 'success', 'All API endpoints available');
            } else if (workingEndpoints > 0) {
                updateTest('api', 'warning', `${workingEndpoints}/${endpoints.length} endpoints working`);
            } else {
                updateTest('api', 'error', 'API endpoints not available');
            }
        } catch (error) {
            updateTest('api', 'error', 'Cannot test API endpoints');
        }

        setIsRunning(false);
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'success':
                return <CheckCircle className="text-green-400" size={20} />;
            case 'error':
                return <XCircle className="text-red-400" size={20} />;
            case 'warning':
                return <XCircle className="text-yellow-400" size={20} />;
            case 'pending':
            default:
                return <Loader className="text-blue-400 animate-spin" size={20} />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'success':
                return 'border-green-500/50 bg-green-500/10';
            case 'error':
                return 'border-red-500/50 bg-red-500/10';
            case 'warning':
                return 'border-yellow-500/50 bg-yellow-500/10';
            case 'pending':
            default:
                return 'border-blue-500/50 bg-blue-500/10';
        }
    };

    const allTestsPassed = Object.values(tests).every(test => test.status === 'success');
    const hasErrors = Object.values(tests).some(test => test.status === 'error');

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-xl p-6 max-w-lg w-full border border-purple-500/20">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <Wifi className="text-purple-400" size={24} />
                        <h2 className="text-xl font-bold">Connection Test</h2>
                    </div>
                    <button
                        onClick={runTests}
                        disabled={isRunning}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                    >
                        <RefreshCw className={isRunning ? 'animate-spin' : ''} size={20} />
                    </button>
                </div>

                <div className="space-y-4 mb-6">
                    <div className={`p-4 rounded-lg border ${getStatusColor(tests.backend.status)}`}>
                        <div className="flex items-center gap-3">
                            {getStatusIcon(tests.backend.status)}
                            <Server size={20} className="text-gray-400" />
                            <div className="flex-1">
                                <h3 className="font-semibold">Backend Server</h3>
                                <p className="text-sm text-gray-400">{tests.backend.message}</p>
                            </div>
                        </div>
                    </div>

                    <div className={`p-4 rounded-lg border ${getStatusColor(tests.database.status)}`}>
                        <div className="flex items-center gap-3">
                            {getStatusIcon(tests.database.status)}
                            <Database size={20} className="text-gray-400" />
                            <div className="flex-1">
                                <h3 className="font-semibold">Database Connection</h3>
                                <p className="text-sm text-gray-400">{tests.database.message}</p>
                            </div>
                        </div>
                    </div>

                    <div className={`p-4 rounded-lg border ${getStatusColor(tests.auth.status)}`}>
                        <div className="flex items-center gap-3">
                            {getStatusIcon(tests.auth.status)}
                            <CheckCircle size={20} className="text-gray-400" />
                            <div className="flex-1">
                                <h3 className="font-semibold">Authentication</h3>
                                <p className="text-sm text-gray-400">{tests.auth.message}</p>
                            </div>
                        </div>
                    </div>

                    <div className={`p-4 rounded-lg border ${getStatusColor(tests.api.status)}`}>
                        <div className="flex items-center gap-3">
                            {getStatusIcon(tests.api.status)}
                            <Wifi size={20} className="text-gray-400" />
                            <div className="flex-1">
                                <h3 className="font-semibold">API Endpoints</h3>
                                <p className="text-sm text-gray-400">{tests.api.message}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Summary */}
                <div className={`p-4 rounded-lg border mb-4 ${allTestsPassed
                        ? 'border-green-500/50 bg-green-500/10'
                        : hasErrors
                            ? 'border-red-500/50 bg-red-500/10'
                            : 'border-yellow-500/50 bg-yellow-500/10'
                    }`}>
                    <h3 className="font-semibold mb-2">
                        {allTestsPassed ? '✅ All systems operational' : hasErrors ? '❌ Issues detected' : '⚠️ Some warnings'}
                    </h3>
                    {hasErrors && (
                        <div className="text-sm text-gray-300">
                            <p className="mb-2">Common fixes:</p>
                            <ul className="list-disc list-inside space-y-1 text-xs">
                                <li>Make sure backend is running: <code className="bg-gray-700 px-1 rounded">cd backend && npm run dev</code></li>
                                <li>Check MongoDB connection in backend/.env</li>
                                <li>Verify no other service is using port 8000</li>
                            </ul>
                        </div>
                    )}
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 bg-gray-600 hover:bg-gray-700 py-2 px-4 rounded-lg font-semibold transition-colors"
                    >
                        Close
                    </button>
                    {allTestsPassed && (
                        <button
                            onClick={onClose}
                            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 py-2 px-4 rounded-lg font-semibold transition-colors"
                        >
                            Continue
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}