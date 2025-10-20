// components/LoadingSpinner.jsx
import React from 'react';

export default function LoadingSpinner({ size = 'md', text = '' }) {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16'
    };

    return (
        <div className="flex flex-col items-center justify-center gap-3">
            <div className={`${sizeClasses[size]} border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin`}></div>
            {text && <p className="text-gray-400 text-sm">{text}</p>}
        </div>
    );
}

export function LoadingSkeleton({ className = '' }) {
    return (
        <div className={`skeleton rounded-lg ${className}`}></div>
    );
}

export function CardSkeleton() {
    return (
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20 animate-pulse">
            <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-white/10 rounded-lg"></div>
                <div className="flex-1">
                    <div className="h-4 bg-white/10 rounded mb-2 w-3/4"></div>
                    <div className="h-3 bg-white/10 rounded w-1/2"></div>
                </div>
            </div>
            <div className="space-y-2 mb-4">
                <div className="h-3 bg-white/10 rounded"></div>
                <div className="h-3 bg-white/10 rounded w-5/6"></div>
                <div className="h-3 bg-white/10 rounded w-4/6"></div>
            </div>
            <div className="flex gap-2">
                <div className="h-6 bg-white/10 rounded-full w-16"></div>
                <div className="h-6 bg-white/10 rounded-full w-20"></div>
                <div className="h-6 bg-white/10 rounded-full w-14"></div>
            </div>
        </div>
    );
}