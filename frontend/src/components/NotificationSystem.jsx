// components/NotificationSystem.jsx
import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const NotificationContext = React.createContext();

export function NotificationProvider({ children }) {
    const [notifications, setNotifications] = useState([]);

    const addNotification = (notification) => {
        const id = Date.now() + Math.random();
        const newNotification = {
            id,
            type: 'info',
            duration: 5000,
            ...notification
        };

        setNotifications(prev => [...prev, newNotification]);

        // Auto remove after duration
        if (newNotification.duration > 0) {
            setTimeout(() => {
                removeNotification(id);
            }, newNotification.duration);
        }
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <NotificationContext.Provider value={{ addNotification, removeNotification }}>
            {children}
            <NotificationContainer notifications={notifications} onRemove={removeNotification} />
        </NotificationContext.Provider>
    );
}

export function useNotification() {
    const context = React.useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within NotificationProvider');
    }
    return context;
}

function NotificationContainer({ notifications, onRemove }) {
    return (
        <div className="fixed top-4 right-4 z-50 space-y-2">
            {notifications.map(notification => (
                <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onRemove={() => onRemove(notification.id)}
                />
            ))}
        </div>
    );
}

function NotificationItem({ notification, onRemove }) {
    const { type, title, message } = notification;

    const icons = {
        success: CheckCircle,
        error: XCircle,
        warning: AlertCircle,
        info: Info
    };

    const colors = {
        success: 'border-green-500/50 bg-green-500/10 text-green-300',
        error: 'border-red-500/50 bg-red-500/10 text-red-300',
        warning: 'border-yellow-500/50 bg-yellow-500/10 text-yellow-300',
        info: 'border-blue-500/50 bg-blue-500/10 text-blue-300'
    };

    const Icon = icons[type];

    return (
        <div className={`
      max-w-sm w-full backdrop-blur-md rounded-xl border p-4 shadow-lg
      transform transition-all duration-300 ease-in-out
      ${colors[type]}
    `}>
            <div className="flex items-start gap-3">
                <Icon size={20} className="flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                    {title && <h4 className="font-semibold text-sm mb-1">{title}</h4>}
                    <p className="text-sm opacity-90">{message}</p>
                </div>
                <button
                    onClick={onRemove}
                    className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
}