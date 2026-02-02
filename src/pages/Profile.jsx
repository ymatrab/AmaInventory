import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    User,
    Mail,
    Shield,
    LogOut,
    Settings,
    Building2,
    ClipboardList,
    Store
} from 'lucide-react';
import { motion } from 'framer-motion';

const roleConfig = {
    ADMIN: { icon: Shield, color: 'from-red-500 to-orange-500', bg: 'bg-red-50', text: 'text-red-700' },
    HQ_MANAGER: { icon: Building2, color: 'from-indigo-500 to-purple-500', bg: 'bg-indigo-50', text: 'text-indigo-700' },
    COUNTER: { icon: ClipboardList, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-50', text: 'text-blue-700' },
    STORE_RESPONSIBLE: { icon: Store, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
};

export default function Profile() {
    const { currentUser, currentRole, logout, isLoggedIn } = useApp();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
        }
    }, [isLoggedIn, navigate]);

    const role = roleConfig[currentRole] || roleConfig.HQ_MANAGER;
    const RoleIcon = role.icon;

    const handleLogout = () => {
        logout();
        navigate(createPageUrl('Login'));
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Profile Card */}
                <Card className="border-0 shadow-xl overflow-hidden">
                    {/* Header Background */}
                    <div className={`h-24 bg-gradient-to-r ${role.color}`} />

                    {/* Profile Content */}
                    <CardContent className="relative px-6 pb-6">
                        {/* Avatar */}
                        <div className="absolute -top-12 left-6">
                            <div className="w-24 h-24 rounded-2xl bg-white shadow-lg flex items-center justify-center border-4 border-white">
                                <User className="w-10 h-10 text-slate-400" />
                            </div>
                        </div>

                        {/* Info */}
                        <div className="pt-14 space-y-6">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-800">{currentUser.name}</h1>
                                <div className="flex items-center gap-2 mt-1 text-slate-500">
                                    <Mail className="w-4 h-4" />
                                    {currentUser.email}
                                </div>
                            </div>

                            {/* Role Badge */}
                            <div>
                                <p className="text-sm text-slate-500 mb-2">Current Role</p>
                                <Badge className={`${role.bg} ${role.text} border-0 px-4 py-2 text-sm font-medium`}>
                                    <RoleIcon className="w-4 h-4 mr-2" />
                                    {currentRole.replace('_', ' ')}
                                </Badge>
                            </div>

                            {/* Actions */}
                            <div className="pt-4 border-t border-slate-100">
                                <Button
                                    variant="outline"
                                    onClick={handleLogout}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Logout
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Info Card */}
                <Card className="border-0 shadow-md mt-6">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Settings className="w-5 h-5 text-slate-400" />
                            Demo Mode
                        </CardTitle>
                        <CardDescription>
                            This is a demo application with simulated data
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
                            <p className="mb-2">
                                <strong>Role Switching:</strong> Use the dropdown in the navigation bar to switch between different roles and see how the application adapts.
                            </p>
                            <p>
                                <strong>Available Roles:</strong> Admin, HQ Manager, Counter, Store Responsible
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}