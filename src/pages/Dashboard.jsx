import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import StatusBadge from '@/components/inventory/StatusBadge';
import EmptyState from '@/components/inventory/EmptyState';
import { PageSkeleton } from '@/components/inventory/LoadingSkeleton';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    ClipboardList,
    Store,
    Package,
    AlertTriangle,
    TrendingUp,
    Clock,
    CheckCircle2,
    ArrowRight,
    Plus,
    Database,
    Users,
    Settings
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
    const { currentRole, sessions, stores, skus, isLoggedIn } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        const timer = setTimeout(() => setLoading(false), 600);
        return () => clearTimeout(timer);
    }, [isLoggedIn, navigate]);

    if (loading) return <PageSkeleton />;

    const statusCounts = {
        DRAFT: sessions.filter(s => s.status === 'DRAFT').length,
        IN_PROGRESS: sessions.filter(s => s.status === 'IN_PROGRESS').length,
        SUBMITTED: sessions.filter(s => s.status === 'SUBMITTED').length,
        SIGNED: sessions.filter(s => s.status === 'SIGNED').length,
        APPROVED: sessions.filter(s => s.status === 'APPROVED').length,
        CLOSED: sessions.filter(s => s.status === 'CLOSED').length,
    };

    const recentSessions = sessions.slice(0, 5);
    const myAssignedSessions = sessions.filter(s => ['DRAFT', 'IN_PROGRESS'].includes(s.status));
    const pendingReviewSessions = sessions.filter(s => s.status === 'SUBMITTED');

    const cardVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.1 }
        })
    };

    // HQ Manager Dashboard
    if (currentRole === 'HQ_MANAGER') {
        return (
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
                        <p className="text-slate-500">Welcome back, HQ Manager</p>
                    </div>
                    <Link to={createPageUrl('NewSession')}>
                        <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200/50">
                            <Plus className="w-4 h-4 mr-2" />
                            New Session
                        </Button>
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    {[
                        { status: 'DRAFT', icon: ClipboardList, color: 'from-slate-500 to-slate-600', bg: 'bg-slate-50' },
                        { status: 'IN_PROGRESS', icon: Clock, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
                        { status: 'SUBMITTED', icon: TrendingUp, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50' },
                        { status: 'SIGNED', icon: CheckCircle2, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50' },
                        { status: 'APPROVED', icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50' },
                        { status: 'CLOSED', icon: Package, color: 'from-gray-500 to-gray-600', bg: 'bg-gray-50' },
                    ].map((item, idx) => (
                        <motion.div
                            key={item.status}
                            custom={idx}
                            initial="hidden"
                            animate="visible"
                            variants={cardVariants}
                        >
                            <Card className={`border-0 ${item.bg} hover:shadow-lg transition-all cursor-pointer`}>
                                <CardContent className="p-4">
                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-3`}>
                                        <item.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <p className="text-2xl font-bold text-slate-800">{statusCounts[item.status]}</p>
                                    <p className="text-xs text-slate-500 capitalize">{item.status.replace('_', ' ')}</p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Recent Sessions */}
                <Card className="border-0 shadow-lg shadow-slate-200/50">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Sessions</CardTitle>
                            <CardDescription>Latest inventory sessions</CardDescription>
                        </div>
                        <Link to={createPageUrl('Sessions')}>
                            <Button variant="ghost" size="sm">
                                View All <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {recentSessions.length === 0 ? (
                            <EmptyState
                                icon="list"
                                title="No sessions yet"
                                description="Create your first inventory session to get started."
                            />
                        ) : (
                            <div className="space-y-3">
                                {recentSessions.map((session, idx) => (
                                    <motion.div
                                        key={session.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                    >
                                        <Link to={createPageUrl(`SessionDetails?id=${session.id}`)}>
                                            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/80 hover:bg-slate-100 transition-all group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center">
                                                        <Store className="w-5 h-5 text-indigo-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors">{session.storeName}</p>
                                                        <p className="text-sm text-slate-500">{session.storeCity} • {session.month}/{session.year}</p>
                                                    </div>
                                                </div>
                                                <StatusBadge status={session.status} />
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Counter Dashboard
    if (currentRole === 'COUNTER') {
        const totalSkus = myAssignedSessions.reduce((acc, s) => acc + s.counts.length, 0);
        const countedSkus = myAssignedSessions.reduce((acc, s) => acc + s.counts.filter(c => c.physicalQty !== null).length, 0);
        const progress = totalSkus > 0 ? Math.round((countedSkus / totalSkus) * 100) : 0;

        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">My Dashboard</h1>
                    <p className="text-slate-500">Welcome back, Counter</p>
                </div>

                {/* Progress Card */}
                <Card className="border-0 bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-200/50">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-indigo-100">Overall Progress</p>
                                <p className="text-4xl font-bold">{progress}%</p>
                            </div>
                            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
                                <ClipboardList className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                            <div
                                className="bg-white rounded-full h-2 transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-sm text-indigo-100 mt-2">{countedSkus} of {totalSkus} SKUs counted</p>
                    </CardContent>
                </Card>

                {/* Assigned Sessions */}
                <Card className="border-0 shadow-lg shadow-slate-200/50">
                    <CardHeader>
                        <CardTitle>My Assigned Sessions</CardTitle>
                        <CardDescription>Sessions waiting for your count</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {myAssignedSessions.length === 0 ? (
                            <EmptyState
                                icon="list"
                                title="No assigned sessions"
                                description="You have no sessions assigned at the moment."
                            />
                        ) : (
                            <div className="space-y-3">
                                {myAssignedSessions.map((session, idx) => {
                                    const sessionProgress = session.counts.length > 0
                                        ? Math.round((session.counts.filter(c => c.physicalQty !== null).length / session.counts.length) * 100)
                                        : 0;

                                    return (
                                        <motion.div
                                            key={session.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                        >
                                            <Link to={createPageUrl(`SessionDetails?id=${session.id}`)}>
                                                <div className="p-4 rounded-xl border border-slate-200 hover:border-indigo-200 hover:shadow-md transition-all">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex items-center gap-3">
                                                            <Store className="w-5 h-5 text-slate-400" />
                                                            <div>
                                                                <p className="font-medium text-slate-800">{session.storeName}</p>
                                                                <p className="text-sm text-slate-500">{session.storeCity}</p>
                                                            </div>
                                                        </div>
                                                        <StatusBadge status={session.status} />
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex-1 bg-slate-100 rounded-full h-2">
                                                            <div
                                                                className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full h-2 transition-all"
                                                                style={{ width: `${sessionProgress}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-sm font-medium text-slate-600">{sessionProgress}%</span>
                                                    </div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Store Responsible Dashboard
    if (currentRole === 'STORE_RESPONSIBLE') {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Store Dashboard</h1>
                    <p className="text-slate-500">Sessions awaiting your review</p>
                </div>

                {/* Alert Card */}
                {pendingReviewSessions.length > 0 && (
                    <Card className="border-0 bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-l-amber-500">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <p className="font-semibold text-amber-800">{pendingReviewSessions.length} Sessions Pending Review</p>
                                <p className="text-sm text-amber-600">These sessions require your signature</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Pending Review Sessions */}
                <Card className="border-0 shadow-lg shadow-slate-200/50">
                    <CardHeader>
                        <CardTitle>Pending Review</CardTitle>
                        <CardDescription>Sessions submitted and awaiting your signature</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {pendingReviewSessions.length === 0 ? (
                            <EmptyState
                                icon="list"
                                title="No pending reviews"
                                description="All sessions have been reviewed."
                            />
                        ) : (
                            <div className="space-y-3">
                                {pendingReviewSessions.map((session, idx) => (
                                    <motion.div
                                        key={session.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                    >
                                        <Link to={createPageUrl(`SessionDetails?id=${session.id}`)}>
                                            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <Store className="w-5 h-5 text-slate-400" />
                                                    <div>
                                                        <p className="font-medium text-slate-800">{session.storeName}</p>
                                                        <p className="text-sm text-slate-500">{session.counterName} • {session.month}/{session.year}</p>
                                                    </div>
                                                </div>
                                                <Button size="sm" variant="outline">
                                                    Review <ArrowRight className="w-4 h-4 ml-1" />
                                                </Button>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Admin Dashboard
    if (currentRole === 'ADMIN') {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
                    <p className="text-slate-500">System overview and quick actions</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <Card className="border-0 bg-gradient-to-br from-indigo-50 to-purple-50">
                            <CardContent className="p-6">
                                <Store className="w-8 h-8 text-indigo-600 mb-3" />
                                <p className="text-3xl font-bold text-slate-800">{stores.length}</p>
                                <p className="text-sm text-slate-500">Total Stores</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card className="border-0 bg-gradient-to-br from-emerald-50 to-teal-50">
                            <CardContent className="p-6">
                                <Package className="w-8 h-8 text-emerald-600 mb-3" />
                                <p className="text-3xl font-bold text-slate-800">{skus.length}</p>
                                <p className="text-sm text-slate-500">Total SKUs</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50">
                            <CardContent className="p-6">
                                <ClipboardList className="w-8 h-8 text-amber-600 mb-3" />
                                <p className="text-3xl font-bold text-slate-800">{sessions.length}</p>
                                <p className="text-sm text-slate-500">Total Sessions</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Quick Actions */}
                <Card className="border-0 shadow-lg shadow-slate-200/50">
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Manage master data and system settings</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { label: 'Manage Stores', icon: Store, href: 'MasterDataStores', color: 'from-indigo-500 to-purple-500' },
                                { label: 'Manage SKUs', icon: Package, href: 'MasterDataSKUs', color: 'from-emerald-500 to-teal-500' },
                                { label: 'Upload Snapshots', icon: Database, href: 'MasterDataSnapshots', color: 'from-amber-500 to-orange-500' },
                                { label: 'View Sessions', icon: ClipboardList, href: 'Sessions', color: 'from-blue-500 to-cyan-500' },
                            ].map((action, idx) => (
                                <motion.div
                                    key={action.label}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <Link to={createPageUrl(action.href)}>
                                        <div className="p-4 rounded-xl border border-slate-200 hover:border-indigo-200 hover:shadow-md transition-all group cursor-pointer">
                                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3`}>
                                                <action.icon className="w-6 h-6 text-white" />
                                            </div>
                                            <p className="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors">{action.label}</p>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return null;
}