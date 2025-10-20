// components/ConnectionStatus.jsx
import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';
import apiService from '../services/api';

export default function ConnectionStatus() {
    const [isConnected, setIsConnected] = useState(null);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        checkConnection();
        const interval = setInterval(checkConnection, 30000); // Check every 30 seconds
        return () => clearInterval(interval);
    }, []);

    const checkConnection = async () => {
        setIsChecking(true);
        try {
            const connected = await apiService.testConnection();
            setIsConnected(connected);
        } catch (error) {
            setIsConnected(false);
        } finally {
            setIsChecking(false);
        }
    };

    if (isChecking && isConnected === null) {
        return (
            <div className="fixed top-4 left-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg px-3 py-2 flex items-center gap-2 text-yellow-300 text-sm z-50">
                <div className="w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                Checking connection...
            </div>
        );
    }

    if (isConnected === false) {
        return (
            <div className="fixed top-4 left-4 bg-red-500/20 border border-red-500/50 rounded-lg px-3 py-2 flex items-center gap-2 text-red-300 text-sm z-50">
                <WifiOff size={16} />
                Backend disconnected
                <button
                    onClick={checkConnection}
                    className="ml-2 px-2 py-1 bg-red-500/30 hover:bg-red-500/50 rounded text-xs transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (isConnected === true) {
        return (
            <div className="fixed top-4 left-4 bg-green-500/20 border border-green-500/50 rounded-lg px-3 py-2 flex items-center gap-2 text-green-300 text-sm z-50 opacity-75">
                <Wifi size={16} />
                Connected
            </div>
        );
    }

    return null;
}

// Troubleshooting component
export function TroubleshootingPanel({ isVisible, onClose }) {
    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full border border-purple-500/20">
                <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="text-yellow-400" size={20} />
                    <h3 className="font-bold">Connection Troubleshooting</h3>
                </div>

                <div className="space-y-3 text-sm text-gray-300">
                    <div>
                        <h4 className="font-semibold text-white mb-1">Backend not responding?</h4>
                        <ul className="list-disc list-inside space-y-1 text-xs">
                            <li>Make sure backend is running: <code className="bg-gray-700 px-1 rounded">cd backend && npm run dev</code></li>
                            <li>Check if port 8000 is available</li>
                            <li>Verify MongoDB is connected</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-white mb-1">CORS Issues?</h4>
                        <ul className="list-disc list-inside space-y-1 text-xs">
                            <li>Backend should allow frontend origin (localhost:5173)</li>
                            <li>Check browser console for CORS errors</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-white mb-1">Quick Test:</h4>
                        <p className="text-xs">
                            Open <code className="bg-gray-700 px-1 rounded">http://localhost:8000/health</code> in browser
                        </p>
                    </div>
                </div>

                <button
                    onClick={onClose}
                    className="mt-4 w-full bg-purple-500 hover:bg-purple-600 py-2 rounded-lg font-semibold transition-colors"
                >
                    Close
                </button>
            </div>
        </div>
    );
}