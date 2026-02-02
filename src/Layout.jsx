import React from 'react';
import { AppProvider, useApp } from '@/components/inventory/AppContext';
import Navbar from '@/components/inventory/Navbar';
import { Toaster } from 'sonner';

function LayoutContent({ children, currentPageName }) {
    const { isLoggedIn } = useApp();

    // Don't show navbar on login page or if not logged in
    if (currentPageName === 'Home' || !isLoggedIn) {
        return (
            <>
                <Toaster position="top-right" richColors />
                {children}
            </>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
            <Toaster position="top-right" richColors />
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
}

export default function Layout({ children, currentPageName }) {
    return (
        <AppProvider>
            <LayoutContent currentPageName={currentPageName}>
                {children}
            </LayoutContent>
        </AppProvider>
    );
}