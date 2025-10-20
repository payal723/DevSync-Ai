// components/MobileOptimizations.jsx - Mobile-specific enhancements
import React, { useState, useEffect } from 'react';
import { Smartphone, Download, Share } from 'lucide-react';

// Mobile detection hook
export function useIsMobile() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return isMobile;
}

// PWA Install prompt
export function PWAInstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showInstall, setShowInstall] = useState(false);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowInstall(true);
        };

        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setShowInstall(false);
        }
        setDeferredPrompt(null);
    };

    if (!showInstall) return null;

    return (
        <div className="fixed bottom-4 left-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 shadow-lg z-50 md:max-w-sm md:left-auto">
            <div className="flex items-center gap-3">
                <Smartphone size={24} />
                <div className="flex-1">
                    <h3 className="font-semibold text-sm">Install DevSync AI</h3>
                    <p className="text-xs opacity-90">Add to home screen for quick access</p>
                </div>
                <button
                    onClick={handleInstall}
                    className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg text-sm font-semibold transition-colors"
                >
                    Install
                </button>
                <button
                    onClick={() => setShowInstall(false)}
                    className="p-1 hover:bg-white/20 rounded"
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
}

// Mobile share functionality
export function MobileShare({ title, text, url }) {
    const [canShare, setCanShare] = useState(false);

    useEffect(() => {
        setCanShare(navigator.share !== undefined);
    }, []);

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
            } catch (error) {
                console.log('Share cancelled');
            }
        }
    };

    if (!canShare) return null;

    return (
        <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
        >
            <Share size={16} />
            <span className="text-sm">Share</span>
        </button>
    );
}

// Mobile-optimized file upload
export function MobileFileUpload({ onFileSelect, accept = "*" }) {
    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        onFileSelect(files);
    };

    return (
        <div className="relative">
            <input
                type="file"
                multiple
                accept={accept}
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                capture="environment" // Use camera on mobile if needed
            />
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-6 text-center">
                <Download size={32} className="mx-auto mb-2" />
                <p className="font-semibold">Tap to Upload Files</p>
                <p className="text-sm opacity-90">JSON, CSV, TXT, MD supported</p>
            </div>
        </div>
    );
}

// Mobile navigation helper
export function MobileNavigation({ activeTab, setActiveTab, menuItems }) {
    return (
        <div className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-md border-t border-purple-500/20 p-2 z-40 md:hidden">
            <div className="flex justify-around">
                {menuItems.map(item => {
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${activeTab === item.id
                                    ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                                    : 'hover:bg-white/10'
                                }`}
                        >
                            <Icon size={20} />
                            <span className="text-xs">{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}