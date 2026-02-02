import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import StatusBadge from '@/components/inventory/StatusBadge';
import { PageSkeleton } from '@/components/inventory/LoadingSkeleton';
import CountingTab from '@/components/inventory/CountingTab';
import ReviewTab from '@/components/inventory/ReviewTab';
import SignaturesTab from '@/components/inventory/SignaturesTab';
import AuditTab from '@/components/inventory/AuditTab';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    ArrowLeft,
    Store,
    User,
    Calendar,
    PlayCircle,
    Send,
    CheckCircle2,
    Lock,
    ClipboardList,
    Eye,
    PenTool,
    History
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function SessionDetails() {
    const { sessions, currentRole, updateSessionStatus, isLoggedIn, currentUser } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('counting');

    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('id');

    const session = sessions.find(s => s.id === sessionId);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        const timer = setTimeout(() => setLoading(false), 500);
        return () => clearTimeout(timer);
    }, [isLoggedIn, navigate]);

    if (loading) return <PageSkeleton />;

    if (!session) {
        return (
            <div className="text-center py-20">
                <h2 className="text-xl font-semibold text-slate-700">Session not found</h2>
                <Button
                    variant="outline"
                    onClick={() => navigate(createPageUrl('Sessions'))}
                    className="mt-4"
                >
                    Back to Sessions
                </Button>
            </div>
        );
    }

    const handleStatusChange = (newStatus) => {
        updateSessionStatus(session.id, newStatus, currentUser.name);
        toast.success(`Session status updated to ${newStatus.replace('_', ' ')}`);
    };

    // Determine available actions based on role and status
    const getActions = () => {
        const actions = [];

        if (currentRole === 'HQ_MANAGER') {
            if (session.status === 'DRAFT') {
                actions.push({ label: 'Start Session', status: 'IN_PROGRESS', icon: PlayCircle, color: 'bg-blue-600 hover:bg-blue-700' });
            }
            if (session.status === 'SIGNED') {
                actions.push({ label: 'Approve', status: 'APPROVED', icon: CheckCircle2, color: 'bg-emerald-600 hover:bg-emerald-700' });
            }
            if (session.status === 'APPROVED') {
                actions.push({ label: 'Close Session', status: 'CLOSED', icon: Lock, color: 'bg-slate-600 hover:bg-slate-700' });
            }
        }

        if (currentRole === 'COUNTER') {
            if (session.status === 'DRAFT') {
                actions.push({ label: 'Start Counting', status: 'IN_PROGRESS', icon: PlayCircle, color: 'bg-blue-600 hover:bg-blue-700' });
            }
            if (session.status === 'IN_PROGRESS') {
                actions.push({ label: 'Submit for Review', status: 'SUBMITTED', icon: Send, color: 'bg-amber-600 hover:bg-amber-700' });
            }
        }

        return actions;
    };

    const actions = getActions();

    // Determine visible tabs based on role
    const getVisibleTabs = () => {
        if (currentRole === 'COUNTER') {
            return ['counting', 'signatures', 'audit'];
        }
        if (currentRole === 'STORE_RESPONSIBLE') {
            return ['review', 'signatures', 'audit'];
        }
        return ['counting', 'review', 'signatures', 'audit'];
    };

    const visibleTabs = getVisibleTabs();

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                    <Button
                        variant="ghost"
                        onClick={() => navigate(createPageUrl('Sessions'))}
                        className="mb-2 -ml-2"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Sessions
                    </Button>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-slate-800">{session.storeName}</h1>
                        <StatusBadge status={session.status} size="lg" />
                    </div>
                    <p className="text-slate-500 mt-1">{session.storeCity} • {session.month}/{session.year}</p>
                </div>

                {actions.length > 0 && (
                    <div className="flex gap-2">
                        {actions.map((action) => (
                            <Button
                                key={action.status}
                                onClick={() => handleStatusChange(action.status)}
                                className={`${action.color} text-white shadow-lg`}
                            >
                                <action.icon className="w-4 h-4 mr-2" />
                                {action.label}
                            </Button>
                        ))}
                    </div>
                )}
            </div>

            {/* Session Info Card */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                                <Store className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Store</p>
                                <p className="font-medium text-slate-800">{session.storeName}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                                <User className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Counter</p>
                                <p className="font-medium text-slate-800">{session.counterName}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Period</p>
                                <p className="font-medium text-slate-800">{session.month}/{session.year}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Due Date</p>
                                <p className="font-medium text-slate-800">{session.dueDate}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="bg-slate-100/80 p-1">
                    {visibleTabs.includes('counting') && (
                        <TabsTrigger value="counting" className="data-[state=active]:bg-white data-[state=active]:shadow">
                            <ClipboardList className="w-4 h-4 mr-2" />
                            Counting
                        </TabsTrigger>
                    )}
                    {visibleTabs.includes('review') && (
                        <TabsTrigger value="review" className="data-[state=active]:bg-white data-[state=active]:shadow">
                            <Eye className="w-4 h-4 mr-2" />
                            Review
                        </TabsTrigger>
                    )}
                    {visibleTabs.includes('signatures') && (
                        <TabsTrigger value="signatures" className="data-[state=active]:bg-white data-[state=active]:shadow">
                            <PenTool className="w-4 h-4 mr-2" />
                            Signatures
                        </TabsTrigger>
                    )}
                    {visibleTabs.includes('audit') && (
                        <TabsTrigger value="audit" className="data-[state=active]:bg-white data-[state=active]:shadow">
                            <History className="w-4 h-4 mr-2" />
                            Audit Log
                        </TabsTrigger>
                    )}
                </TabsList>

                <TabsContent value="counting">
                    <CountingTab session={session} />
                </TabsContent>
                <TabsContent value="review">
                    <ReviewTab session={session} />
                </TabsContent>
                <TabsContent value="signatures">
                    <SignaturesTab session={session} />
                </TabsContent>
                <TabsContent value="audit">
                    <AuditTab session={session} />
                </TabsContent>
            </Tabs>
        </motion.div>
    );
}