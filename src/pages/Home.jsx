import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useAuth } from '@/lib/AuthContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ArrowRight, Shield, Building2, ClipboardList, Store, Sparkles, CheckCircle2, Zap, BarChart3, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function Home() {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState(null);
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            navigate(createPageUrl('Dashboard'));
        }
    }, [isAuthenticated, navigate]);

    const handleLogin = async (role) => {
        setIsLoggingIn(true);

        // Demo credentials mapping
        const credentials = {
            'ADMIN': { username: 'admin', password: 'admin123' },
            'HQ_MANAGER': { username: 'hq_manager', password: 'hq123' },
            'COUNTER': { username: 'counter1', password: 'counter123' },
            'STORE_RESPONSIBLE': { username: 'store_resp1', password: 'resp123' },
        };

        const creds = credentials[role];
        const success = await login(creds.username, creds.password);

        if (success) {
            toast.success(`Welome back, ${role.replace('_', ' ')}!`);
            navigate(createPageUrl('Dashboard'));
        } else {
            toast.error('Failed to connect to backend server.');
        }
        setIsLoggingIn(false);
    };

    const roles = [
        { value: 'ADMIN', icon: Shield, label: 'Admin', desc: 'Full system access', color: 'from-red-500 to-orange-500', hoverBorder: 'hover:border-red-300' },
        { value: 'HQ_MANAGER', icon: Building2, label: 'HQ Manager', desc: 'Session management', color: 'from-indigo-500 to-purple-500', hoverBorder: 'hover:border-indigo-300' },
        { value: 'COUNTER', icon: ClipboardList, label: 'Counter', desc: 'Physical counting', color: 'from-blue-500 to-cyan-500', hoverBorder: 'hover:border-blue-300' },
        { value: 'STORE_RESPONSIBLE', icon: Store, label: 'Store Responsible', desc: 'Review & sign', color: 'from-emerald-500 to-teal-500', hoverBorder: 'hover:border-emerald-300' },
    ];

    const features = [
        { icon: CheckCircle2, title: 'Complete Workflow', desc: 'From draft to approval' },
        { icon: Zap, title: 'Real-time Updates', desc: 'Instant status changes' },
        { icon: BarChart3, title: 'Variance Analysis', desc: 'Compare system vs physical' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 flex items-center justify-center p-4">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-200/30 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200/30 rounded-full blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-indigo-100/20 to-purple-100/20 rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-lg"
            >
                <Card className="border-0 shadow-2xl shadow-indigo-200/50 bg-white/80 backdrop-blur-xl">
                    <CardHeader className="text-center pb-2 pt-8">
                        <motion.div
                            className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-300/50 mb-4"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", delay: 0.2 }}
                        >
                            <Package className="w-10 h-10 text-white" />
                        </motion.div>
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            AmaInventory
                        </CardTitle>
                        <CardDescription className="text-base mt-2">
                            Modern inventory management system
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6 pb-8">
                        {/* Features */}
                        <div className="grid grid-cols-3 gap-2">
                            {features.map((feature, idx) => (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 + idx * 0.1 }}
                                    className="text-center p-2"
                                >
                                    <feature.icon className="w-5 h-5 mx-auto text-indigo-600 mb-1" />
                                    <p className="text-xs font-medium text-slate-700">{feature.title}</p>
                                </motion.div>
                            ))}
                        </div>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-3 text-slate-400">
                                    Select Your Role
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {roles.map((role, idx) => (
                                <motion.div
                                    key={role.value}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.3 + idx * 0.1 }}
                                    onClick={() => setSelectedRole(role.value)}
                                    className={`p-3 rounded-xl bg-slate-50/80 border-2 cursor-pointer transition-all ${selectedRole === role.value
                                        ? 'border-indigo-500 bg-indigo-50/50 shadow-md'
                                        : `border-slate-100 ${role.hoverBorder}`
                                        }`}
                                >
                                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${role.color} flex items-center justify-center mb-2`}>
                                        <role.icon className="w-4 h-4 text-white" />
                                    </div>
                                    <p className="font-medium text-sm text-slate-700">{role.label}</p>
                                    <p className="text-xs text-slate-500">{role.desc}</p>
                                    {selectedRole === role.value && (
                                        <div className="mt-2">
                                            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-3 text-slate-400 flex items-center gap-1">
                                    <Sparkles className="w-3 h-3" />
                                    Connected to Django
                                </span>
                            </div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                        >
                            <Button
                                onClick={() => handleLogin(selectedRole || 'HQ_MANAGER')}
                                disabled={!selectedRole || isLoggingIn}
                                className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium shadow-lg shadow-indigo-200/50 transition-all hover:shadow-xl hover:shadow-indigo-300/50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoggingIn ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    <>
                                        {selectedRole ? `Enter as ${roles.find(r => r.value === selectedRole)?.label}` : 'Select a Role'}
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>
                            <p className="text-xs text-center text-slate-500 mt-3">
                                Automatically logs in with demo credentials for testing
                            </p>
                        </motion.div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}