/**
 * Toast Context — app-wide toast notification system.
 *
 * Provides a `showToast()` function that any component can call to display
 * a temporary notification banner. Only one toast is shown at a time;
 * calling `showToast()` while a toast is visible replaces it.
 *
 * The actual rendering is handled by the `<Toast>` component, which manages
 * its own slide-in animation and auto-dismiss timer.
 */

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Toast, ToastType } from '../components/Toast';

interface ToastContextType {
    showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
    // `null` when no toast is visible; object when a toast should be shown
    const [toast, setToast] = useState<{ message: string; type: ToastType; duration?: number } | null>(null);

    // useCallback avoids unnecessary re-renders in consumers that destructure `showToast`
    const showToast = useCallback((message: string, type: ToastType = 'success', duration?: number) => {
        setToast({ message, type, duration });
    }, []);

    const hideToast = useCallback(() => {
        setToast(null);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {/* Toast renders outside the children tree so it overlays everything */}
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    duration={toast.duration}
                    onHide={hideToast}
                />
            )}
        </ToastContext.Provider>
    );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/** Access the toast context. Usage: `const { showToast } = useToast();` */
export function useToast() {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
